from fastapi import APIRouter

from backend.database import get_db
from backend.models.response import ApiResponse
from backend.repositories import jobs as jobs_repo

router = APIRouter()


@router.get("/analytics/overview")
async def overview():
    async with get_db() as db:
        stats = await jobs_repo.get_stats(db)
    return ApiResponse.ok(data=stats)


@router.get("/analytics/trends")
async def trends():
    async with get_db() as db:
        cursor = await db.execute(
            """SELECT date(date_scraped) as date, COUNT(*) as count
            FROM jobs
            GROUP BY date(date_scraped)
            ORDER BY date DESC
            LIMIT 30"""
        )
        rows = await cursor.fetchall()
    return ApiResponse.ok(data=[dict(r) for r in rows])


@router.get("/analytics/locations")
async def locations():
    async with get_db() as db:
        cursor = await db.execute(
            """SELECT location_state as state, location_city as city, COUNT(*) as count
            FROM jobs
            WHERE location_state IS NOT NULL
            GROUP BY location_state, location_city
            ORDER BY count DESC
            LIMIT 50"""
        )
        rows = await cursor.fetchall()
    return ApiResponse.ok(data=[dict(r) for r in rows])
