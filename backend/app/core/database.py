from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from app.core.config import settings

engine = create_engine(settings.DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def init_db():
    from app.models.user import AppUser
    from app.models.brand import Brand
    from app.models.watch import Watch
    from app.models.review import Review
    from app.models.transaction import Transaction
    from app.models.condition_type import ConditionType
    from app.models.status_type import StatusType
    from app.models.role import Role
    
    Base.metadata.create_all(bind=engine)
    
    # Initialize default role
    db = SessionLocal()
    try:
        if not db.query(Role).first():
            default_role = Role(role_id=1, role_name="user")
            db.add(default_role)
            db.commit()
    finally:
        db.close()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
