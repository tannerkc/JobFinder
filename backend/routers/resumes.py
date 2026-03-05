import asyncio
from pathlib import Path

from fastapi import APIRouter, UploadFile, File, Query

from backend.config import settings
from backend.database import get_db
from backend.models.response import ApiResponse
from backend.repositories import resumes as resumes_repo
from backend.services.resume_parser import parse_resume
from backend.utils.exceptions import NotFoundError, ValidationError

router = APIRouter()


@router.post("/resumes/upload")
async def upload_resume(file: UploadFile = File(...), profile_id: int | None = Query(None)):
    filename = file.filename or "resume"
    if filename.lower().endswith(".pdf"):
        file_type = "pdf"
    elif filename.lower().endswith(".docx"):
        file_type = "docx"
    else:
        raise ValidationError("Only PDF and DOCX files are supported")

    # Save to disk
    resume_dir = Path(settings.resume_dir)
    resume_dir.mkdir(parents=True, exist_ok=True)
    file_path = resume_dir / filename
    content = await file.read()
    file_path.write_bytes(content)

    try:
        # Parse in thread pool (CPU-bound)
        parsed = await asyncio.to_thread(parse_resume, str(file_path), file_type)
    except ValueError as e:
        file_path.unlink(missing_ok=True)
        raise ValidationError(str(e))

    parsed["filename"] = filename
    parsed["file_type"] = file_type
    parsed["profile_id"] = profile_id

    async with get_db() as db:
        resume = await resumes_repo.create(db, parsed)

    return ApiResponse.ok(data=resume)


@router.get("/resumes")
async def list_resumes(profile_id: int | None = Query(None)):
    async with get_db() as db:
        resumes = await resumes_repo.get_all(db, profile_id=profile_id)
    return ApiResponse.ok(data=resumes)


@router.get("/resumes/active")
async def get_active_resume(profile_id: int | None = Query(None)):
    async with get_db() as db:
        resume = await resumes_repo.get_active(db, profile_id=profile_id)
    return ApiResponse.ok(data=resume)


@router.patch("/resumes/{resume_id}/activate")
async def activate_resume(resume_id: int, profile_id: int | None = Query(None)):
    async with get_db() as db:
        resume = await resumes_repo.activate(db, resume_id, profile_id=profile_id)
        if not resume:
            raise NotFoundError("Resume", resume_id)
    return ApiResponse.ok(data=resume)


@router.patch("/resumes/{resume_id}/move")
async def move_resume(resume_id: int, target_profile_id: int = Query(...)):
    async with get_db() as db:
        resume = await resumes_repo.move_to_profile(db, resume_id, target_profile_id)
        if not resume:
            raise NotFoundError("Resume", resume_id)
    return ApiResponse.ok(data=resume)


@router.delete("/resumes/{resume_id}")
async def delete_resume(resume_id: int):
    async with get_db() as db:
        ok = await resumes_repo.delete(db, resume_id)
        if not ok:
            raise NotFoundError("Resume", resume_id)
    return ApiResponse.ok(data={"deleted": True})
