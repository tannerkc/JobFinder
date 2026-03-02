from fastapi import APIRouter

from backend.database import get_db
from backend.models.response import ApiResponse
from backend.models.search_config import SearchConfigCreate, SearchConfigUpdate
from backend.repositories import search_configs as configs_repo
from backend.utils.exceptions import NotFoundError

router = APIRouter()


@router.post("/search-configs")
async def create_config(body: SearchConfigCreate):
    async with get_db() as db:
        config = await configs_repo.create(db, body.model_dump())
    return ApiResponse.ok(data=config)


@router.get("/search-configs")
async def list_configs():
    async with get_db() as db:
        configs = await configs_repo.get_all(db)
    return ApiResponse.ok(data=configs)


@router.put("/search-configs/{config_id}")
async def update_config(config_id: int, body: SearchConfigUpdate):
    async with get_db() as db:
        config = await configs_repo.update(db, config_id, body.model_dump(exclude_unset=True))
        if not config:
            raise NotFoundError("SearchConfig", config_id)
    return ApiResponse.ok(data=config)


@router.delete("/search-configs/{config_id}")
async def delete_config(config_id: int):
    async with get_db() as db:
        ok = await configs_repo.delete(db, config_id)
        if not ok:
            raise NotFoundError("SearchConfig", config_id)
    return ApiResponse.ok(data={"deleted": True})
