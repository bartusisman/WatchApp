import pytest
from httpx import AsyncClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.main import app
from app.core.database import Base, get_db
from app.models.user import AppUser
from app.auth.jwt_auth import hash_password

# Test database setup
TEST_DATABASE_URL = "sqlite:///:memory:"
engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False})
TestSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Dependency override
def override_get_db():
    db = TestSessionLocal()
    try:
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

# Fixtures
@pytest.fixture(scope="module")
def setup_test_database():
    # Create tables
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)

@pytest.fixture(scope="function")
async def test_client():
    async with AsyncClient(app=app, base_url="http://test") as client:
        yield client

@pytest.fixture(scope="function")
def test_db_session():
    db = TestSessionLocal()
    try:
        # Seed a mock user
        user = AppUser(
            user_id=1,  # Unique ID
            username="testuser",  # Required field
            email="testuser@example.com",
            password=hash_password("password123"),  # Hashed password
            role_id=1  # Default role
        )
        db.add(user)
        db.commit()
        yield db
    finally:
        db.rollback()
        db.close()

# Test Cases
@pytest.mark.asyncio
async def test_create_user_success(test_client, setup_test_database):
    response = await test_client.post("/users/signup", json={
        "username": "newuser",
        "email": "newuser@example.com",
        "password": "secure_password"
    })
    assert response.status_code == 201
    user = response.json()
    assert user["username"] == "newuser"
    assert user["email"] == "newuser@example.com"

@pytest.mark.asyncio
async def test_create_user_duplicate_username(test_client, setup_test_database, test_db_session):
    response = await test_client.post("/users/signup", json={
        "username": "testuser",  # Duplicate username
        "email": "anotheremail@example.com",
        "password": "secure_password"
    })
    assert response.status_code == 400
    assert response.json()["detail"] == "Username already registered"

@pytest.mark.asyncio
async def test_create_user_duplicate_email(test_client, setup_test_database, test_db_session):
    response = await test_client.post("/users/signup", json={
        "username": "uniqueusername",
        "email": "testuser@example.com",  # Duplicate email
        "password": "secure_password"
    })
    assert response.status_code == 400
    assert response.json()["detail"] == "Email already registered"

@pytest.mark.asyncio
async def test_login_success(test_client, setup_test_database, test_db_session):
    response = await test_client.post("/users/login", json={
        "username": "testuser",
        "password": "password123"  # Correct password
    })
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user"]["username"] == "testuser"

@pytest.mark.asyncio
async def test_login_invalid_credentials(test_client, setup_test_database):
    response = await test_client.post("/users/login", json={
        "username": "nonexistent_user",
        "password": "wrong_password"
    })
    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid credentials"

@pytest.mark.asyncio
async def test_get_user_by_id_success(test_client, setup_test_database, test_db_session):
    response = await test_client.get("/users/1")  # Fetching the seeded user
    assert response.status_code == 200
    user = response.json()
    assert user["user_id"] == 1
    assert user["username"] == "testuser"

@pytest.mark.asyncio
async def test_get_user_by_id_not_found(test_client, setup_test_database):
    response = await test_client.get("/users/999")  # Non-existent user ID
    assert response.status_code == 404
    assert response.json()["detail"] == "User not found"
