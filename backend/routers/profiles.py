from fastapi import APIRouter, Query

from backend.database import get_db
from backend.models.profile import ProfileCreate, ProfileUpdate
from backend.models.response import ApiResponse
from backend.repositories import profiles as profiles_repo
from backend.utils.exceptions import NotFoundError, ValidationError

router = APIRouter()


@router.get("/profiles")
async def list_profiles():
    async with get_db() as db:
        profiles = await profiles_repo.get_all(db)
    return ApiResponse.ok(data=profiles)


@router.post("/profiles")
async def create_profile(body: ProfileCreate):
    async with get_db() as db:
        profile = await profiles_repo.create(db, body.name, body.color)
    return ApiResponse.ok(data=profile)


@router.patch("/profiles/{profile_id}")
async def update_profile(profile_id: int, body: ProfileUpdate):
    async with get_db() as db:
        profile = await profiles_repo.update(db, profile_id, body.name, body.color)
        if not profile:
            raise NotFoundError("Profile", profile_id)
    return ApiResponse.ok(data=profile)


@router.delete("/profiles/{profile_id}")
async def delete_profile(profile_id: int, reassign_to: int | None = Query(None)):
    async with get_db() as db:
        total = await profiles_repo.count(db)
        if total <= 1:
            raise ValidationError("Cannot delete the last profile")
        ok = await profiles_repo.delete(db, profile_id, reassign_to_id=reassign_to)
        if not ok:
            raise NotFoundError("Profile", profile_id)
    return ApiResponse.ok(data={"deleted": True})
