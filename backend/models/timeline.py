from pydantic import BaseModel


VALID_STAGES = [
    "applied", "phone_screen", "technical_interview",
    "onsite", "offer", "rejected", "accepted", "withdrawn",
]


class StageTransitionCreate(BaseModel):
    stage: str
    contact_name: str | None = None
    contact_email: str | None = None
    contact_title: str | None = None
    notes: str | None = None


class StageTransitionUpdate(BaseModel):
    contact_name: str | None = None
    contact_email: str | None = None
    contact_title: str | None = None
    notes: str | None = None


class StageTransitionRead(BaseModel):
    id: int
    job_id: str
    stage: str
    entered_at: str
    exited_at: str | None = None
    contact_name: str | None = None
    contact_email: str | None = None
    contact_title: str | None = None
    notes: str | None = None
    created_at: str


class TimelineSummary(BaseModel):
    job_id: str
    current_stage: str | None = None
    stages: list[StageTransitionRead] = []
    days_in_pipeline: int | None = None


class PipelineStageSummary(BaseModel):
    stage: str
    count: int
    job_ids: list[str] = []
