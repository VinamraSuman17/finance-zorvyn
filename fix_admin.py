import asyncio
from sqlalchemy import select, update
from app.database import AsyncSessionLocal
from app.models.user import User, UserRole

async def fix_admin_role():
    async with AsyncSessionLocal() as db:
        email = "admin@finance.com"
        print(f"🔍 Checking user: {email}")
        
        result = await db.execute(select(User).where(User.email == email))
        user = result.scalar_one_or_none()
        
        if user:
            print(f"📉 Current role: {user.role}")
            if user.role != UserRole.admin:
                print(f"🚀 Updating role to {UserRole.admin}...")
                await db.execute(
                    update(User).where(User.id == user.id).values(role=UserRole.admin)
                )
                await db.commit()
                print("✅ Update successful! Role has been reset to admin.")
            else:
                print("ℹ️  User is already an Admin.")
        else:
            print(f"❌ User {email} not found. Please run the seed script first.")

if __name__ == "__main__":
    try:
        asyncio.run(fix_admin_role())
    except Exception as e:
        print(f"Error: {e}")
