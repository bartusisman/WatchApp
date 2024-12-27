import logging
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.models.watch import Watch, WatchCategory, Category
from app.models.brand import Brand
from app.schemas.watch import WatchCreate, WatchUpdate, WatchResponse, WatchBrandResponse
from app.models.review import Review
from app.schemas.category import CategoryResponse
from app.core.database import get_db
from app.auth.jwt_auth import get_current_user
from app.models.user import AppUser
from fastapi import Query
from typing import Optional,List
from decimal import Decimal
from sqlalchemy import or_, func
from fastapi_cache.decorator import cache
import base64

router = APIRouter(prefix="/watches", tags=["watches"])
logger = logging.getLogger("watch_router")


@router.get("/search", response_model=List[WatchResponse])  # Search wwatch by model or description
@cache(expire=3600) 
def search_watches(
    query: str = Query(..., description="Search query for model or description"),
    db: Session = Depends(get_db)
):
    try:
        logger.info(f"Search query received: {query}")
        watches = db.query(Watch).filter(
            or_(
                Watch.model.ilike(f"%{query}%"),
                Watch.description.ilike(f"%{query}%")
            )
        ).all()
        
        if not watches:
            return []
        
        return [WatchResponse.from_orm(watch) for watch in watches]

    except Exception as e:
        logger.error("Error searching watches: %s", str(e))
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Internal server error")


@router.get("/filter", response_model=List[WatchResponse])
@cache(expire=3600) 
def filter_watches(
    brand_id: Optional[int] = Query(None),
    category_id: Optional[int] = Query(None),
    dial_color: Optional[str] = Query(None),
    case_material: Optional[str] = Query(None),
    min_price: Optional[Decimal] = Query(None),
    max_price: Optional[Decimal] = Query(None),
    sort_by_price: Optional[str] = Query(None, regex="^(asc|desc)$"),
    db: Session = Depends(get_db)
):
    try:
        # Start building the query
        query = db.query(Watch)
        
        # Apply filters conditionally
        if brand_id is not None:
            query = query.filter(Watch.brand_id == brand_id)

        # Join with WatchCategory to filter by category_id
        if category_id is not None:
            query = query.join(WatchCategory, Watch.watch_id == WatchCategory.watch_id)\
                         .filter(WatchCategory.category_id == category_id)
        
        if dial_color is not None:
            query = query.filter(Watch.dial_color.ilike(f"%{dial_color}%"))
        if case_material is not None:
            query = query.filter(Watch.case_material.ilike(f"%{case_material}%"))
        if min_price is not None:
            query = query.filter(Watch.price >= min_price)
        if max_price is not None:
            query = query.filter(Watch.price <= max_price)

        # Apply sorting by price
        if sort_by_price == "asc":
            query = query.order_by(Watch.price.asc())
        elif sort_by_price == "desc":
            query = query.order_by(Watch.price.desc())

        # Execute the query and get results
        watches = query.all()
        
        # Return results with proper response model
        return [WatchResponse.from_orm(watch) for watch in watches]

    except Exception as e:
        logger.error("Error filtering watches: %s", str(e))
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Internal server error")
    
@router.get("/popular", response_model=List[WatchResponse])
@cache(expire=3600) 
def get_popular_watches(
    sort_by: str = Query("desc", regex="^(asc|desc)$"),
    db: Session = Depends(get_db)
):
    """
    Retrieve watches sorted by the number of reviews (popularity).

    Parameters:
    - sort_by: "asc" for ascending order, "desc" for descending order (default: "desc").
    """
    try:
        # Subquery to count the number of reviews for each watch
        subquery = db.query(
            Review.watch_id, func.count(Review.review_id).label("review_count")
        ).group_by(Review.watch_id).subquery()

        # Join Watch with the subquery and sort by review_count
        query = db.query(Watch, subquery.c.review_count).outerjoin(
            subquery, Watch.watch_id == subquery.c.watch_id
        )
        
        # Apply sorting based on review count
        if sort_by == "asc":
            query = query.order_by(subquery.c.review_count.asc().nullslast())
        else:
            query = query.order_by(subquery.c.review_count.desc().nullslast())
        
        # Fetch results
        results = query.all()

        # Extract the watches and map them to the response model
        watches = [result[0] for result in results]
        return [WatchResponse.from_orm(watch) for watch in watches]

    except Exception as e:
        logger.error("Error fetching popular watches: %s", str(e))
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )
    
@router.get("/dial-colors", response_model=List[str])
def get_all_dial_colors(db: Session = Depends(get_db)):
    try:
        # Query to get all unique dial colors
        dial_colors = db.query(Watch.dial_color).distinct().all()
        # Extract the values as a list of strings
        return [color[0] for color in dial_colors]
    except Exception as e:
        logger.error("Error fetching dial colors: %s", str(e))
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Internal server error")

@router.get("/case-materials", response_model=List[str])
def get_all_case_materials(db: Session = Depends(get_db)):
    try:
        # Query to get all unique case materials
        case_materials = db.query(Watch.case_material).distinct().all()
        # Extract the values as a list of strings
        return [material[0] for material in case_materials]
    except Exception as e:
        logger.error("Error fetching case materials: %s", str(e))
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Internal server error")


@router.get("/", response_model=list[WatchResponse])  # Get all watches
@cache(expire=3600) 
def get_all_watches(db: Session = Depends(get_db)):
    try:
        watches = db.query(Watch).all()
        logger.info("Fetched all watches")
        return [WatchResponse.from_orm(watch) for watch in watches]
    except Exception as e:
        logger.error("Error fetching watches: %s", str(e))
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Internal server error")


@router.get("/categories", response_model=List[CategoryResponse])  # Get all categories
def get_all_categories(db: Session = Depends(get_db)):
    try:
        categories = db.query(Category).all()
        return [{"category_id": category.category_id, "name": category.name, "description": category.description} for category in categories]
    except Exception as e:
        logger.error("Error fetching categories: %s", str(e))
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Internal server error")


@router.get("/{watch_id}", response_model=WatchResponse)  # Get a specific watch
def get_watch(watch_id: int, db: Session = Depends(get_db)):
    try:
        watch = db.query(Watch).filter(Watch.watch_id == watch_id).first()
        if not watch:
            logger.warning("Watch with ID %s not found", watch_id)
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Watch not found")
        logger.info("Fetched watch with ID %s", watch_id)
        return WatchResponse.from_orm(watch)
    except Exception as e:
        logger.error("Error fetching watch with ID %s: %s", watch_id, str(e))
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Internal server error")


@router.post("/", response_model=WatchResponse, status_code=status.HTTP_201_CREATED)
def create_watch(
    watch: WatchCreate, 
    db: Session = Depends(get_db), 
    current_user: AppUser = Depends(get_current_user)
):
    """
    Create a new watch and associate it with the specified categories.
    Only users with role_id = 2 are allowed to perform this action.
    """
    try:
        # Check if the user has the required role
        if current_user.role_id != 2:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to create a watch."
            )

        # Ensure the brand exists
        brand = db.query(Brand).filter(Brand.brand_id == watch.brand_id).first()
        if not brand:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, 
                detail=f"Brand with ID {watch.brand_id} not found."
            )
        
        # Ensure categories exist (optional)
        if watch.category_ids:
            categories = db.query(Category).filter(Category.category_id.in_(watch.category_ids)).all()
            if len(categories) != len(watch.category_ids):
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND, 
                    detail="One or more categories not found."
                )

        # Decode image data from base64 if provided
        image_data = None
        if watch.image_data:
            image_data = base64.b64decode(watch.image_data)

        # Create the watch
        db_watch = Watch(
            user_id=current_user.user_id,  # Set the user_id from current_user
            model=watch.model,
            reference_number=watch.reference_number,
            case_material=watch.case_material,
            dial_color=watch.dial_color,
            year=watch.year,
            brand_id=watch.brand_id,
            condition_id=watch.condition_id,
            status_id=watch.status_id,
            description=watch.description,
            price=watch.price,
            stock=watch.stock,
            warranty_status=watch.warranty_status,
            distributor=watch.distributor,
            image_data=image_data,
        )
        db.add(db_watch)
        db.commit()
        db.refresh(db_watch)

        logger.info("Created new watch with ID %s by user %s", db_watch.watch_id, current_user.username)

        # Return the created watch as a response model
        return WatchResponse.from_orm(db_watch)

    except Exception as e:
        logger.error("Error creating watch: %s", str(e))
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, 
            detail="Internal server error"
        )



@router.put("/{watch_id}", response_model=WatchResponse)  # Change a watch
def update_watch(watch_id: int, watch: WatchUpdate, db: Session = Depends(get_db), current_user: AppUser = Depends(get_current_user)):
    try:
        db_watch = db.query(Watch).filter(Watch.watch_id == watch_id, Watch.user_id == current_user.user_id).first()
        if not db_watch:
            logger.warning("Watch with ID %s not found for update", watch_id)
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Watch not found")
        
        for key, value in watch.dict(exclude_unset=True).items():
            setattr(db_watch, key, value)
        db.commit()
        db.refresh(db_watch)
        logger.info("Updated watch with ID %s", watch_id)
        return WatchResponse.from_orm(db_watch)
    except Exception as e:
        logger.error("Error updating watch with ID %s: %s", watch_id, str(e))
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Internal server error")


@router.delete("/{watch_id}", status_code=status.HTTP_204_NO_CONTENT)  # Delete a watch
def delete_watch(watch_id: int, db: Session = Depends(get_db), current_user: AppUser = Depends(get_current_user)):
    try:
        if current_user.role_id != 2:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to create a watch."
            )
            
        db_watch = db.query(Watch).filter(Watch.watch_id == watch_id, Watch.user_id == current_user.user_id).first()
        if not db_watch:
            logger.warning("Watch with ID %s not found for deletion", watch_id)
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Watch not found")
        
        db.delete(db_watch)
        db.commit()
        logger.info("Deleted watch with ID %s", watch_id)
    except Exception as e:
        logger.error("Error deleting watch with ID %s: %s", watch_id, str(e))
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Internal server error")
    
@router.get("/test")
def test_watch_table(db: Session = Depends(get_db)):
    try:
        watches = db.query(Watch).all()
        return {"count": len(watches)}
    except Exception as e:
        logger.error("Error testing watch table: %s", str(e))
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Internal server error")
    

@router.get("/getBrandAndModel/{watch_id}", response_model=WatchBrandResponse)
@cache(expire=3600) 
def getBrandAndModel(watch_id: int, db: Session = Depends(get_db)):
    watch = db.query(Watch).filter(Watch.watch_id == watch_id).first()
    
    if not watch:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Watch not found")

    return WatchBrandResponse(
        watch_id=watch.watch_id,
        model=watch.model,
        brand=watch.brand.name
    )
    

@router.get("/categories/{category_id}/watches", response_model=List[WatchResponse])  # Get watches of a specific category
@cache(expire=3600)
def get_watches_by_category(category_id: int, db: Session = Depends(get_db)):
    try:
        watches = db.query(Watch)\
            .join(WatchCategory, Watch.watch_id == WatchCategory.watch_id)\
            .filter(WatchCategory.category_id == category_id)\
            .all()
        
        if not watches:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No watches found for this category")
        
        return [WatchResponse.from_orm(watch) for watch in watches]
    except Exception as e:
        logger.error("Error fetching watches for category %s: %s", category_id, str(e))
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Internal server error")
    
@router.delete("/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_category(
    category_id: int,
    db: Session = Depends(get_db),
    current_user: AppUser = Depends(get_current_user)
):
    """
    Delete a watch category by ID.
    Only Product Managers (role_id = 2) can perform this action.
    """
    try:
        # Check if the current user has the required role
        if current_user.role_id != 2:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only Product Managers can delete a category."
            )

        # Fetch the category by ID
        category = db.query(Category).filter(Category.category_id == category_id).first()
        if not category:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Category not found."
            )

        # Check if the category is associated with any watches
        associated_watches = db.query(WatchCategory).filter(WatchCategory.category_id == category_id).first()
        if associated_watches:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot delete category because it is associated with watches."
            )

        # Delete the category
        db.delete(category)
        db.commit()
        
        logger.info(f"Category ID {category_id} deleted successfully by User ID {current_user.user_id}")
        return {"message": f"Category with ID {category_id} has been successfully deleted."}

    except HTTPException as e:
        raise e
    except Exception as e:
        db.rollback()
        logger.error("Error deleting category with ID %s: %s", category_id, str(e))
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete category due to an internal error."
        )


@router.put("/{watch_id}/update-stock", status_code=status.HTTP_200_OK)
def update_watch_stock(
    watch_id: int, 
    new_stock: int, 
    db: Session = Depends(get_db), 
    current_user: AppUser = Depends(get_current_user)
):
    """
    Update the stock of a watch. Only users with role_id = 2 can perform this action.
    """
    try:
        # Check if the current user has the required role
        if current_user.role_id != 2:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to update the stock."
            )

        # Fetch the watch
        watch = db.query(Watch).filter(Watch.watch_id == watch_id).first()
        if not watch:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Watch not found."
            )

        # Update the stock
        watch.stock = new_stock
        db.commit()
        db.refresh(watch)

        return {
            "message": "Stock updated successfully.",
            "watch_id": watch.watch_id,
            "new_stock": watch.stock
        }

    except Exception as e:
        db.rollback()
        logger.error("Error updating stock for watch ID %s: %s", watch_id, str(e))
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )

@router.post("/categories", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED)
def create_category(
    category: CategoryResponse,
    db: Session = Depends(get_db),
    current_user: AppUser = Depends(get_current_user)
):
    """
    Create a new category for watches.
    Only Product Managers (role_id = 2) can create a category.
    """
    try:
        # Role-based access control
        if current_user.role_id != 2:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only Product Managers can create a category."
            )

        # Check if the category already exists
        existing_category = db.query(Category).filter(Category.name == category.name).first()
        if existing_category:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="A category with this name already exists."
            )

        # Create new category
        new_category = Category(
            name=category.name,
            description=category.description
        )
        db.add(new_category)
        db.commit()
        db.refresh(new_category)

        logger.info(f"Category '{category.name}' created successfully by User ID {current_user.user_id}")

        return {
            "category_id": new_category.category_id,
            "name": new_category.name,
            "description": new_category.description
        }

    except Exception as e:
        logger.error("Error creating category: %s", str(e))
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create category."
        )

