from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import user_router, watch_router, transaction_router, review_router,brand_router,basket_router,payment_router
from app.core.database import init_db,engine
from sqlalchemy import inspect



# Initialize database
init_db()

app = FastAPI()

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include all routers
app.include_router(basket_router.router)
app.include_router(user_router.router)
app.include_router(watch_router.router)
app.include_router(transaction_router.router)
app.include_router(review_router.router)
app.include_router(brand_router.router)
app.include_router(payment_router.router)

@app.get("/tables")
def list_tables():
    inspector = inspect(engine)
    return inspector.get_table_names()
