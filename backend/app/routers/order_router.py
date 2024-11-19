from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.models.order import Order, OrderItem
from app.models.basket import Basket, BasketItem
from app.models.watch import Watch
from app.schemas.order import OrderCreate, OrderResponse
from app.core.database import get_db
from typing import List

router = APIRouter(prefix="/orders", tags=["orders"])


@router.post("/", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
def create_order(order_data: OrderCreate, db: Session = Depends(get_db)):
    """
    Create an order from the given basket. Reduce stock and delete the basket.
    """
    # Fetch the basket
    basket = db.query(Basket).filter(Basket.basket_id == order_data.basket_id).first()
    if not basket:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Basket not found")

    if not basket.items:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Basket is empty")

    # Calculate total price and validate stock
    total_price = 0
    for item in basket.items:
        watch = db.query(Watch).filter(Watch.watch_id == item.watch_id).first()
        if not watch:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Watch with ID {item.watch_id} not found")
        if watch.stock < item.quantity:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST,
                                detail=f"Insufficient stock for watch {item.watch_id}")
        total_price += watch.price * item.quantity

    # Create the order
    order = Order(user_id=basket.user_id, total_price=total_price, status="completed")
    db.add(order)
    db.flush()  # Generate order_id

    # Add items to the order and deduct stock
    try:
        for item in basket.items:
            watch = db.query(Watch).filter(Watch.watch_id == item.watch_id).first()
            watch.stock -= item.quantity  # Deduct stock

            order_item = OrderItem(
                order_id=order.order_id,
                watch_id=item.watch_id,
                quantity=item.quantity,
                price=watch.price
            )
            db.add(order_item)

        # Delete the basket after successfully creating the order
        db.delete(basket)

        # Commit transaction
        db.commit()
        db.refresh(order)  # Refresh to include all relationships
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error creating order: {str(e)}"
        )

    # Return the created order
    return {
        "order_id": order.order_id,
        "user_id": order.user_id,
        "total_price": float(order.total_price),
        "status": order.status,
        "created_at": order.created_at,
        "updated_at": order.updated_at,
        "items": [
            {
                "order_item_id": item.order_item_id,
                "watch_id": item.watch_id,
                "quantity": item.quantity,
                "price": float(item.price),
            } for item in order.items
        ]
    }


@router.get("/user/{user_id}", response_model=List[OrderResponse])
def get_orders(user_id: int, db: Session = Depends(get_db)):
    """
    Fetch all orders for a specific user.
    """
    orders = db.query(Order).filter(Order.user_id == user_id).all()
    if not orders:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No orders found for this user")
    return orders


@router.get("/{order_id}", response_model=OrderResponse)
def get_order(order_id: int, db: Session = Depends(get_db)):
    """
    Fetch details of a specific order.
    """
    order = db.query(Order).filter(Order.order_id == order_id).first()
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")
    return order
