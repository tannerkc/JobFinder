import asyncio
import logging

from fastapi import APIRouter, Query

from backend.database import get_db
from backend.models.response import ApiResponse
from backend.models.search_config import ScanTrigger
from backend.repositories import jobs as jobs_repo
from backend.repositories import scan_history as scan_repo
from backend.repositories import search_configs as configs_repo
from backend.services.matching_service import compute_matches_for_jobs
from backend.services.scraper import run_scrape
from backend.utils.exceptions import NotFoundError

logger = logging.getLogger(__name__)
router = APIRouter()


async def _run_scan(config_id: int, trigger_type: str = "manual") -> dict:
    """Execute a scan for a given config. Runs scraping in a thread pool."""
    async with get_db() as db:
        config = await configs_repo.get_by_id(db, config_id)
        if not config:
            raise NotFoundError("SearchConfig", config_id)

        scan_id = await scan_repo.create(db, config_id, trigger_type)

    try:
        # Run CPU-bound scraping in thread pool
        jobs = await asyncio.to_thread(run_scrape, config)

        # Stamp each job with the config's profile_id
        profile_id = config.get("profile_id")
        for job in jobs:
            job["profile_id"] = profile_id

        async with get_db() as db:
            total_found, new_count = await jobs_repo.insert_jobs_batch(db, jobs)
            await scan_repo.complete(db, scan_id, total_found, new_count)
            await configs_repo.update_last_scan(db, config_id)

        # Auto-compute match scores for scraped jobs that have descriptions
        job_ids = [j["id"] for j in jobs if j.get("description")]
        if job_ids:
            try:
                matched = await compute_matches_for_jobs(job_ids, profile_id=config.get("profile_id"))
                logger.info(f"Auto-computed {matched} match scores after scan")
            except Exception as e:
                logger.warning(f"Auto-match computation failed (non-fatal): {e}")

        return {"scan_id": scan_id, "jobs_found": total_found, "jobs_new": new_count}
    except Exception as e:
        logger.error(f"Scan failed for config {config_id}: {e}")
        async with get_db() as db:
            await scan_repo.complete(db, scan_id, 0, 0, error=str(e))
        return {"scan_id": scan_id, "jobs_found": 0, "jobs_new": 0, "error": str(e)}


@router.post("/scans/trigger")
async def trigger_scan(body: ScanTrigger):
    result = await _run_scan(body.search_config_id, "manual")
    return ApiResponse.ok(data=result)


@router.post("/scans/trigger-all")
async def trigger_all_scans(profile_id: int | None = Query(None)):
    async with get_db() as db:
        configs = await configs_repo.get_all(db, profile_id=profile_id)
    active = [c for c in configs if c.get("is_active")]
    results = []
    for config in active:
        result = await _run_scan(config["id"], "manual")
        results.append(result)
    return ApiResponse.ok(data=results)


@router.get("/scans/status")
async def scan_status():
    async with get_db() as db:
        running = await scan_repo.get_running(db)
    return ApiResponse.ok(data=running)


@router.get("/scans/history")
async def scan_history():
    async with get_db() as db:
        history = await scan_repo.get_recent(db)
    return ApiResponse.ok(data=history)


@router.put("/scans/schedule/{config_id}")
async def set_schedule(config_id: int, interval_hours: float):
    async with get_db() as db:
        config = await configs_repo.update(
            db, config_id, {"schedule_interval_hours": interval_hours}
        )
        if not config:
            raise NotFoundError("SearchConfig", config_id)
    return ApiResponse.ok(data=config)


@router.delete("/scans/schedule/{config_id}")
async def remove_schedule(config_id: int):
    async with get_db() as db:
        config = await configs_repo.update(
            db, config_id, {"schedule_interval_hours": 0}
        )
        if not config:
            raise NotFoundError("SearchConfig", config_id)
    return ApiResponse.ok(data=config)
