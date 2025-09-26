from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Form, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
import jwt
import bcrypt
from email_validator import validate_email, EmailNotValidError
import shutil
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI(title="BMS Payflow API", version="1.0.0")
api_router = APIRouter(prefix="/api")

# Security
security = HTTPBearer()
JWT_SECRET = "bms_payflow_secret_key_2025"  # In production, use environment variable

# File upload directory
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

# ====================
# PYDANTIC MODELS
# ====================

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    name: str
    password_hash: str
    role: str = "owner"  # owner, manager, cashier
    shop_id: Optional[str] = None
    is_active: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: str
    password: str

class Shop(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    address: str
    phone: str
    currency: str = "INR"
    gst_number: Optional[str] = None
    logo_url: Optional[str] = None
    owner_id: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ShopCreate(BaseModel):
    name: str
    address: str
    phone: str
    gst_number: Optional[str] = None

class Product(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    shop_id: str
    name: str
    image_url: Optional[str] = None
    cost_price: float
    selling_price: float
    gst_rate: Optional[float] = None
    stock: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProductCreate(BaseModel):
    name: str
    cost_price: float
    selling_price: float
    gst_rate: Optional[float] = None
    stock: int = 0

class Service(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    shop_id: str
    name: str
    image_url: Optional[str] = None
    price: float
    gst_rate: Optional[float] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ServiceCreate(BaseModel):
    name: str
    price: float
    gst_rate: Optional[float] = None

class Customer(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    shop_id: str
    name: str
    phone: str
    email: Optional[str] = None
    gst_number: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CustomerCreate(BaseModel):
    name: str
    phone: str
    email: Optional[str] = None
    gst_number: Optional[str] = None

class InvoiceItem(BaseModel):
    type: str  # "product" or "service"
    item_id: str
    item_name: str
    quantity: int = 1
    price: float
    notes: Optional[str] = None

class Invoice(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    shop_id: str
    customer_id: str
    customer_name: str
    invoice_number: str
    items: List[InvoiceItem]
    subtotal: float
    tax_amount: float = 0.0
    total_amount: float
    amount_received: float = 0.0
    balance: float = 0.0
    status: str = "draft"  # draft, paid, pending
    created_by: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class InvoiceCreate(BaseModel):
    customer_id: str
    items: List[InvoiceItem]
    amount_received: float = 0.0
    status: str = "draft"

class ChatMessage(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    shop_id: str
    user_id: str
    message: str
    response: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ChatRequest(BaseModel):
    message: str

# ====================
# HELPER FUNCTIONS
# ====================

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_access_token(data: dict):
    return jwt.encode(data, JWT_SECRET, algorithm="HS256")

def decode_access_token(token: str):
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        return payload
    except jwt.PyJWTError:
        return None

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    payload = decode_access_token(token)
    if payload is None:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    
    user = await db.users.find_one({"id": payload.get("user_id")})
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    
    return User(**user)

def generate_invoice_number(shop_id: str, date: datetime) -> str:
    # Format: INV-DDMMYY001
    date_code = date.strftime("%d%m%y")
    return f"INV-{date_code}001"  # Simplified for MVP

# ====================
# API ENDPOINTS
# ====================

@api_router.post("/auth/register")
async def register(user_data: UserCreate):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="User already exists")
    
    # Create user
    user = User(
        email=user_data.email,
        name=user_data.name,
        password_hash=hash_password(user_data.password)
    )
    
    await db.users.insert_one(user.dict())
    
    # Create access token
    token = create_access_token({"user_id": user.id})
    
    return {"access_token": token, "user": {"id": user.id, "email": user.email, "name": user.name}}

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email})
    if not user or not verify_password(credentials.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    token = create_access_token({"user_id": user["id"]})
    
    return {"access_token": token, "user": {"id": user["id"], "email": user["email"], "name": user["name"]}}

@api_router.post("/shops")
async def create_shop(shop_data: ShopCreate, current_user: User = Depends(get_current_user)):
    # Check if user already has a shop
    existing_shop = await db.shops.find_one({"owner_id": current_user.id})
    if existing_shop:
        raise HTTPException(status_code=400, detail="User already has a shop")
    
    shop = Shop(
        name=shop_data.name,
        address=shop_data.address,
        phone=shop_data.phone,
        gst_number=shop_data.gst_number,
        owner_id=current_user.id
    )
    
    await db.shops.insert_one(shop.dict())
    
    # Update user's shop_id
    await db.users.update_one(
        {"id": current_user.id},
        {"$set": {"shop_id": shop.id}}
    )
    
    return shop

@api_router.get("/shops/my-shop")
async def get_my_shop(current_user: User = Depends(get_current_user)):
    shop = await db.shops.find_one({"owner_id": current_user.id})
    if not shop:
        return None
    return Shop(**shop)

@api_router.get("/products")
async def get_products(current_user: User = Depends(get_current_user)):
    if not current_user.shop_id:
        raise HTTPException(status_code=400, detail="User has no shop")
    
    products = await db.products.find({"shop_id": current_user.shop_id}).to_list(1000)
    return [Product(**product) for product in products]

@api_router.post("/products")
async def create_product(product_data: ProductCreate, current_user: User = Depends(get_current_user)):
    if not current_user.shop_id:
        raise HTTPException(status_code=400, detail="User has no shop")
    
    product = Product(
        shop_id=current_user.shop_id,
        name=product_data.name,
        cost_price=product_data.cost_price,
        selling_price=product_data.selling_price,
        gst_rate=product_data.gst_rate,
        stock=product_data.stock
    )
    
    await db.products.insert_one(product.dict())
    return product

@api_router.get("/services")
async def get_services(current_user: User = Depends(get_current_user)):
    if not current_user.shop_id:
        raise HTTPException(status_code=400, detail="User has no shop")
    
    services = await db.services.find({"shop_id": current_user.shop_id}).to_list(1000)
    return [Service(**service) for service in services]

@api_router.post("/services")
async def create_service(service_data: ServiceCreate, current_user: User = Depends(get_current_user)):
    if not current_user.shop_id:
        raise HTTPException(status_code=400, detail="User has no shop")
    
    service = Service(
        shop_id=current_user.shop_id,
        name=service_data.name,
        price=service_data.price,
        gst_rate=service_data.gst_rate
    )
    
    await db.services.insert_one(service.dict())
    return service

@api_router.get("/customers")
async def get_customers(current_user: User = Depends(get_current_user)):
    if not current_user.shop_id:
        raise HTTPException(status_code=400, detail="User has no shop")
    
    customers = await db.customers.find({"shop_id": current_user.shop_id}).to_list(1000)
    return [Customer(**customer) for customer in customers]

@api_router.post("/customers")
async def create_customer(customer_data: CustomerCreate, current_user: User = Depends(get_current_user)):
    if not current_user.shop_id:
        raise HTTPException(status_code=400, detail="User has no shop")
    
    customer = Customer(
        shop_id=current_user.shop_id,
        name=customer_data.name,
        phone=customer_data.phone,
        email=customer_data.email,
        gst_number=customer_data.gst_number
    )
    
    await db.customers.insert_one(customer.dict())
    return customer

@api_router.get("/invoices")
async def get_invoices(current_user: User = Depends(get_current_user)):
    if not current_user.shop_id:
        raise HTTPException(status_code=400, detail="User has no shop")
    
    invoices = await db.invoices.find({"shop_id": current_user.shop_id}).to_list(1000)
    return [Invoice(**invoice) for invoice in invoices]

@api_router.post("/invoices")
async def create_invoice(invoice_data: InvoiceCreate, current_user: User = Depends(get_current_user)):
    if not current_user.shop_id:
        raise HTTPException(status_code=400, detail="User has no shop")
    
    # Get customer details
    customer = await db.customers.find_one({"id": invoice_data.customer_id, "shop_id": current_user.shop_id})
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    
    # Calculate totals
    subtotal = sum(item.quantity * item.price for item in invoice_data.items)
    tax_amount = 0.0  # Simplified for MVP
    total_amount = subtotal + tax_amount
    balance = total_amount - invoice_data.amount_received
    
    invoice = Invoice(
        shop_id=current_user.shop_id,
        customer_id=invoice_data.customer_id,
        customer_name=customer["name"],
        invoice_number=generate_invoice_number(current_user.shop_id, datetime.now(timezone.utc)),
        items=invoice_data.items,
        subtotal=subtotal,
        tax_amount=tax_amount,
        total_amount=total_amount,
        amount_received=invoice_data.amount_received,
        balance=balance,
        status=invoice_data.status,
        created_by=current_user.id
    )
    
    await db.invoices.insert_one(invoice.dict())
    return invoice

@api_router.get("/dashboard/stats")
async def get_dashboard_stats(current_user: User = Depends(get_current_user)):
    if not current_user.shop_id:
        raise HTTPException(status_code=400, detail="User has no shop")
    
    # Get basic stats
    total_products = await db.products.count_documents({"shop_id": current_user.shop_id})
    total_services = await db.services.count_documents({"shop_id": current_user.shop_id})
    total_customers = await db.customers.count_documents({"shop_id": current_user.shop_id})
    total_invoices = await db.invoices.count_documents({"shop_id": current_user.shop_id})
    
    # Get revenue (simplified)
    pipeline = [
        {"$match": {"shop_id": current_user.shop_id, "status": {"$in": ["paid", "pending"]}}},
        {"$group": {"_id": None, "total_revenue": {"$sum": "$total_amount"}}}
    ]
    revenue_result = await db.invoices.aggregate(pipeline).to_list(1)
    total_revenue = revenue_result[0]["total_revenue"] if revenue_result else 0
    
    return {
        "total_products": total_products,
        "total_services": total_services,
        "total_customers": total_customers,
        "total_invoices": total_invoices,
        "total_revenue": total_revenue
    }

@api_router.post("/chat")
async def chat_with_ai(chat_request: ChatRequest, current_user: User = Depends(get_current_user)):
    if not current_user.shop_id:
        raise HTTPException(status_code=400, detail="User has no shop")
    
    try:
        # Initialize AI chat
        chat = LlmChat(
            api_key=os.environ.get('EMERGENT_LLM_KEY'),
            session_id=f"shop_{current_user.shop_id}_{current_user.id}",
            system_message=f"""You are Shasti, an AI assistant for BMS Payflow - a Point of Sale billing system.
            You help with shop operations like creating invoices, managing products, and services.
            
            Current shop ID: {current_user.shop_id}
            User role: {current_user.role}
            
            You can help with:
            - Creating invoices and billing
            - Managing products and services
            - Customer management
            - Basic shop analytics
            
            Always ask for confirmation before making changes to data.
            Keep responses concise and professional.
            If you need specific information (like customer phone numbers), ask the user.
            """
        ).with_model("gemini", "gemini-2.0-flash")
        
        # Send message to AI
        user_message = UserMessage(text=chat_request.message)
        response = await chat.send_message(user_message)
        
        # Store chat in database
        chat_record = ChatMessage(
            shop_id=current_user.shop_id,
            user_id=current_user.id,
            message=chat_request.message,
            response=response
        )
        await db.chat_messages.insert_one(chat_record.dict())
        
        return {"response": response}
        
    except Exception as e:
        logging.error(f"AI chat error: {str(e)}")
        return {"response": "I'm sorry, I'm having trouble processing your request right now. Please try again later."}

# Include router in main app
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