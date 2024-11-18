from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func
from app.models.basket import Basket, BasketItem
from app.models.watch import Watch
from app.schemas.basket import BasketCreate, BasketItemCreate, BasketResponse
from app.core.database import get_db

router = APIRouter(prefix="/basket", tags=["basket"])


# Helper Function to Build Basket Response
def _build_basket_response(basket: Basket, db: Session) -> BasketResponse:
    """Helper function to build a BasketResponse object with additional details."""
    basket_items = []
    total_price = 0
    total_quantity = 0  # To calculate the total number of items in the basket

    for item in basket.items:
        watch = db.query(Watch).filter(Watch.watch_id == item.watch_id).first()
        if not watch:
            continue

        basket_items.append({
            "basket_item_id": item.basket_item_id,
            "watch_id": item.watch_id,
            "quantity": item.quantity,
            "reference_number": watch.reference_number,
            "price": float(watch.price),
            "image_data": watch.image_data,
            "added_at": item.added_at,
        })

        total_price += watch.price * item.quantity
        total_quantity += item.quantity

    return {
        "basket_id": basket.basket_id,
        "user_id": basket.user_id,
        "created_at": basket.created_at,
        "updated_at": basket.updated_at,
        "items": basket_items,
        "total_price": float(total_price),
        "number_of_items": total_quantity,
    }


@router.post("/", response_model=BasketResponse, status_code=status.HTTP_201_CREATED)
def create_basket(basket_data: BasketCreate, db: Session = Depends(get_db)):
    """
    Create a new basket for the user and add items with their quantities to the basket.
    This can only be run once per user, typically when they log in.
    """
    # Check if a basket already exists for the user
    existing_basket = db.query(Basket).filter(Basket.user_id == basket_data.user_id).first()
    if existing_basket:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Basket already exists for this user"
        )

    # Create a new basket
    basket = Basket(user_id=basket_data.user_id)
    db.add(basket)
    db.flush()  # Ensure basket_id is generated before adding items

    # Add items to the basket if provided
    for item_data in basket_data.items:
        item = BasketItem(
            basket_id=basket.basket_id,
            watch_id=item_data.watch_id,
            quantity=item_data.quantity
        )
        db.add(item)

    db.commit()
    db.refresh(basket)  # Refresh to include the newly added items
    return _build_basket_response(basket, db)


@router.get("/{user_id}", response_model=BasketResponse)
def get_basket(user_id: int, db: Session = Depends(get_db)):
    """
    Fetch the user's basket. Ensure it always returns a valid basket, even if empty.
    """
    basket = db.query(Basket).options(joinedload(Basket.items)).filter(Basket.user_id == user_id).first()
    if not basket:
        basket = Basket(user_id=user_id)
        db.add(basket)
        db.commit()
        db.refresh(basket)

    return _build_basket_response(basket, db)


@router.post("/{basket_id}/add-item", response_model=BasketResponse)
def add_item_to_basket(basket_id: int, item_data: BasketItemCreate, db: Session = Depends(get_db)):
    """
    Add an item to the basket. If the item already exists, increment its quantity.
    """
    basket = db.query(Basket).filter(Basket.basket_id == basket_id).first()
    if not basket:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Basket not found")

    existing_item = db.query(BasketItem).filter(
        BasketItem.basket_id == basket_id,
        BasketItem.watch_id == item_data.watch_id
    ).first()

    if existing_item:
        existing_item.quantity += item_data.quantity
    else:
        new_item = BasketItem(basket_id=basket_id, watch_id=item_data.watch_id, quantity=item_data.quantity)
        db.add(new_item)

    db.commit()
    db.refresh(basket)
    return _build_basket_response(basket, db)


@router.delete("/{basket_id}/item/{basket_item_id}", response_model=BasketResponse)
def decrement_item_quantity(basket_id: int, basket_item_id: int, db: Session = Depends(get_db)):
    """
    Decrement the quantity of a specific item in the basket by one.
    If the quantity reaches zero, remove the item from the basket.
    """
    # Check if the basket exists
    basket = db.query(Basket).filter(Basket.basket_id == basket_id).first()
    if not basket:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Basket not found")

    # Check if the item exists in the basket
    item = db.query(BasketItem).filter(BasketItem.basket_item_id == basket_item_id, BasketItem.basket_id == basket_id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Basket item not found")

    if item.quantity > 1:
        # Decrement the quantity by 1
        item.quantity -= 1
        db.commit()
    else:
        # Remove the item from the basket if the quantity reaches zero
        db.delete(item)
        db.commit()

    db.refresh(basket)
    return _build_basket_response(basket, db)



@router.delete("/{basket_id}", response_model=BasketResponse)
def clear_basket(basket_id: int, db: Session = Depends(get_db)):
    """
    Clear all items in the basket but do not delete the basket itself.
    """
    basket = db.query(Basket).filter(Basket.basket_id == basket_id).first()
    if not basket:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Basket not found")

    db.query(BasketItem).filter(BasketItem.basket_id == basket_id).delete()
    db.commit()
    return _build_basket_response(basket, db)
