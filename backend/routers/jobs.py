from fastapi import APIRouter, Query

from backend.database import get_db
from backend.models.job import (
    JobBatchStatusUpdate, JobBookmarkUpdate, JobNoteCreate, JobStatusUpdate,
)
from backend.models.response import ApiResponse, PaginationMeta
from backend.repositories import jobs as jobs_repo
from backend.repositories import timeline as timeline_repo
from backend.repositories import contacts as contacts_repo
from backend.utils.exceptions import NotFoundError

router = APIRouter()


@router.get("/jobs")
async def list_jobs(
    page: int = 1,
    per_page: int = 25,
    status: str | None = None,
    state: str | None = None,
    city: str | None = None,
    source: str | None = None,
    is_remote: bool | None = None,
    search: str | None = None,
    bookmarked: bool | None = None,
    min_match_score: float | None = None,
    sort_by: str = "date_scraped",
    sort_order: str = "desc",
    search_config_id: int | None = None,
    profile_id: int | None = Query(None),
):
    async with get_db() as db:
        rows, total = await jobs_repo.get_jobs(
            db, page=page, per_page=per_page, status=status, state=state,
            city=city, source=source, is_remote=is_remote, search=search,
            bookmarked=bookmarked, min_match_score=min_match_score,
            sort_by=sort_by, sort_order=sort_order,
            search_config_id=search_config_id,
            profile_id=profile_id,
        )
    total_pages = (total + per_page - 1) // per_page if total > 0 else 1
    return ApiResponse.ok(
        data=rows,
        meta=PaginationMeta(page=page, per_page=per_page, total=total, total_pages=total_pages),
    )


@router.delete("/jobs/orphaned")
async def delete_orphaned_jobs():
    async with get_db() as db:
        count = await jobs_repo.delete_orphaned(db)
    return ApiResponse.ok(data={"deleted": count})


@router.get("/jobs/{job_id}")
async def get_job(job_id: str):
    async with get_db() as db:
        job = await jobs_repo.get_by_id(db, job_id)
        if not job:
            raise NotFoundError("Job", job_id)
        notes = await jobs_repo.get_notes(db, job_id)
        job["notes"] = notes
        job["timeline"] = await timeline_repo.get_timeline(db, job_id)
        job_contacts = await contacts_repo.get_contacts_for_job(db, job_id)
        job["contacts"] = job_contacts
        job["contact_count"] = len(job_contacts)
    return ApiResponse.ok(data=job)


@router.patch("/jobs/{job_id}/status")
async def update_job_status(job_id: str, body: JobStatusUpdate):
    async with get_db() as db:
        ok = await jobs_repo.update_status(db, job_id, body.status)
        if not ok:
            raise NotFoundError("Job", job_id)
    return ApiResponse.ok(data={"id": job_id, "status": body.status})


@router.patch("/jobs/{job_id}/bookmark")
async def toggle_bookmark(job_id: str, body: JobBookmarkUpdate):
    async with get_db() as db:
        ok = await jobs_repo.toggle_bookmark(db, job_id, body.is_bookmarked)
        if not ok:
            raise NotFoundError("Job", job_id)
    return ApiResponse.ok(data={"id": job_id, "is_bookmarked": body.is_bookmarked})


@router.patch("/jobs/batch-status")
async def batch_status(body: JobBatchStatusUpdate):
    async with get_db() as db:
        count = await jobs_repo.batch_update_status(db, body.job_ids, body.status)
    return ApiResponse.ok(data={"updated": count})


@router.post("/jobs/{job_id}/notes")
async def add_note(job_id: str, body: JobNoteCreate):
    async with get_db() as db:
        note = await jobs_repo.add_note(db, job_id, body.content)
    return ApiResponse.ok(data=note)


@router.put("/jobs/{job_id}/notes/{note_id}")
async def update_note(job_id: str, note_id: int, body: JobNoteCreate):
    async with get_db() as db:
        note = await jobs_repo.update_note(db, note_id, body.content)
        if not note:
            raise NotFoundError("Note", note_id)
    return ApiResponse.ok(data=note)


@router.delete("/jobs/{job_id}/notes/{note_id}")
async def delete_note(job_id: str, note_id: int):
    async with get_db() as db:
        ok = await jobs_repo.delete_note(db, note_id)
        if not ok:
            raise NotFoundError("Note", note_id)
    return ApiResponse.ok(data={"deleted": True})
