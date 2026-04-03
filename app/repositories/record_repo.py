from __future__ import annotations
from datetime import date
from decimal import Decimal
from typing import Optional, List, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, update, and_
from app.models.financial_record import FinancialRecord, RecordType

class RecordRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    def _base_query(self):
        return select(FinancialRecord).where(FinancialRecord.is_deleted == False)

    async def get_all(
        self,
        skip: int = 0,
        limit: int = 20,
        record_type: Optional[RecordType] = None,
        category: Optional[str] = None,
        date_from: Optional[date] = None,
        date_to: Optional[date] = None,
    ) -> Tuple[List[FinancialRecord], int]:
        q = self._base_query()
        if record_type:
            q = q.where(FinancialRecord.type == record_type)
        if category:
            q = q.where(FinancialRecord.category.ilike(f"%{category}%"))
        if date_from:
            q = q.where(FinancialRecord.date >= date_from)
        if date_to:
            q = q.where(FinancialRecord.date <= date_to)

        count_result = await self.db.execute(select(func.count()).select_from(q.subquery()))
        total = count_result.scalar_one()

        q = q.order_by(FinancialRecord.date.desc()).offset(skip).limit(limit)
        result = await self.db.execute(q)
        return list(result.scalars().all()), total

    async def get_by_id(self, record_id: int) -> Optional[FinancialRecord]:
        result = await self.db.execute(
            self._base_query().where(FinancialRecord.id == record_id)
        )
        return result.scalar_one_or_none()

    async def create(self, record: FinancialRecord) -> FinancialRecord:
        self.db.add(record)
        await self.db.commit()
        await self.db.refresh(record)
        return record

    async def update(self, record_id: int, updates: dict) -> Optional[FinancialRecord]:
        await self.db.execute(
            update(FinancialRecord).where(FinancialRecord.id == record_id).values(**updates)
        )
        await self.db.commit()
        return await self.get_by_id(record_id)

    async def soft_delete(self, record_id: int) -> bool:
        record = await self.get_by_id(record_id)
        if not record:
            return False
        await self.db.execute(
            update(FinancialRecord).where(FinancialRecord.id == record_id).values(is_deleted=True)
        )
        await self.db.commit()
        return True

    async def get_totals_by_type(self) -> dict:
        result = await self.db.execute(
            select(FinancialRecord.type, func.sum(FinancialRecord.amount))
            .where(FinancialRecord.is_deleted == False)
            .group_by(FinancialRecord.type)
        )
        rows = result.all()
        totals = {r[0]: r[1] or Decimal("0") for r in rows}
        return {
            "income": totals.get(RecordType.income, Decimal("0")),
            "expenses": totals.get(RecordType.expense, Decimal("0")),
        }

    async def get_category_totals(self) -> List[dict]:
        result = await self.db.execute(
            select(
                FinancialRecord.category,
                FinancialRecord.type,
                func.sum(FinancialRecord.amount).label("total"),
                func.count(FinancialRecord.id).label("count")
            )
            .where(FinancialRecord.is_deleted == False)
            .group_by(FinancialRecord.category, FinancialRecord.type)
            .order_by(func.sum(FinancialRecord.amount).desc())
            .limit(50)
        )
        return [{"category": r[0], "type": r[1], "total": r[2], "count": r[3]} for r in result.all()]

    async def get_monthly_trends(self) -> List[dict]:
        result = await self.db.execute(
            select(
                func.to_char(FinancialRecord.date, "YYYY-MM").label("month"),
                FinancialRecord.type,
                func.sum(FinancialRecord.amount).label("total")
            )
            .where(FinancialRecord.is_deleted == False)
            .group_by("month", FinancialRecord.type)
            .order_by("month")
        )
        rows = result.all()
        months: dict[str, dict] = {}
        for row in rows:
            m = row[0]
            if m not in months:
                months[m] = {"month": m, "income": Decimal("0"), "expenses": Decimal("0")}
            if row[1] == RecordType.income:
                months[m]["income"] = row[2]
            else:
                months[m]["expenses"] = row[2]
        for m in months.values():
            m["net"] = m["income"] - m["expenses"]
        return list(months.values())
