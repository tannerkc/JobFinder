from pydantic import BaseModel


class SkillDemand(BaseModel):
    skill: str
    category: str | None = None
    job_count: int
    percentage: float
    have: bool = False


class SkillsGapReport(BaseModel):
    total_jobs: int
    skills_you_have: list[SkillDemand] = []
    skills_you_lack: list[SkillDemand] = []
    coverage_percentage: float = 0.0


class SkillTrend(BaseModel):
    skill: str
    job_count: int
    percentage: float


class ExtractRequest(BaseModel):
    search_config_id: int | None = None
