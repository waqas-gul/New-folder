from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from .config import settings
import logging

logger = logging.getLogger(__name__)

print(f"🗄️  [Database] Connecting to: {settings.DATABASE_URL}")
logger.info(f"Database URL: {settings.DATABASE_URL}")

try:
    engine = create_engine(settings.DATABASE_URL, echo=False)
    print(f"✅ [Database] Engine created successfully")
except Exception as e:
    print(f"❌ [Database] Failed to create engine: {e}")
    raise

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        print(f"📊 [Database] Creating new session...")
        yield db
    except Exception as e:
        print(f"❌ [Database] Session error: {e}")
        raise
    finally:
        print(f"📊 [Database] Closing session...")
        db.close()
