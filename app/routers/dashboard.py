from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.services.dashboard_service import DashboardService
from app.schemas.dashboard import DashboardSummary, DashboardAnalytics
from app.core.dependencies import get_current_user, require_role
from app.models.user import User, UserRole

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("/summary", response_model=DashboardSummary)
async def get_summary(
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user),
):
    return await DashboardService(db).get_summary()

@router.get("/analytics", response_model=DashboardAnalytics)
async def get_analytics(
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_role(UserRole.analyst, UserRole.admin)),
):
    return await DashboardService(db).get_analytics()
