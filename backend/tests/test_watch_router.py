import pytest
from httpx import AsyncClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.main import app
from app.core.database import Base, get_db
from app.models.watch import Watch, Category, WatchCategory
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
        # Seed mock user
        user = AppUser(
            user_id=1,
            username="watchuser",
            email="watchuser@example.com",
            password=hash_password("password123"),
            role_id=1
        )
        db.add(user)

        # Seed mock category
        category = Category(category_id=1, name="Luxury", description="Luxury Watches")
        db.add(category)

        # Seed mock watch
        watch = Watch(
            watch_id=1,
            model="Rolex Submariner",
            description="Classic diving watch",
            price=10000,
            stock=5,
            brand_id=1,
            user_id=1,
            dial_color="Black",
            case_material="Steel"
        )
        db.add(watch)

        # Associate watch with category
        watch_category = WatchCategory(watch_id=1, category_id=1)
        db.add(watch_category)

        db.commit()
        yield db
    finally:
        db.rollback()
        db.close()

# Test Cases
@pytest.mark.asyncio
async def test_get_all_watches(test_client, setup_test_database):
    response = await test_client.get("/watches/")
    assert response.status_code == 200
    watches = response.json()
    assert len(watches) > 0
    assert watches[0]["model"] == "Rolex Submariner"

@pytest.mark.asyncio
async def test_get_watch_by_id(test_client, setup_test_database):
    response = await test_client.get("/watches/1")
    assert response.status_code == 200
    watch = response.json()
    assert watch["watch_id"] == 1
    assert watch["model"] == "Rolex Submariner"

@pytest.mark.asyncio
async def test_get_watch_not_found(test_client, setup_test_database):
    response = await test_client.get("/watches/999")
    assert response.status_code == 404
    assert response.json()["detail"] == "Watch not found"

@pytest.mark.asyncio
async def test_search_watches(test_client, setup_test_database):
    response = await test_client.get("/watches/search", params={"query": "Rolex"})
    assert response.status_code == 200
    watches = response.json()
    assert len(watches) > 0
    assert watches[0]["model"] == "Rolex Submariner"

@pytest.mark.asyncio
async def test_filter_watches(test_client, setup_test_database):
    response = await test_client.get("/watches/filter", params={"dial_color": "Black"})
    assert response.status_code == 200
    watches = response.json()
    assert len(watches) > 0
    assert watches[0]["dial_color"] == "Black"

@pytest.mark.asyncio
async def test_get_popular_watches(test_client, setup_test_database):
    response = await test_client.get("/watches/popular", params={"sort_by": "desc"})
    assert response.status_code == 200
    watches = response.json()
    assert len(watches) > 0

@pytest.mark.asyncio
async def test_create_watch(test_client, setup_test_database, test_db_session):
    async with test_client as client:
        client.headers.update({"Authorization": "Bearer mock_token"})
        response = await client.post("/watches/", json={
            "model": "Omega Speedmaster",
            "description": "Moonwatch",
            "price": 5000,
            "stock": 3,
            "dial_color": "White",
            "case_material": "Steel",
            "brand_id": 2
        })
        assert response.status_code == 201
        watch = response.json()
        assert watch["model"] == "Omega Speedmaster"

@pytest.mark.asyncio
async def test_update_watch(test_client, setup_test_database, test_db_session):
    async with test_client as client:
        client.headers.update({"Authorization": "Bearer mock_token"})
        response = await client.put("/watches/1", json={
            "description": "Updated description"
        })
        assert response.status_code == 200
        watch = response.json()
        assert watch["description"] == "Updated description"

@pytest.mark.asyncio
async def test_delete_watch(test_client, setup_test_database, test_db_session):
    async with test_client as client:
        client.headers.update({"Authorization": "Bearer mock_token"})
        response = await client.delete("/watches/1")
        assert response.status_code == 204

        # Verify deletion
        response = await client.get("/watches/1")
        assert response.status_code == 404

@pytest.mark.asyncio
async def test_get_all_dial_colors(test_client, setup_test_database):
    response = await test_client.get("/watches/dial-colors")
    assert response.status_code == 200
    colors = response.json()
    assert "Black" in colors

@pytest.mark.asyncio
async def test_get_all_case_materials(test_client, setup_test_database):
    response = await test_client.get("/watches/case-materials")
    assert response.status_code == 200
    materials = response.json()
    assert "Steel" in materials

@pytest.mark.asyncio
async def test_get_watches_by_category(test_client, setup_test_database):
    response = await test_client.get("/watches/categories/1/watches")
    assert response.status_code == 200
    watches = response.json()
    assert len(watches) > 0
    assert watches[0]["model"] == "Rolex Submariner"
