from pydantic import BaseModel


class ResumeRead(BaseModel):
    id: int
    filename: str
    file_type: str
    raw_text: str
    parsed_skills: str | None = None
    parsed_name: str | None = None
    parsed_email: str | None = None
    parsed_phone: str | None = None
    is_active: bool = True
    uploaded_at: str
