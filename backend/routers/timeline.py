from fastapi import APIRouter

from backend.database import get_db
from backend.models.response import ApiResponse
from backend.models.timeline import (
    StageTransitionCreate, StageTransitionUpdate, VALID_STAGES,
)
from backend.repositories import timeline as timeline_repo
from backend.utils.exceptions import NotFoundError, ValidationError

router = APIRouter()


@router.post("/jobs/{job_id}/timeline")
async def add_stage(job_id: str, body: StageTransitionCreate):
    if body.stage not in VALID_STAGES:
        raise ValidationError(f"Invalid stage '{body.stage}'. Must be one of: {', '.join(VALID_STAGES)}")

    async with get_db() as db:
        # Verify job exists
        cursor = await db.execute("SELECT id FROM jobs WHERE id = ?", [job_id])
        if not await cursor.fetchone():
            raise NotFoundError("Job", job_id)

        stage = await timeline_repo.add_stage(
            db, job_id, body.stage,
            contact_name=body.contact_name,
            contact_email=body.contact_email,
            contact_title=body.contact_title,
            notes=body.notes,
        )
    return ApiResponse.ok(data=stage)


@router.get("/jobs/{job_id}/timeline")
async def get_timeline(job_id: str):
    async with get_db() as db:
        stages = await timeline_repo.get_timeline(db, job_id)
    return ApiResponse.ok(data=stages)


@router.patch("/jobs/{job_id}/timeline/{stage_id}")
async def update_stage(job_id: str, stage_id: int, body: StageTransitionUpdate):
    async with get_db() as db:
        stage = await timeline_repo.update_stage(
            db, stage_id,
            contact_name=body.contact_name,
            contact_email=body.contact_email,
            contact_title=body.contact_title,
            notes=body.notes,
        )
        if not stage:
            raise NotFoundError("Stage", stage_id)
    return ApiResponse.ok(data=stage)


@router.delete("/jobs/{job_id}/timeline/{stage_id}")
async def delete_stage(job_id: str, stage_id: int):
    async with get_db() as db:
        ok = await timeline_repo.delete_stage(db, stage_id)
        if not ok:
            raise NotFoundError("Stage", stage_id)
    return ApiResponse.ok(data={"deleted": True})


@router.get("/pipeline/summary")
async def pipeline_summary():
    async with get_db() as db:
        summary = await timeline_repo.get_pipeline_summary(db)
    return ApiResponse.ok(data=summary)
