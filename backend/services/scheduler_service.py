import asyncio
import logging

from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.interval import IntervalTrigger

from backend.database import get_db
from backend.repositories import search_configs as configs_repo

logger = logging.getLogger(__name__)

_scheduler: AsyncIOScheduler | None = None


async def _run_scheduled_scan(config_id: int):
    """Run a scheduled scan. Imported here to avoid circular imports."""
    from backend.routers.scans import _run_scan
    try:
        result = await _run_scan(config_id, "scheduled")
        logger.info(f"Scheduled scan for config {config_id}: {result}")
    except Exception as e:
        logger.error(f"Scheduled scan failed for config {config_id}: {e}")


async def start_scheduler():
    """Initialize and start the APScheduler."""
    global _scheduler
    _scheduler = AsyncIOScheduler()
    _scheduler.start()

    # Load existing schedules from database
    async with get_db() as db:
        configs = await configs_repo.get_all(db)

    for config in configs:
        interval = config.get("schedule_interval_hours", 0)
        if interval > 0 and config.get("is_active"):
            add_schedule(config["id"], interval)

    logger.info("Scheduler started")


def stop_scheduler():
    """Shut down the scheduler."""
    global _scheduler
    if _scheduler:
        _scheduler.shutdown(wait=False)
        _scheduler = None
    logger.info("Scheduler stopped")


def add_schedule(config_id: int, interval_hours: float):
    """Add or update a scheduled scan job."""
    global _scheduler
    if not _scheduler:
        return

    job_id = f"scan_{config_id}"

    # Remove existing job if any
    try:
        _scheduler.remove_job(job_id)
    except Exception:
        pass

    if interval_hours > 0:
        _scheduler.add_job(
            _run_scheduled_scan,
            trigger=IntervalTrigger(hours=interval_hours),
            args=[config_id],
            id=job_id,
            replace_existing=True,
        )
        logger.info(f"Scheduled scan for config {config_id} every {interval_hours}h")


def remove_schedule(config_id: int):
    """Remove a scheduled scan job."""
    global _scheduler
    if not _scheduler:
        return
    try:
        _scheduler.remove_job(f"scan_{config_id}")
        logger.info(f"Removed schedule for config {config_id}")
    except Exception:
        pass
