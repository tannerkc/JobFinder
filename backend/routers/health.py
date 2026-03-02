import httpx
from fastapi import APIRouter

from backend.config import settings
from backend.database import get_db
from backend.models.response import ApiResponse

router = APIRouter()


@router.get("/health")
async def health_check():
    checks = {"database": False, "groq": False}
    counts = {"jobs": 0, "resumes": 0, "search_configs": 0}

    # Check database
    try:
        async with get_db() as db:
            checks["database"] = True
            row = await db.execute("SELECT COUNT(*) FROM jobs")
            counts["jobs"] = (await row.fetchone())[0]
            row = await db.execute("SELECT COUNT(*) FROM resumes")
            counts["resumes"] = (await row.fetchone())[0]
            row = await db.execute("SELECT COUNT(*) FROM search_configs")
            counts["search_configs"] = (await row.fetchone())[0]
    except Exception:
        pass

    # Check Groq
    if settings.groq_api_key:
        try:
            async with httpx.AsyncClient(timeout=5.0) as client:
                resp = await client.get(
                    f"{settings.groq_base_url}/models",
                    headers={"Authorization": f"Bearer {settings.groq_api_key}"},
                )
                checks["groq"] = resp.status_code == 200
        except Exception:
            pass

    return ApiResponse.ok(data={"status": "healthy", "checks": checks, "counts": counts})
