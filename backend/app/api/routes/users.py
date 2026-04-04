from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import hash_password, verify_password, create_access_token
from app.models.user import User
from app.schemas.user import UserCreate, UserOut, Token
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

@router.post("/register", response_model=UserOut)
def register(user: UserCreate, db: Session = Depends(get_db)):
    try:
        existing = db.query(User).filter(User.email == user.email).first()
        if existing:
            raise HTTPException(status_code=400, detail="Email already exists")
        new_user = User(
            name=user.name,
            email=user.email,
            password=hash_password(user.password),
            role=user.role
        )
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
        logger.info(f"New user registered: {user.email}")
        return new_user
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Registration error: {str(e)}")
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Registration failed: {str(e)}")

@router.post("/login", response_model=Token)
def login(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    try:
        print(f"\n{'='*60}")
        print(f"🔐 [Backend] LOGIN REQUEST RECEIVED")
        print(f"{('='*60)}")
        print(f"📧 Username/Email: {form.username}")
        print(f"📝 Password provided: {'Yes' if form.password else 'No'}")
        
        logger.info(f"Login attempt for: {form.username}")
        
        # Query the user
        print(f"🔍 [Backend] Querying database for user...")
        user = db.query(User).filter(User.email == form.username).first()
        
        if user:
            print(f"✅ [Backend] User found in database: {user.email}")
            print(f"   - User ID: {user.id}")
            print(f"   - User Name: {user.name}")
            print(f"   - User Role: {user.role}")
            print(f"   - Password hash stored: {user.password[:20]}...")
        else:
            print(f"❌ [Backend] User NOT found in database for email: {form.username}")
            print(f"   - Available users in DB:")
            all_users = db.query(User).all()
            for u in all_users:
                print(f"     * {u.email} (ID: {u.id})")
        
        # Verify password
        if user:
            print(f"🔑 [Backend] Verifying password...")
            password_valid = verify_password(form.password, user.password)
            print(f"   - Password valid: {password_valid}")
            if not password_valid:
                print(f"❌ [Backend] Password verification FAILED")
                raise HTTPException(status_code=401, detail="Invalid credentials")
        else:
            print(f"❌ [Backend] Cannot verify password - user not found")
            raise HTTPException(status_code=401, detail="Invalid credentials")
        
        # Create token
        print(f"🎫 [Backend] Creating access token...")
        token = create_access_token({"sub": user.email, "role": user.role})
        print(f"✅ [Backend] Token created successfully")
        print(f"   - Token (first 20 chars): {token[:20]}...")
        
        response = {"access_token": token, "token_type": "bearer"}
        print(f"📤 [Backend] Returning response: {response}")
        print(f"{'='*60}\n")
        logger.info(f"✅ Login successful for: {form.username}")
        return response
        
    except HTTPException as he:
        print(f"❌ [Backend] HTTPException: {he.detail}")
        print(f"{'='*60}\n")
        logger.error(f"HTTP Error during login: {he.detail}")
        raise
    except Exception as e:
        print(f"❌ [Backend] EXCEPTION: {str(e)}")
        print(f"   - Exception type: {type(e).__name__}")
        import traceback
        print(f"   - Traceback:")
        traceback.print_exc()
        print(f"{'='*60}\n")
        logger.error(f"Login error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Login failed: {str(e)}")

@router.get("/", response_model=list[UserOut])
def list_users(db: Session = Depends(get_db)):
    return db.query(User).all()

@router.delete("/{user_id}")
def delete_user(user_id: int, db: Session = Depends(get_db)):
    try:
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        # Don't allow deleting the only admin
        if user.role == UserRole.admin:
            admin_count = db.query(User).filter(User.role == UserRole.admin).count()
            if admin_count <= 1:
                raise HTTPException(status_code=400, detail="Cannot delete the only admin user")
        db.delete(user)
        db.commit()
        logger.info(f"User deleted: {user.email}")
        return {"message": "User deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Delete user error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to delete user: {str(e)}")

@router.put("/{user_id}", response_model=UserOut)
def update_user(user_id: int, data: UserCreate, db: Session = Depends(get_db)):
    try:
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Check if email is being changed to an existing email
        if data.email != user.email:
            existing = db.query(User).filter(User.email == data.email).first()
            if existing:
                raise HTTPException(status_code=400, detail="Email already exists")
        
        user.name = data.name
        user.email = data.email
        user.role = data.role
        user.password = hash_password(data.password)
        db.commit()
        db.refresh(user)
        logger.info(f"User updated: {user.email}")
        return user
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Update user error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to update user: {str(e)}")
