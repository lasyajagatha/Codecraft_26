import os
import logging

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from supabase import create_client, Client

# Logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Load environment variables
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(BASE_DIR, ".env"), override=True)

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_PUBLISHABLE_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    raise ValueError("Supabase credentials missing. Check backend/.env")

# Supabase connection
supabase: Client = create_client(
    SUPABASE_URL,
    SUPABASE_KEY
)

# FastAPI application
app = FastAPI(
    title="SwasthyaSync API",
    description="Smart Clinic Appointment and Queue Management System",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "https://swasthyasync-frontend.onrender.com"
    ],
    allow_credentials=False,
    allow_methods=["GET"],
    allow_headers=["*"],
)


# HOME
@app.get("/")
def home():
    return {
        "success": True,
        "message": "SwasthyaSync Backend is running!"
    }


# HEALTH CHECK
@app.get("/health")
def health_check():
    return {
        "success": True,
        "status": "healthy"
    }


# GET ACTIVE DOCTORS
@app.get("/doctors")
def get_doctors():

    try:
        response = (
            supabase.table("doctors")
            .select(
                "id, specialty, qualification, consultation_duration, is_active"
            )
            .eq("is_active", True)
            .execute()
        )

        doctors = response.data or []

        return {
            "success": True,
            "total_doctors": len(doctors),
            "doctors": doctors
        }

    except Exception as error:

        logger.exception("Doctor loading failed")

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve doctors from database."
        )


# TEST SUPABASE CONNECTION
@app.get("/test-supabase")
def test_supabase():

    try:
        response = (
            supabase.table("doctors")
            .select("id")
            .limit(1)
            .execute()
        )

        return {
            "success": True,
            "connection": "successful",
            "message": "Supabase database is responding!",
            "records_found": len(response.data or [])
        }

    except Exception as error:

        logger.exception("Supabase connection failed")

        raise HTTPException(
            status_code=500,
            detail="Supabase connection failed."
        )



