from fastapi import APIRouter

from backend.database import get_db
from backend.models.response import ApiResponse
from backend.repositories import settings as settings_repo

router = APIRouter()


@router.get("/settings")
async def get_settings():
    async with get_db() as db:
        all_settings = await settings_repo.get_all(db)
    return ApiResponse.ok(data=all_settings)


@router.put("/settings")
async def update_settings(body: dict):
    async with get_db() as db:
        await settings_repo.set_many(db, body)
        all_settings = await settings_repo.get_all(db)
    return ApiResponse.ok(data=all_settings)
