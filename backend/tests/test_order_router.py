import pytest
from httpx import AsyncClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.main import app
from app.core.database import Base, get_db
from app.models.order import Order, OrderItem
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
            username="orderuser",
            email="orderuser@example.com",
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

        # Seed mock basket
        basket = Basket(basket_id=1, user_id=1)
        db.add(basket)

        # Add items to the basket
        basket_item = BasketItem(basket_id=1, watch_id=1, quantity=2)
        db.add(basket_item)

        db.commit()
        yield db
    finally:
        db.rollback()
        db.close()

# Test Cases
@pytest.mark.asyncio
async def test_create_order_success(test_client, setup_test_database, test_db_session):
    response = await test_client.post("/orders/", json={"basket_id": 1})
    assert response.status_code == 201
    order = response.json()
    assert order["user_id"] == 1
    assert order["total_price"] == 20000.0
    assert len(order["items"]) == 1
    assert order["items"][0]["quantity"] == 2

@pytest.mark.asyncio
async def test_create_order_basket_not_found(test_client, setup_test_database):
    response = await test_client.post("/orders/", json={"basket_id": 999})  # Non-existent basket
    assert response.status_code == 404
    assert response.json()["detail"] == "Basket not found"

@pytest.mark.asyncio
async def test_create_order_empty_basket(test_client, setup_test_database, test_db_session):
    # Create an empty basket
    response = await test_client.post("/basket/", json={"user_id": 1, "items": []})
    empty_basket_id = response.json()["basket_id"]

    # Attempt to create an order with the empty basket
    response = await test_client.post("/orders/", json={"basket_id": empty_basket_id})
    assert response.status_code == 400
    assert response.json()["detail"] == "Basket is empty"

@pytest.mark.asyncio
async def test_create_order_insufficient_stock(test_client, setup_test_database, test_db_session):
    # Modify the watch stock to be less than the basket quantity
    db = test_db_session
    watch = db.query(Watch).filter(Watch.watch_id == 1).first()
    watch.stock = 1  # Insufficient stock
    db.commit()

    # Attempt to create the order
    response = await test_client.post("/orders/", json={"basket_id": 1})
    assert response.status_code == 400
    assert "Insufficient stock" in response.json()["detail"]

@pytest.mark.asyncio
async def test_get_orders(test_client, setup_test_database, test_db_session):
    # Create an order
    await test_client.post("/orders/", json={"basket_id": 1})

    # Fetch all orders for the user
    response = await test_client.get("/orders/user/1")
    assert response.status_code == 200
    orders = response.json()
    assert len(orders) > 0
    assert orders[0]["user_id"] == 1

@pytest.mark.asyncio
async def test_get_order_success(test_client, setup_test_database, test_db_session):
    # Create an order
    await test_client.post("/orders/", json={"basket_id": 1})

    # Fetch the order by ID
    response = await test_client.get("/orders/1")
    assert response.status_code == 200
    order = response.json()
    assert order["order_id"] == 1
    assert order["user_id"] == 1

@pytest.mark.asyncio
async def test_get_order_not_found(test_client, setup_test_database):
    response = await test_client.get("/orders/999")  # Non-existent order ID
    assert response.status_code == 404
    assert response.json()["detail"] == "Order not found"

@pytest.mark.asyncio
async def test_send_invoice_email(test_client, setup_test_database, test_db_session, monkeypatch):
    def mock_send_invoice_email(order, user_email, db):
        # Simulate email sending without actually doing it
        assert order.user_id == 1
        assert user_email == "orderuser@example.com"

    monkeypatch.setattr("app.routers.orders.send_invoice_email", mock_send_invoice_email)

    # Create an order
    response = await test_client.post("/orders/", json={"basket_id": 1})
    assert response.status_code == 201
