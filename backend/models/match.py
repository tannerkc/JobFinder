from pydantic import BaseModel


class MatchResult(BaseModel):
    id: int
    resume_id: int
    job_id: str
    overall_score: float
    embedding_similarity: float
    skill_overlap_score: float
    keyword_score: float
    suggestions: str | None = None
    computed_at: str


class ComputeMatchRequest(BaseModel):
    job_ids: list[str] | None = None


class SuggestionRequest(BaseModel):
    job_id: str


class SuggestionItem(BaseModel):
    category: str
    suggestion: str
    priority: str
