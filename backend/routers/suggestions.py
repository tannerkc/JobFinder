import json

from fastapi import APIRouter

from backend.database import get_db
from backend.models.match import SuggestionRequest
from backend.models.response import ApiResponse
from backend.repositories import jobs as jobs_repo
from backend.repositories import matches as matches_repo
from backend.repositories import resumes as resumes_repo
from backend.services.llm_service import generate_suggestions, get_available_models
from backend.utils.exceptions import NotFoundError, ValidationError

router = APIRouter()


@router.post("/suggestions")
async def get_suggestions(body: SuggestionRequest):
    async with get_db() as db:
        resume = await resumes_repo.get_active(db)
        if not resume:
            raise ValidationError("No active resume. Upload a resume first.")

        job = await jobs_repo.get_by_id(db, body.job_id)
        if not job:
            raise NotFoundError("Job", body.job_id)

        # Check cached suggestions
        match = await matches_repo.get_match(db, body.job_id)
        if match and match.get("suggestions"):
            return ApiResponse.ok(data=json.loads(match["suggestions"]))

    suggestions = await generate_suggestions(
        resume["raw_text"],
        job.get("description", ""),
    )

    # Cache suggestions in match_results if match exists (skip error responses)
    has_error = any(s.get("category") == "error" for s in suggestions)
    if match and not has_error:
        async with get_db() as db:
            await db.execute(
                "UPDATE match_results SET suggestions = ? WHERE id = ?",
                [json.dumps(suggestions), match["id"]],
            )
            await db.commit()

    return ApiResponse.ok(data=suggestions)


@router.get("/suggestions/models")
async def list_models():
    models = await get_available_models()
    return ApiResponse.ok(data=models)
