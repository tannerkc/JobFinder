from pydantic import BaseModel


class SearchConfigCreate(BaseModel):
    name: str
    search_term: str
    location: str | None = None
    state: str | None = None
    distance_miles: int = 50
    job_type: str | None = None
    is_remote: bool = False
    sites: str = "indeed,linkedin"
    results_wanted: int = 120
    hours_old: int = 500
    profile_id: int | None = None
    experience_level: str | None = None


class SearchConfigRead(BaseModel):
    id: int
    name: str
    search_term: str
    location: str | None = None
    state: str | None = None
    distance_miles: int = 50
    job_type: str | None = None
    is_remote: bool = False
    sites: str = "indeed,linkedin"
    results_wanted: int = 25
    hours_old: int = 72
    is_active: bool = True
    schedule_interval_hours: float = 0
    last_scan_at: str | None = None
    created_at: str
    updated_at: str


class SearchConfigUpdate(BaseModel):
    name: str | None = None
    search_term: str | None = None
    location: str | None = None
    state: str | None = None
    distance_miles: int | None = None
    job_type: str | None = None
    is_remote: bool | None = None
    sites: str | None = None
    results_wanted: int | None = None
    hours_old: int | None = None
    is_active: bool | None = None
    schedule_interval_hours: float | None = None
    experience_level: str | None = None


class ScanTrigger(BaseModel):
    search_config_id: int


class ScanHistoryRead(BaseModel):
    id: int
    search_config_id: int | None
    trigger_type: str
    status: str
    started_at: str
    completed_at: str | None
    jobs_found: int
    jobs_new: int
    error_message: str | None
