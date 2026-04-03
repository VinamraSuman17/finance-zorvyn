import asyncio
import random
from datetime import date, timedelta
from decimal import Decimal
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database import AsyncSessionLocal
from app.models.user import User, UserRole
from app.models.financial_record import FinancialRecord, RecordType
from app.core.security import hash_password

INCOME_CATEGORIES = ["Salary", "Freelance", "Investment", "Bonus"]
EXPENSE_CATEGORIES = ["Rent", "Utilities", "Groceries", "Transport", "Healthcare", "Entertainment", "Subscriptions"]

async def seed_data():
    async with AsyncSessionLocal() as db:
        # 1. Create Users (Idempotent)
        users_to_create = [
            {"email": "admin@finance.com", "full_name": "Admin User", "role": UserRole.admin, "password": "admin123"},
            {"email": "analyst@finance.com", "full_name": "Analyst User", "role": UserRole.analyst, "password": "analyst123"},
            {"email": "viewer@finance.com", "full_name": "Viewer User", "role": UserRole.viewer, "password": "viewer123"},
        ]
        
        created_users = {}
        for u_data in users_to_create:
            result = await db.execute(select(User).where(User.email == u_data["email"]))
            user = result.scalar_one_or_none()
            if not user:
                print(f"Creating user: {u_data['email']}")
                user = User(
                    email=u_data["email"],
                    full_name=u_data["full_name"],
                    hashed_password=hash_password(u_data["password"]),
                    role=u_data["role"]
                )
                db.add(user)
                await db.flush()
            else:
                print(f"User already exists: {u_data['email']}")
            created_users[u_data["email"]] = user

        await db.commit()
        admin_user = created_users["admin@finance.com"]

        # 2. Create Financial Records (Idempotent - check if any exist)
        result = await db.execute(select(FinancialRecord).limit(1))
        if result.scalar_one_or_none():
            print("Records already exist, skipping record seeding.")
        else:
            print("Seeding 30 sample records...")
            today = date.today()
            for i in range(30):
                is_income = random.choice([True, False])
                rec_type = RecordType.income if is_income else RecordType.expense
                category = random.choice(INCOME_CATEGORIES if is_income else EXPENSE_CATEGORIES)
                amount = Decimal(random.uniform(50, 5000)).quantize(Decimal("0.00"))
                days_ago = random.randint(0, 180)
                
                record = FinancialRecord(
                    amount=amount,
                    type=rec_type,
                    category=category,
                    date=today - timedelta(days=days_ago),
                    notes=f"Sample {rec_type.value} for {category}",
                    created_by=admin_user.id
                )
                db.add(record)
            
            await db.commit()
            print("Seed completed successfully.")

if __name__ == "__main__":
    try:
        asyncio.run(seed_data())
    except Exception as e:
        import traceback
        traceback.print_exc()
