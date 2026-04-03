from datetime import date
from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.record_repo import RecordRepository
from app.models.financial_record import RecordType, FinancialRecord
from app.schemas.record import RecordCreateRequest, RecordUpdateRequest, PaginatedRecords, RecordResponse
import math

class RecordService:
    def __init__(self, db: AsyncSession):
        self.repo = RecordRepository(db)

    async def list_records(
        self, page: int, page_size: int,
        record_type: RecordType | None, category: str | None,
        date_from: date | None, date_to: date | None
    ) -> PaginatedRecords:
        skip = (page - 1) * page_size
        records, total = await self.repo.get_all(skip, page_size, record_type, category, date_from, date_to)
        return PaginatedRecords(
            items=[RecordResponse.model_validate(r) for r in records],
            total=total,
            page=page,
            page_size=page_size,
            total_pages=math.ceil(total / page_size) if total else 0,
        )

    async def create_record(self, data: RecordCreateRequest, user_id: int) -> RecordResponse:
        record = FinancialRecord(**data.model_dump(), created_by=user_id)
        created = await self.repo.create(record)
        return RecordResponse.model_validate(created)

    async def update_record(self, record_id: int, data: RecordUpdateRequest) -> RecordResponse:
        record = await self.repo.get_by_id(record_id)
        if not record:
            raise HTTPException(status_code=404, detail="Record not found")
        updates = {k: v for k, v in data.model_dump().items() if v is not None}
        updated = await self.repo.update(record_id, updates)
        return RecordResponse.model_validate(updated)

    async def delete_record(self, record_id: int) -> dict:
        deleted = await self.repo.soft_delete(record_id)
        if not deleted:
            raise HTTPException(status_code=404, detail="Record not found")
        return {"message": "Record deleted successfully"}
