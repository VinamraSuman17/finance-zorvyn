from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.user_repo import UserRepository
from app.models.user import User, UserRole
from app.schemas.user import UserResponse, UserUpdateRequest, UserCreate
from app.core.security import hash_password

class UserService:
    def __init__(self, db: AsyncSession):
        self.repo = UserRepository(db)

    async def create_user(self, data: UserCreate) -> UserResponse:
        existing = await self.repo.get_by_email(data.email)
        if existing:
            raise HTTPException(status_code=400, detail="Email already registered")
        
        user = User(
            email=data.email,
            full_name=data.full_name,
            hashed_password=hash_password(data.password),
            role=data.role or UserRole.viewer,
            is_active=True
        )
        created = await self.repo.create(user)
        return UserResponse.model_validate(created)

    async def list_users(self) -> list[UserResponse]:
        users = await self.repo.get_all()
        return [UserResponse.model_validate(u) for u in users]

    async def update_user(self, user_id: int, data: UserUpdateRequest, current_user_id: int = None) -> UserResponse:
        user = await self.repo.get_by_id(user_id)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Safety Check: Admins cannot demote themselves to Analyst/Viewer
        if user_id == current_user_id and data.role is not None and data.role != user.role:
            raise HTTPException(status_code=400, detail="Admins cannot change their own role")

        updates = {k: v for k, v in data.model_dump().items() if v is not None}
        updated = await self.repo.update(user_id, updates)
        return UserResponse.model_validate(updated)

    async def delete_user(self, user_id: int, current_user_id: int) -> dict:
        if user_id == current_user_id:
            raise HTTPException(status_code=400, detail="Admins cannot delete their own account")
        
        deleted = await self.repo.delete(user_id)
        if not deleted:
            raise HTTPException(status_code=404, detail="User not found")
        return {"message": "User deleted successfully"}
