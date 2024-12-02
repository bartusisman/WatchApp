import pytest
from httpx import AsyncClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.main import app
from app.core.database import Base, get_db
from app.models.basket import Basket, BasketItem
from app.models.watch import Watch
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
            username="basketuser",
            email="basketuser@example.com",
            password=hash_password("password123"),
            role_id=1
        )
        db.add(user)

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
        db.commit()
        yield db
    finally:
        db.rollback()
        db.close()

# Test Cases
@pytest.mark.asyncio
async def test_create_basket(test_client, setup_test_database):
    response = await test_client.post("/basket/", json={"user_id": 1, "items": []})
    assert response.status_code == 201
    basket = response.json()
    assert basket["user_id"] == 1
    assert len(basket["items"]) == 0

@pytest.mark.asyncio
async def test_get_basket(test_client, setup_test_database):
    response = await test_client.get("/basket/1")
    assert response.status_code == 200
    basket = response.json()
    assert basket["user_id"] == 1
    assert len(basket["items"]) == 0

@pytest.mark.asyncio
async def test_add_item_to_basket(test_client, setup_test_database, test_db_session):
    # Create a basket
    response = await test_client.post("/basket/", json={"user_id": 1, "items": []})
    basket_id = response.json()["basket_id"]

    # Add an item
    response = await test_client.post(
        f"/basket/{basket_id}/add-item", json={"watch_id": 1, "quantity": 2}
    )
    assert response.status_code == 200
    basket = response.json()
    assert len(basket["items"]) == 1
    assert basket["items"][0]["quantity"] == 2

@pytest.mark.asyncio
async def test_decrement_item_quantity(test_client, setup_test_database, test_db_session):
    # Create a basket and add an item
    response = await test_client.post("/basket/", json={"user_id": 1, "items": []})
    basket_id = response.json()["basket_id"]
    await test_client.post(f"/basket/{basket_id}/add-item", json={"watch_id": 1, "quantity": 2})

    # Decrement the item's quantity
    basket_item_id = 1  # Assuming the first item's ID is 1
    response = await test_client.delete(f"/basket/{basket_id}/item/{basket_item_id}")
    assert response.status_code == 200
    basket = response.json()
    assert basket["items"][0]["quantity"] == 1

    # Decrement again, removing the item
    response = await test_client.delete(f"/basket/{basket_id}/item/{basket_item_id}")
    assert response.status_code == 200
    basket = response.json()
    assert len(basket["items"]) == 0

@pytest.mark.asyncio
async def test_clear_basket(test_client, setup_test_database, test_db_session):
    # Create a basket and add items
    response = await test_client.post("/basket/", json={"user_id": 1, "items": []})
    basket_id = response.json()["basket_id"]
    await test_client.post(f"/basket/{basket_id}/add-item", json={"watch_id": 1, "quantity": 2})

    # Clear the basket
    response = await test_client.delete(f"/basket/{basket_id}")
    assert response.status_code == 200
    basket = response.json()
    assert len(basket["items"]) == 0
