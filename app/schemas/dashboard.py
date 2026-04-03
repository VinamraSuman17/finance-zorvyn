from pydantic import BaseModel
from decimal import Decimal
from app.schemas.record import RecordResponse

class DashboardSummary(BaseModel):
    total_income: Decimal
    total_expenses: Decimal
    net_balance: Decimal
    record_count: int
    recent_records: list[RecordResponse]

from app.models.financial_record import RecordType

class CategoryTotal(BaseModel):
    category: str
    type: RecordType
    total: Decimal
    count: int

class MonthlyTrend(BaseModel):
    month: str
    income: Decimal
    expenses: Decimal
    net: Decimal

class DashboardAnalytics(BaseModel):
    summary: DashboardSummary
    top_categories: list[CategoryTotal]
    monthly_trends: list[MonthlyTrend]
    
    model_config = {"from_attributes": True}
