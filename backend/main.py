import logging
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from backend.database import init_db
from backend.models.response import ApiResponse
from backend.routers import (
    health, jobs, search_configs, scans,
    resumes, matches, suggestions, analytics, settings, export,
    timeline, profiles, contacts, skills_gap,
)
from backend.services.scheduler_service import start_scheduler, stop_scheduler
from backend.utils.exceptions import AppError

logging.basicConfig(level=logging.INFO)
FRONTEND_DIR = Path(__file__).parent.parent / "frontend" / "dist"


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    await start_scheduler()
    yield
    stop_scheduler()


app = FastAPI(title="JobFinder", lifespan=lifespan)


# Global exception handler for AppError
@app.exception_handler(AppError)
async def app_error_handler(request: Request, exc: AppError):
    return JSONResponse(
        status_code=exc.status_code,
        content=ApiResponse.fail(exc.message).model_dump(),
    )


# API routers
app.include_router(health.router, prefix="/api")
app.include_router(jobs.router, prefix="/api")
app.include_router(search_configs.router, prefix="/api")
app.include_router(scans.router, prefix="/api")
app.include_router(resumes.router, prefix="/api")
app.include_router(matches.router, prefix="/api")
app.include_router(suggestions.router, prefix="/api")
app.include_router(analytics.router, prefix="/api")
app.include_router(settings.router, prefix="/api")
app.include_router(export.router, prefix="/api")
app.include_router(timeline.router, prefix="/api")
app.include_router(profiles.router, prefix="/api")
app.include_router(contacts.router, prefix="/api")
app.include_router(skills_gap.router, prefix="/api")

# Serve React SPA
if FRONTEND_DIR.exists():
    app.mount("/assets", StaticFiles(directory=FRONTEND_DIR / "assets"), name="assets")

    @app.get("/{path:path}")
    async def serve_spa(path: str):
        file_path = FRONTEND_DIR / path
        if file_path.is_file():
            return FileResponse(file_path)
        return FileResponse(FRONTEND_DIR / "index.html")
