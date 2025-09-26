from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr, validator
from typing import List, Optional
import uuid
from datetime import datetime, timedelta, timezone
import jwt
from passlib.context import CryptContext
import secrets
import re

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto", bcrypt__default_rounds=12)
security = HTTPBearer()
SECRET_KEY = secrets.token_urlsafe(32)
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

# Define Models
class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    email: EmailStr
    hashed_password: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    is_active: bool = True
    reset_token: Optional[str] = None
    reset_token_expires: Optional[datetime] = None

class UserSignup(BaseModel):
    username: str
    email: EmailStr
    password: str
    confirm_password: str

    @validator('username')
    def validate_username(cls, v):
        if len(v) < 3:
            raise ValueError('Username must be at least 3 characters long')
        if not re.match("^[a-zA-Z0-9_]+$", v):
            raise ValueError('Username can only contain letters, numbers, and underscores')
        return v

    @validator('password')
    def validate_password(cls, v):
        if len(v) < 6:
            raise ValueError('Password must be at least 6 characters long')
        return v

    @validator('confirm_password')
    def passwords_match(cls, v, values, **kwargs):
        if 'password' in values and v != values['password']:
            raise ValueError('Passwords do not match')
        return v

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class ForgotPassword(BaseModel):
    email: EmailStr

class ResetPassword(BaseModel):
    token: str
    new_password: str
    confirm_password: str

    @validator('new_password')
    def validate_password(cls, v):
        if len(v) < 6:
            raise ValueError('Password must be at least 6 characters long')
        return v

    @validator('confirm_password')
    def passwords_match(cls, v, values, **kwargs):
        if 'new_password' in values and v != values['new_password']:
            raise ValueError('Passwords do not match')
        return v

class UserResponse(BaseModel):
    id: str
    username: str
    email: str
    created_at: datetime
    is_active: bool

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

# Helper functions
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    # Ensure password is properly encoded and within bcrypt limits
    if isinstance(password, str):
        password_bytes = password.encode('utf-8')
    else:
        password_bytes = password
    
    # Bcrypt has a 72 byte limit
    if len(password_bytes) > 72:
        password_bytes = password_bytes[:72]
    
    password = password_bytes.decode('utf-8')
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
    except jwt.PyJWTError:
        raise credentials_exception
    
    user = await db.users.find_one({"email": email})
    if user is None:
        raise credentials_exception
    return User(**user)

# Authentication routes
@api_router.post("/auth/signup", response_model=Token)
async def signup(user_data: UserSignup):
    # Check if user already exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    existing_username = await db.users.find_one({"username": user_data.username})
    if existing_username:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already taken"
        )
    
    # Create new user
    hashed_password = get_password_hash(user_data.password)
    user = User(
        username=user_data.username,
        email=user_data.email,
        hashed_password=hashed_password
    )
    
    await db.users.insert_one(user.dict())
    
    # Create access token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )
    
    user_response = UserResponse(
        id=user.id,
        username=user.username,
        email=user.email,
        created_at=user.created_at,
        is_active=user.is_active
    )
    
    return Token(access_token=access_token, token_type="bearer", user=user_response)

@api_router.post("/auth/login", response_model=Token)
async def login(user_data: UserLogin):
    user = await db.users.find_one({"email": user_data.email})
    if not user or not verify_password(user_data.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    if not user["is_active"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Inactive user"
        )
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user["email"]}, expires_delta=access_token_expires
    )
    
    user_response = UserResponse(**user)
    return Token(access_token=access_token, token_type="bearer", user=user_response)

@api_router.post("/auth/forgot-password")
async def forgot_password(data: ForgotPassword):
    user = await db.users.find_one({"email": data.email})
    if not user:
        # Don't reveal whether email exists for security
        return {"message": "If the email exists, a reset link has been sent"}
    
    # Generate reset token
    reset_token = secrets.token_urlsafe(32)
    reset_token_expires = datetime.now(timezone.utc) + timedelta(hours=1)
    
    await db.users.update_one(
        {"email": data.email},
        {
            "$set": {
                "reset_token": reset_token,
                "reset_token_expires": reset_token_expires
            }
        }
    )
    
    return {"message": "If the email exists, a reset link has been sent", "token": reset_token}

@api_router.post("/auth/reset-password")
async def reset_password(data: ResetPassword):
    user = await db.users.find_one({
        "reset_token": data.token,
        "reset_token_expires": {"$gt": datetime.now(timezone.utc)}
    })
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset token"
        )
    
    hashed_password = get_password_hash(data.new_password)
    
    await db.users.update_one(
        {"reset_token": data.token},
        {
            "$set": {"hashed_password": hashed_password},
            "$unset": {"reset_token": "", "reset_token_expires": ""}
        }
    )
    
    return {"message": "Password reset successfully"}

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_user)):
    return UserResponse(**current_user.dict())

# Contact form
class ContactForm(BaseModel):
    name: str
    email: EmailStr
    phone: str
    message: str

@api_router.post("/contact")
async def submit_contact(form_data: ContactForm):
    contact_dict = form_data.dict()
    contact_dict["id"] = str(uuid.uuid4())
    contact_dict["created_at"] = datetime.now(timezone.utc)
    
    await db.contacts.insert_one(contact_dict)
    return {"message": "Contact form submitted successfully"}

# Feedback form
class Feedback(BaseModel):
    user_id: Optional[str] = None
    rating: int = Field(..., ge=1, le=5)
    feedback_text: str
    category: str = "general"

@api_router.post("/feedback")
async def submit_feedback(feedback_data: Feedback, current_user: Optional[User] = Depends(get_current_user)):
    feedback_dict = feedback_data.dict()
    feedback_dict["id"] = str(uuid.uuid4())
    feedback_dict["created_at"] = datetime.now(timezone.utc)
    if current_user:
        feedback_dict["user_id"] = current_user.id
    
    await db.feedback.insert_one(feedback_dict)
    return {"message": "Feedback submitted successfully"}

# Basic API routes
@api_router.get("/")
async def root():
    return {"message": "Dharti Saathi - Farming Advisory Platform API"}

# Real-time data endpoints
@api_router.get("/realtime/stats")
async def get_realtime_stats():
    """Get real-time platform statistics"""
    try:
        user_count = await db.users.count_documents({})
        feedback_count = await db.feedback.count_documents({})
        contact_count = await db.contacts.count_documents({})
        
        # Mock some additional real-time stats
        import random
        from datetime import datetime, timezone
        
        stats = {
            "total_farmers": user_count,
            "total_feedback": feedback_count,
            "total_contacts": contact_count,
            "active_users": random.randint(50, 200),
            "crops_analyzed": random.randint(1000, 5000),
            "weather_alerts": random.randint(10, 50),
            "last_updated": datetime.now(timezone.utc).isoformat()
        }
        
        return stats
    except Exception as e:
        logger.error(f"Error getting stats: {str(e)}")
        return {"error": "Failed to fetch statistics"}

@api_router.get("/realtime/weather")
async def get_weather_data():
    """Get real-time weather data (mock implementation)"""
    import random
    from datetime import datetime, timezone
    
    # Mock weather data for different farming regions
    weather_locations = [
        {"city": "Delhi", "temp": random.randint(25, 35), "humidity": random.randint(60, 80)},
        {"city": "Mumbai", "temp": random.randint(28, 32), "humidity": random.randint(75, 90)},
        {"city": "Bangalore", "temp": random.randint(22, 28), "humidity": random.randint(65, 75)},
        {"city": "Chennai", "temp": random.randint(30, 35), "humidity": random.randint(70, 85)},
        {"city": "Hyderabad", "temp": random.randint(26, 32), "humidity": random.randint(55, 75)}
    ]
    
    weather_data = {
        "locations": weather_locations,
        "alerts": [
            "Heavy rainfall expected in Maharashtra - Protect crops",
            "High temperature alert for Rajasthan - Increase irrigation",
            "Perfect weather for sowing in Punjab"
        ],
        "last_updated": datetime.now(timezone.utc).isoformat()
    }
    
    return weather_data

@api_router.get("/realtime/market")
async def get_market_prices():
    """Get real-time market price data (mock implementation)"""
    import random
    from datetime import datetime, timezone
    
    crops = [
        {"name": "Wheat", "price": random.randint(2000, 2500), "change": random.randint(-50, 100)},
        {"name": "Rice", "price": random.randint(1800, 2200), "change": random.randint(-30, 80)},
        {"name": "Cotton", "price": random.randint(5000, 6000), "change": random.randint(-100, 200)},
        {"name": "Sugarcane", "price": random.randint(300, 400), "change": random.randint(-20, 40)},
        {"name": "Onion", "price": random.randint(2000, 4000), "change": random.randint(-200, 300)},
        {"name": "Potato", "price": random.randint(800, 1200), "change": random.randint(-50, 100)}
    ]
    
    market_data = {
        "crops": crops,
        "trend": "Mixed trends across different crops",
        "last_updated": datetime.now(timezone.utc).isoformat()
    }
    
    return market_data

@api_router.get("/realtime/farming-tips")
async def get_farming_tips():
    """Get real-time farming tips and alerts"""
    import random
    from datetime import datetime, timezone
    
    tips = [
        "🌱 Best time for sowing winter crops is approaching",
        "💧 Monitor soil moisture levels regularly during monsoon",
        "🔍 Check for pest infestations in standing crops",
        "📊 Market prices for wheat showing upward trend",
        "🌡️ Temperature variations affect crop growth - plan accordingly",
        "🚜 Prepare equipment for harvesting season",
        "🌧️ Ensure proper drainage in fields to prevent waterlogging"
    ]
    
    selected_tips = random.sample(tips, 3)
    
    return {
        "tips": selected_tips,
        "last_updated": datetime.now(timezone.utc).isoformat()
    }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()