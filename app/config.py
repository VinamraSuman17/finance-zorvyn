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
        if url.startswith("postgres://"):
            url = url.replace("postgres://", "postgresql+asyncpg://", 1)
        elif url.startswith("postgresql://"):
            url = url.replace("postgresql://", "postgresql+asyncpg://", 1)
        
        # Add SSL requirement for Render Postgres
        if "onrender.com" in url or "render.com" in url:
            if "?" in url:
                if "ssl" not in url:
                    url += "&ssl=require"
            else:
                url += "?ssl=require"
                
        return url

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
