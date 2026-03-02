from pydantic_settings import BaseSettings
from pathlib import Path


class Settings(BaseSettings):
    database_path: str = "/app/data/jobfinder.db"
    resume_dir: str = "/app/data/resumes"
    groq_api_key: str = ""
    groq_base_url: str = "https://api.groq.com/openai/v1"
    groq_model: str = "llama-3.3-70b-versatile"
    embedding_model: str = "all-MiniLM-L6-v2"
    app_host: str = "0.0.0.0"
    app_port: int = 8080

    @property
    def resume_path(self) -> Path:
        path = Path(self.resume_dir)
        path.mkdir(parents=True, exist_ok=True)
        return path

    model_config = {"env_prefix": "", "case_sensitive": False}


settings = Settings()
