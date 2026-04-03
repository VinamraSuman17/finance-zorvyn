from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.record_repo import RecordRepository
from app.schemas.dashboard import DashboardSummary, DashboardAnalytics, CategoryTotal, MonthlyTrend
from app.schemas.record import RecordResponse
from decimal import Decimal

class DashboardService:
    def __init__(self, db: AsyncSession):
        self.record_repo = RecordRepository(db)

    async def get_summary(self) -> DashboardSummary:
        totals = await self.record_repo.get_totals_by_type()
        income = totals["income"]
        expenses = totals["expenses"]
        recent_records, total_count = await self.record_repo.get_all(limit=5)
        return DashboardSummary(
            total_income=income,
            total_expenses=expenses,
            net_balance=income - expenses,
            record_count=total_count,
            recent_records=[RecordResponse.model_validate(r) for r in recent_records],
        )

    async def get_analytics(self) -> DashboardAnalytics:
        summary = await self.get_summary()
        category_rows = await self.record_repo.get_category_totals()
        monthly_rows = await self.record_repo.get_monthly_trends()

        return DashboardAnalytics(
            summary=summary,
            top_categories=[CategoryTotal(**r) for r in category_rows],
            monthly_trends=[MonthlyTrend(**r) for r in monthly_rows],
        )
