from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import user_router, watch_router, review_router,brand_router,basket_router,order_router,wishlist_router,refundrequest_router,sales_manager_router
from app.core.database import init_db,engine
from sqlalchemy import inspect
from fastapi_cache import FastAPICache
from fastapi_cache.backends.redis import RedisBackend
from redis import asyncio as aioredis
from contextlib import asynccontextmanager
import os


# Initialize database
init_db()

@asynccontextmanager
async def lifespan(app: FastAPI):
    redis_url = os.getenv("REDIS_URL", "redis://localhost:6379")
    redis = aioredis.from_url(redis_url, encoding="utf8", decode_responses=True)
    FastAPICache.init(RedisBackend(redis), prefix="fastapi-cache")
    yield

app = FastAPI(lifespan=lifespan)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include all routers
app.include_router(sales_manager_router.router)
app.include_router(basket_router.router)
app.include_router(user_router.router)
app.include_router(watch_router.router)
app.include_router(review_router.router)
app.include_router(brand_router.router)
app.include_router(order_router.router)
app.include_router(order_router.router)
app.include_router(wishlist_router.router)
app.include_router(refundrequest_router.router)

@app.get("/tables")
def list_tables():
    inspector = inspect(engine)
    return inspector.get_table_names()
