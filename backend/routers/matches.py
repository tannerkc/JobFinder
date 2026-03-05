import logging

from fastapi import APIRouter, Query

from backend.database import get_db
from backend.models.match import ComputeMatchRequest
from backend.models.response import ApiResponse
from backend.repositories import matches as matches_repo
from backend.repositories import resumes as resumes_repo
from backend.services.matching_service import compute_matches_for_jobs
from backend.utils.exceptions import ValidationError

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/matches/compute")
async def compute_matches(body: ComputeMatchRequest | None = None, profile_id: int | None = Query(None)):
    async with get_db() as db:
        resume = await resumes_repo.get_active(db, profile_id=profile_id)
        if not resume:
            raise ValidationError("No active resume. Upload a resume first.")

    job_ids = body.job_ids if body else None
    computed = await compute_matches_for_jobs(job_ids, profile_id=profile_id)
    return ApiResponse.ok(data={"computed": computed})


@router.get("/matches")
async def list_matches():
    async with get_db() as db:
        resume = await resumes_repo.get_active(db)
        resume_id = resume["id"] if resume else None
        matches = await matches_repo.get_all_matches(db, resume_id=resume_id)
    return ApiResponse.ok(data=matches)


@router.get("/matches/{job_id}")
async def get_match(job_id: str):
    async with get_db() as db:
        match = await matches_repo.get_match(db, job_id)
    return ApiResponse.ok(data=match)
