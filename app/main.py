from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.routers import auth_router, users_router, records_router, dashboard_router
from app.core.exceptions import register_exception_handlers

app = FastAPI(
    title="Finance Dashboard API",
    description="Role-based finance management system",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(users_router)
app.include_router(records_router)
app.include_router(dashboard_router)

register_exception_handlers(app)

@app.get("/")
async def root():
    return {"message": "Finance Dashboard API is running", "docs": "/docs"}

@app.get("/test-db")
async def test_db(db: AsyncSession = Depends(get_db)):
    try:
        from sqlalchemy import text
        await db.execute(text("SELECT 1"))
        return {"status": "connected", "message": "Database is working!"}
    except Exception as e:
        return {"status": "error", "message": str(e)}

@app.get("/health")
async def health():
    return {"status": "ok"}
