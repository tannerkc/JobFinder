from pydantic import BaseModel


VALID_RELATIONSHIPS = [
    "recruiter", "hiring_manager", "referral", "colleague", "alumni",
]

VALID_INTERACTION_TYPES = [
    "outreach_sent", "replied", "call_scheduled", "call_completed",
    "referral_obtained", "follow_up", "other",
]


class ContactCreate(BaseModel):
    name: str
    title: str | None = None
    company: str
    email: str | None = None
    linkedin_url: str | None = None
    relationship: str = "colleague"
    notes: str | None = None


class ContactUpdate(BaseModel):
    name: str | None = None
    title: str | None = None
    company: str | None = None
    email: str | None = None
    linkedin_url: str | None = None
    relationship: str | None = None
    notes: str | None = None


class ContactRead(BaseModel):
    id: int
    name: str
    title: str | None = None
    company: str
    email: str | None = None
    linkedin_url: str | None = None
    relationship: str = "colleague"
    notes: str | None = None
    created_at: str
    updated_at: str
    interaction_count: int = 0
    last_interaction: str | None = None


class InteractionCreate(BaseModel):
    interaction_type: str
    notes: str | None = None


class InteractionRead(BaseModel):
    id: int
    contact_id: int
    interaction_type: str
    occurred_at: str
    notes: str | None = None
    created_at: str


class LinkContactToJob(BaseModel):
    contact_id: int
