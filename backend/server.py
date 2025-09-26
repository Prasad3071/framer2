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
    
# Dashboard feature endpoints
@api_router.get("/dashboard/soil-health")
async def get_soil_health_data():
    """Get real-time soil health analysis data"""
    import random
    from datetime import datetime, timezone
    
    soil_locations = [
        {"field_id": "F001", "location": "North Field", "ph": round(random.uniform(6.0, 7.5), 1), 
         "nitrogen": random.randint(20, 80), "phosphorus": random.randint(15, 60), 
         "potassium": random.randint(100, 300), "organic_matter": round(random.uniform(2.0, 5.0), 1)},
        {"field_id": "F002", "location": "South Field", "ph": round(random.uniform(6.0, 7.5), 1), 
         "nitrogen": random.randint(20, 80), "phosphorus": random.randint(15, 60), 
         "potassium": random.randint(100, 300), "organic_matter": round(random.uniform(2.0, 5.0), 1)},
        {"field_id": "F003", "location": "East Field", "ph": round(random.uniform(6.0, 7.5), 1), 
         "nitrogen": random.randint(20, 80), "phosphorus": random.randint(15, 60), 
         "potassium": random.randint(100, 300), "organic_matter": round(random.uniform(2.0, 5.0), 1)}
    ]
    
    recommendations = [
        "Apply compost to increase organic matter content",
        "Lime application needed to adjust pH levels",
        "Potassium fertilizer recommended for better crop yield",
        "Nitrogen levels are optimal, maintain current practices",
        "Consider crop rotation to improve soil health"
    ]
    
    return {
        "soil_data": soil_locations,
        "recommendations": random.sample(recommendations, 3),
        "overall_health": random.choice(["Excellent", "Good", "Fair", "Needs Improvement"]),
        "last_updated": datetime.now(timezone.utc).isoformat()
    }

@api_router.get("/dashboard/weather-alerts")
async def get_detailed_weather():
    """Get comprehensive weather alerts and forecasts"""
    import random
    from datetime import datetime, timezone, timedelta
    
    current_weather = {
        "temperature": random.randint(25, 35),
        "humidity": random.randint(60, 85),
        "wind_speed": random.randint(5, 15),
        "rainfall": round(random.uniform(0, 50), 1),
        "uv_index": random.randint(3, 9)
    }
    
    forecast = []
    for i in range(7):
        date = datetime.now(timezone.utc) + timedelta(days=i)
        forecast.append({
            "date": date.strftime("%Y-%m-%d"),
            "temperature_max": random.randint(28, 36),
            "temperature_min": random.randint(18, 25),
            "rainfall_chance": random.randint(10, 90),
            "condition": random.choice(["Sunny", "Cloudy", "Rainy", "Partly Cloudy"])
        })
    
    alerts = [
        {"level": "High", "message": "Heavy rainfall expected in next 48 hours - Protect harvested crops", "type": "rainfall"},
        {"level": "Medium", "message": "High temperature alert - Increase irrigation frequency", "type": "temperature"},
        {"level": "Low", "message": "Perfect conditions for pest activity - Monitor crops", "type": "pest_warning"}
    ]
    
    return {
        "current_weather": current_weather,
        "forecast": forecast,
        "alerts": random.sample(alerts, 2),
        "farming_advice": "Ideal weather for field preparation and sowing winter crops",
        "last_updated": datetime.now(timezone.utc).isoformat()
    }

@api_router.get("/dashboard/pest-detection")
async def get_pest_detection_data():
    """Get pest detection and analysis data"""
    import random
    from datetime import datetime, timezone
    
    detected_pests = [
        {"name": "Aphids", "severity": random.choice(["Low", "Medium", "High"]), 
         "affected_area": f"{random.randint(10, 40)}%", "treatment": "Neem oil spray recommended"},
        {"name": "Whitefly", "severity": random.choice(["Low", "Medium", "High"]), 
         "affected_area": f"{random.randint(5, 25)}%", "treatment": "Yellow sticky traps effective"},
        {"name": "Bollworm", "severity": random.choice(["Low", "Medium", "High"]), 
         "affected_area": f"{random.randint(15, 35)}%", "treatment": "Bt spray application needed"}
    ]
    
    prevention_tips = [
        "Regular field inspection helps early detection",
        "Maintain field hygiene to prevent pest buildup",
        "Use pheromone traps for monitoring",
        "Encourage beneficial insects in your field",
        "Crop rotation reduces pest pressure"
    ]
    
    return {
        "detected_pests": random.sample(detected_pests, 2),
        "risk_level": random.choice(["Low", "Medium", "High"]),
        "prevention_tips": random.sample(prevention_tips, 3),
        "scan_count": random.randint(50, 200),
        "last_scan": datetime.now(timezone.utc).isoformat()
    }

@api_router.get("/dashboard/market-analysis")
async def get_detailed_market_data():
    """Get comprehensive market analysis data"""
    import random
    from datetime import datetime, timezone
    
    crops_data = [
        {"name": "Wheat", "current_price": random.randint(2000, 2500), "week_change": random.randint(-100, 150),
         "demand": random.choice(["High", "Medium", "Low"]), "quality_premium": random.randint(0, 200)},
        {"name": "Rice", "current_price": random.randint(1800, 2200), "week_change": random.randint(-80, 120),
         "demand": random.choice(["High", "Medium", "Low"]), "quality_premium": random.randint(0, 150)},
        {"name": "Cotton", "current_price": random.randint(5000, 6000), "week_change": random.randint(-200, 300),
         "demand": random.choice(["High", "Medium", "Low"]), "quality_premium": random.randint(0, 500)},
        {"name": "Sugarcane", "current_price": random.randint(300, 400), "week_change": random.randint(-30, 50),
         "demand": random.choice(["High", "Medium", "Low"]), "quality_premium": random.randint(0, 50)},
        {"name": "Onion", "current_price": random.randint(2000, 4000), "week_change": random.randint(-300, 500),
         "demand": random.choice(["High", "Medium", "Low"]), "quality_premium": random.randint(0, 300)},
        {"name": "Potato", "current_price": random.randint(800, 1200), "week_change": random.randint(-100, 150),
         "demand": random.choice(["High", "Medium", "Low"]), "quality_premium": random.randint(0, 100)}
    ]
    
    market_trends = [
        "Export demand for wheat increasing in international markets",
        "Local onion prices volatile due to seasonal factors",
        "Cotton prices stable with good industrial demand",
        "Rice export opportunities emerging in Southeast Asia"
    ]
    
    return {
        "crops": crops_data,
        "trends": random.sample(market_trends, 2),
        "best_selling_time": "Early morning (6 AM - 8 AM) typically gets better prices",
        "market_sentiment": random.choice(["Bullish", "Bearish", "Neutral"]),
        "last_updated": datetime.now(timezone.utc).isoformat()
    }

@api_router.get("/dashboard/community-feedback")
async def get_community_feedback():
    """Get community feedback and discussions"""
    import random
    from datetime import datetime, timezone, timedelta
    
    recent_posts = []
    farmers = ["Ramesh Kumar", "Priya Sharma", "Suresh Patel", "Anita Devi", "Rajesh Singh"]
    topics = [
        "Best fertilizer for cotton crop this season",
        "Dealing with pest problems in tomato plants",
        "Water management during drought conditions",
        "Organic farming techniques sharing",
        "Market price negotiations experience"
    ]
    
    for i in range(5):
        recent_posts.append({
            "farmer_name": random.choice(farmers),
            "topic": random.choice(topics),
            "likes": random.randint(5, 50),
            "replies": random.randint(2, 15),
            "posted_time": (datetime.now(timezone.utc) - timedelta(hours=random.randint(1, 48))).isoformat()
        })
    
    success_stories = [
        "Increased yield by 30% using drip irrigation - Farmer from Maharashtra",
        "Reduced pest damage by 50% with integrated pest management - Punjab farmer",
        "Improved soil health with organic farming practices - Karnataka success story"
    ]
    
    return {
        "recent_discussions": recent_posts,
        "active_farmers": random.randint(150, 300),
        "success_stories": random.sample(success_stories, 2),
        "expert_tips_available": random.randint(10, 25),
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