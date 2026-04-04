from pydantic_settings import BaseSettings
from pydantic import computed_field

class Settings(BaseSettings):
    # These become optional for local but required if provided by environment
    postgres_user: str = "postgres"
    postgres_password: str = "password"
    postgres_db: str = "finance"
    database_url: str = "postgresql+asyncpg://postgres:password@localhost:5433/finance"
    
    secret_key: str
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    refresh_token_expire_days: int = 7

    @computed_field
    @property
    def async_database_url(self) -> str:
        url = self.database_url
        
        # Add SSL requirement for Render Postgres if not present
        if "onrender.com" in url or "render.com" in url:
            if "sslmode" not in url and "ssl" not in url:
                separator = "&" if "?" in url else "?"
                url += f"{separator}ssl=require"
                
        # SQLAlchemy 1.4+ / 2.0 requires postgresql:// instead of postgres://
        # and we need the async driver prefix
        if url.startswith("postgres://"):
            url = url.replace("postgres://", "postgresql+asyncpg://", 1)
        elif url.startswith("postgresql://") and "asyncpg" not in url:
            url = url.replace("postgresql://", "postgresql+asyncpg://", 1)
        elif not url.startswith("postgresql+asyncpg://") and not url.startswith("postgresql+asyncpg://"):
             # Fallback logic if needed, but the above covers 99% of cases
             pass

        return url

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
