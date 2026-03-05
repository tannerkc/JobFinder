from fastapi import APIRouter, Query

from backend.database import get_db
from backend.models.response import ApiResponse
from backend.repositories import jobs as jobs_repo
from backend.repositories import timeline as timeline_repo
from backend.repositories import job_skills as job_skills_repo

router = APIRouter()


@router.get("/analytics/overview")
async def overview(profile_id: int | None = Query(None)):
    async with get_db() as db:
        stats = await jobs_repo.get_stats(db, profile_id=profile_id)
    return ApiResponse.ok(data=stats)


@router.get("/analytics/trends")
async def trends(profile_id: int | None = Query(None)):
    where = "WHERE profile_id = ?" if profile_id is not None else ""
    params = [profile_id] if profile_id is not None else []
    async with get_db() as db:
        cursor = await db.execute(
            f"""SELECT date(date_scraped) as date, COUNT(*) as count
            FROM jobs
            {where}
            GROUP BY date(date_scraped)
            ORDER BY date DESC
            LIMIT 30""",
            params,
        )
        rows = await cursor.fetchall()
    return ApiResponse.ok(data=[dict(r) for r in rows])


@router.get("/analytics/locations")
async def locations(profile_id: int | None = Query(None)):
    base_where = "profile_id = ? AND" if profile_id is not None else ""
    params = [profile_id] if profile_id is not None else []
    async with get_db() as db:
        cursor = await db.execute(
            f"""SELECT location_state as state, location_city as city, COUNT(*) as count
            FROM jobs
            WHERE {base_where} location_state IS NOT NULL
            GROUP BY location_state, location_city
            ORDER BY count DESC
            LIMIT 50""",
            params,
        )
        rows = await cursor.fetchall()
    return ApiResponse.ok(data=[dict(r) for r in rows])


@router.get("/analytics/pipeline")
async def pipeline_analytics():
    """Get pipeline funnel data for analytics."""
    async with get_db() as db:
        summary = await timeline_repo.get_pipeline_summary(db)
    return ApiResponse.ok(data=summary)


@router.get("/analytics/skills-overview")
async def skills_overview(search_config_id: int | None = None, limit: int = 10):
    """Get top skills demand for analytics."""
    async with get_db() as db:
        rows, total = await job_skills_repo.get_skill_demand(db, search_config_id, limit)
        total_jobs = await job_skills_repo.get_total_jobs_count(db, search_config_id)
    for row in rows:
        row["percentage"] = round((row["job_count"] / total_jobs) * 100, 1) if total_jobs > 0 else 0
    return ApiResponse.ok(data={"skills": rows, "total_jobs": total_jobs})
