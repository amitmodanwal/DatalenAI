import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import engine, Base, SessionLocal
from app.core.security import get_password_hash
from app.models import User
from app.routers import (
    auth, upload, analysis, cleaning,
    statistics, ai, reports, subscriptions, admin, telemetry
)
from app.services.telemetry_service import TelemetryService

# Initialize database schema
Base.metadata.create_all(bind=engine)

# Seed default demo accounts if not already present
def seed_demo_accounts():
    db = SessionLocal()
    try:
        # 1. Admin account
        if not db.query(User).filter(User.email == "admin@datalens.ai").first():
            admin_user = User(
                email="admin@datalens.ai",
                hashed_password=get_password_hash("AdminPass123!"),
                full_name="Amit Modanwal (Founder)",
                organization="DataLens AI",
                role="admin",
                plan="pro",
                is_admin=True
            )
            db.add(admin_user)

        # 2. Student demo account
        if not db.query(User).filter(User.email == "student@datalens.ai").first():
            student_user = User(
                email="student@datalens.ai",
                hashed_password=get_password_hash("StudentPass123!"),
                full_name="Research Scholar (Demo)",
                organization="Delhi Technological University",
                role="student",
                plan="student",
                is_admin=False
            )
            db.add(student_user)

        db.commit()
    except Exception as e:
        db.rollback()
        print(f"Demo account seeding notice: {e}")
    finally:
        db.close()

def seed_telemetry():
    db = SessionLocal()
    try:
        TelemetryService.seed_historical_telemetry_if_needed(db)
    except Exception as e:
        print(f"Telemetry seed notice: {e}")
    finally:
        db.close()

seed_demo_accounts()
seed_telemetry()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="DataLens AI — Privacy-First AI-Powered Data Analysis Platform. 'Intelligence when you need it. Not a byte left behind.'",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json"
)

# CORS Middleware - permit all localhost and local network development ports
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_origin_regex=r"^(http://(localhost|127\.0\.0\.1)(:\d+)?|https://.*\.vercel\.app)$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth.router, prefix=settings.API_PREFIX)
app.include_router(upload.router, prefix=settings.API_PREFIX)
app.include_router(analysis.router, prefix=settings.API_PREFIX)
app.include_router(cleaning.router, prefix=settings.API_PREFIX)
app.include_router(statistics.router, prefix=settings.API_PREFIX)
app.include_router(ai.router, prefix=settings.API_PREFIX)
app.include_router(reports.router, prefix=settings.API_PREFIX)
app.include_router(subscriptions.router, prefix=settings.API_PREFIX)
app.include_router(admin.router, prefix=settings.API_PREFIX)
app.include_router(telemetry.router, prefix=settings.API_PREFIX)

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "DataLens AI Backend",
        "version": settings.VERSION,
        "tagline": "Intelligence when you need it. Not a byte left behind."
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
