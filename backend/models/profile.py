from pydantic import BaseModel


class ProfileCreate(BaseModel):
    name: str
    color: str = '#6366f1'


class ProfileUpdate(BaseModel):
    name: str | None = None
    color: str | None = None


class ProfileRead(BaseModel):
    id: int
    name: str
    color: str
    created_at: str
    updated_at: str
