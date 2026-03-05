import json
import logging
import re
from pathlib import Path

from backend.database import get_db
from backend.repositories import job_skills as job_skills_repo
from backend.repositories import resumes as resumes_repo

logger = logging.getLogger(__name__)

SKILLS_PATH = Path(__file__).parent.parent / "data" / "skills_taxonomy.json"
_taxonomy_cache: dict[str, list[str]] | None = None


def _load_taxonomy() -> dict[str, list[str]]:
    """Load the full skills taxonomy with categories."""
    global _taxonomy_cache
    if _taxonomy_cache is None:
        with open(SKILLS_PATH) as f:
            _taxonomy_cache = json.load(f)
    return _taxonomy_cache


def extract_skills_from_text(text: str) -> list[dict]:
    """Extract skills with categories from text using the taxonomy.

    Excludes soft_skills category to reduce noise in gap analysis.
    Returns list of {"skill": "React", "category": "frameworks"}.
    """
    taxonomy = _load_taxonomy()
    text_lower = text.lower()
    found = []

    for category, skills in taxonomy.items():
        if category == "soft_skills":
            continue
        for skill in skills:
            if len(skill) <= 3:
                pattern = r'\b' + re.escape(skill) + r'\b'
                if re.search(pattern, text, re.IGNORECASE):
                    found.append({"skill": skill, "category": category})
            else:
                if skill.lower() in text_lower:
                    found.append({"skill": skill, "category": category})

    # Deduplicate by lowercase skill name
    seen = set()
    unique = []
    for s in found:
        key = s["skill"].lower()
        if key not in seen:
            seen.add(key)
            unique.append(s)

    return unique


async def extract_and_cache_skills(search_config_id: int | None = None) -> int:
    """Extract skills from all un-processed job descriptions and cache them."""
    async with get_db() as db:
        jobs = await job_skills_repo.get_jobs_needing_extraction(db, search_config_id)

    total_extracted = 0
    for job in jobs:
        desc = job.get("description", "")
        if not desc:
            continue

        skills = extract_skills_from_text(desc)
        if skills:
            async with get_db() as db:
                count = await job_skills_repo.batch_insert_skills(db, job["id"], skills)
                total_extracted += count

    logger.info(f"Extracted skills from {len(jobs)} jobs, {total_extracted} total skill entries")
    return total_extracted


def extract_skills_with_categories(text: str) -> list[dict]:
    """Public wrapper for resume skill extraction with categories."""
    return extract_skills_from_text(text)


async def compute_skills_gap(search_config_id: int | None = None) -> dict:
    """Compute the skills gap between the active resume and job demand.

    Returns a report comparing resume skills against market demand.
    Skills appearing in fewer than 2 jobs are filtered out as noise.
    """
    async with get_db() as db:
        resume = await resumes_repo.get_active(db)
        if not resume:
            return {
                "total_jobs": 0,
                "skills_you_have": [],
                "skills_you_lack": [],
                "coverage_percentage": 0.0,
            }

        resume_skills_raw = json.loads(resume["parsed_skills"]) if resume.get("parsed_skills") else []
        resume_skills = set(s.lower() for s in resume_skills_raw)

        demand_rows, total_with_skills = await job_skills_repo.get_skill_demand(
            db, search_config_id, limit=100,
        )
        total_jobs = await job_skills_repo.get_total_jobs_count(db, search_config_id)

    if total_jobs == 0:
        return {
            "total_jobs": 0,
            "skills_you_have": [],
            "skills_you_lack": [],
            "coverage_percentage": 0.0,
        }

    # Minimum demand threshold: skill must appear in at least 2 jobs
    min_demand = 2

    skills_have = []
    skills_lack = []

    for row in demand_rows:
        if row["job_count"] < min_demand:
            continue

        pct = round((row["job_count"] / total_jobs) * 100, 1)
        entry = {
            "skill": row["skill"],
            "category": row.get("category"),
            "job_count": row["job_count"],
            "percentage": pct,
        }

        if row["skill"].lower() in resume_skills:
            entry["have"] = True
            skills_have.append(entry)
        else:
            entry["have"] = False
            skills_lack.append(entry)

    # Coverage: % of demanded skills that the resume covers
    total_demanded = len(skills_have) + len(skills_lack)
    coverage = round((len(skills_have) / total_demanded) * 100, 1) if total_demanded > 0 else 0.0

    return {
        "total_jobs": total_jobs,
        "skills_you_have": sorted(skills_have, key=lambda x: x["job_count"], reverse=True),
        "skills_you_lack": sorted(skills_lack, key=lambda x: x["job_count"], reverse=True),
        "coverage_percentage": coverage,
    }
