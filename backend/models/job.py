from pydantic import BaseModel


class JobRead(BaseModel):
    id: str
    title: str
    company: str
    company_url: str | None = None
    job_url: str
    location_city: str | None = None
    location_state: str | None = None
    location_country: str = "US"
    is_remote: bool = False
    description: str | None = None
    job_type: str | None = None
    salary_min: float | None = None
    salary_max: float | None = None
    salary_currency: str = "USD"
    date_posted: str | None = None
    date_scraped: str
    source: str
    status: str = "new"
    is_bookmarked: bool = False
    search_config_id: int | None = None
    created_at: str
    match_score: float | None = None


class JobStatusUpdate(BaseModel):
    status: str  # new, seen, applied, saved, hidden


class JobBatchStatusUpdate(BaseModel):
    job_ids: list[str]
    status: str


class JobBookmarkUpdate(BaseModel):
    is_bookmarked: bool


class JobNoteCreate(BaseModel):
    content: str


class JobNoteRead(BaseModel):
    id: int
    job_id: str
    content: str
    created_at: str
    updated_at: str
