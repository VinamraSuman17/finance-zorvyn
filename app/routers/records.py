from datetime import date
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.services.record_service import RecordService
from app.schemas.record import RecordCreateRequest, RecordUpdateRequest, RecordResponse, PaginatedRecords
from app.core.dependencies import get_current_user, require_role
from app.models.user import User, UserRole
from app.models.financial_record import RecordType

router = APIRouter(prefix="/records", tags=["Financial Records"])

@router.get("/", response_model=PaginatedRecords)
async def list_records(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    type: RecordType | None = Query(None),
    category: str | None = Query(None),
    date_from: date | None = Query(None),
    date_to: date | None = Query(None),
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user),
):
    return await RecordService(db).list_records(page, page_size, type, category, date_from, date_to)

@router.post("/", response_model=RecordResponse, status_code=201)
async def create_record(
    data: RecordCreateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.admin)),
):
    return await RecordService(db).create_record(data, current_user.id)

@router.put("/{record_id}", response_model=RecordResponse)
async def update_record(
    record_id: int,
    data: RecordUpdateRequest,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_role(UserRole.admin)),
):
    return await RecordService(db).update_record(record_id, data)

@router.delete("/{record_id}")
async def delete_record(
    record_id: int,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_role(UserRole.admin)),
):
    return await RecordService(db).delete_record(record_id)
