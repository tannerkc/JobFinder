from fastapi import APIRouter

from backend.database import get_db
from backend.models.response import ApiResponse
from backend.models.skills_gap import ExtractRequest
from backend.repositories import job_skills as job_skills_repo
from backend.services.skills_analysis_service import (
    extract_and_cache_skills, compute_skills_gap,
)

router = APIRouter()


@router.get("/skills-gap")
async def get_skills_gap(search_config_id: int | None = None):
    """Get the skills gap report comparing resume against job demand."""
    report = await compute_skills_gap(search_config_id)
    return ApiResponse.ok(data=report)


@router.get("/skills-gap/demand")
async def get_skill_demand(
    search_config_id: int | None = None,
    limit: int = 20,
):
    """Get raw skill demand rankings across all jobs."""
    async with get_db() as db:
        rows, total = await job_skills_repo.get_skill_demand(
            db, search_config_id, limit,
        )
        total_jobs = await job_skills_repo.get_total_jobs_count(db, search_config_id)

    # Add percentage to each row
    for row in rows:
        row["percentage"] = round((row["job_count"] / total_jobs) * 100, 1) if total_jobs > 0 else 0

    return ApiResponse.ok(data={"skills": rows, "total_jobs": total_jobs})


@router.get("/skills-gap/trends")
async def get_skill_trends(
    skills: str = "",
    search_config_id: int | None = None,
):
    """Get demand data for specific skills (comma-separated)."""
    skill_list = [s.strip() for s in skills.split(",") if s.strip()]
    if not skill_list:
        return ApiResponse.ok(data=[])

    async with get_db() as db:
        rows = await job_skills_repo.get_skill_trends(db, skill_list, search_config_id)
        total_jobs = await job_skills_repo.get_total_jobs_count(db, search_config_id)

    for row in rows:
        row["percentage"] = round((row["job_count"] / total_jobs) * 100, 1) if total_jobs > 0 else 0

    return ApiResponse.ok(data=rows)


@router.post("/skills-gap/extract")
async def trigger_extraction(body: ExtractRequest):
    """Trigger skill extraction for all un-processed job descriptions."""
    count = await extract_and_cache_skills(body.search_config_id)
    return ApiResponse.ok(data={"extracted": count})
