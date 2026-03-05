import asyncio
import json
import logging
import re
from collections import Counter

import numpy as np

from backend.database import get_db
from backend.repositories import jobs as jobs_repo
from backend.repositories import matches as matches_repo
from backend.repositories import resumes as resumes_repo
from backend.services.embedding_service import (
    encode_text, cosine_similarity, embedding_to_bytes, bytes_to_embedding,
)

logger = logging.getLogger(__name__)

# Scoring weights
WEIGHT_EMBEDDING = 0.50
WEIGHT_SKILLS = 0.30
WEIGHT_KEYWORDS = 0.20


def compute_match(
    resume_text: str,
    resume_skills: list[str],
    job_description: str,
    resume_embedding: np.ndarray | None = None,
    job_embedding: np.ndarray | None = None,
) -> dict:
    """Compute a 3-signal match score between resume and job.

    Returns dict with overall_score, embedding_similarity,
    skill_overlap_score, keyword_score, and embeddings.
    """
    # Signal 1: Embedding similarity
    if resume_embedding is None:
        resume_embedding = encode_text(resume_text)
    if job_embedding is None:
        job_embedding = encode_text(job_description)

    embedding_sim = cosine_similarity(resume_embedding, job_embedding)
    embedding_sim = max(0.0, min(1.0, embedding_sim))

    # Signal 2: Skill overlap (Jaccard index)
    job_skills = _extract_skills_from_text(job_description, resume_skills)
    resume_set = set(s.lower() for s in resume_skills)
    job_set = set(s.lower() for s in job_skills)

    if resume_set or job_set:
        intersection = resume_set & job_set
        union = resume_set | job_set
        skill_overlap = len(intersection) / len(union) if union else 0.0
    else:
        skill_overlap = 0.0

    # Signal 3: TF-IDF keyword similarity
    keyword_score = _tfidf_similarity(resume_text, job_description)

    # Weighted combination
    overall = (
        WEIGHT_EMBEDDING * embedding_sim
        + WEIGHT_SKILLS * skill_overlap
        + WEIGHT_KEYWORDS * keyword_score
    )

    return {
        "overall_score": round(overall, 4),
        "embedding_similarity": round(embedding_sim, 4),
        "skill_overlap_score": round(skill_overlap, 4),
        "keyword_score": round(keyword_score, 4),
        "resume_embedding": resume_embedding,
        "job_embedding": job_embedding,
    }


async def compute_matches_for_jobs(job_ids: list[str] | None = None, profile_id: int | None = None) -> int:
    """Compute match scores for jobs against the active resume.

    If job_ids is provided, only scores those jobs. Otherwise scores all
    jobs with descriptions. Silently returns 0 if no active resume exists.
    """
    async with get_db() as db:
        resume = await resumes_repo.get_active(db, profile_id=profile_id)
        if not resume:
            logger.debug("No active resume — skipping match computation")
            return 0

        resume_skills = json.loads(resume["parsed_skills"]) if resume.get("parsed_skills") else []

        # Get or compute resume embedding
        cached_emb = await matches_repo.get_embedding(db, "resume", str(resume["id"]))
        if cached_emb:
            resume_embedding = bytes_to_embedding(cached_emb)
        else:
            resume_embedding = await asyncio.to_thread(encode_text, resume["raw_text"])
            await matches_repo.upsert_embedding(
                db, "resume", str(resume["id"]),
                embedding_to_bytes(resume_embedding), "all-MiniLM-L6-v2",
            )

        # Get jobs to score
        if job_ids:
            jobs = []
            for jid in job_ids:
                job = await jobs_repo.get_by_id(db, jid)
                if job:
                    jobs.append(job)
        else:
            all_jobs, _ = await jobs_repo.get_jobs(db, page=1, per_page=1000)
            jobs = [j for j in all_jobs if j.get("description")]

    computed = 0
    for job in jobs:
        if not job.get("description"):
            continue

        async with get_db() as db:
            cached_job_emb = await matches_repo.get_embedding(db, "job", job["id"])

        if cached_job_emb:
            job_embedding = bytes_to_embedding(cached_job_emb)
        else:
            job_embedding = await asyncio.to_thread(encode_text, job["description"])
            async with get_db() as db:
                await matches_repo.upsert_embedding(
                    db, "job", job["id"],
                    embedding_to_bytes(job_embedding), "all-MiniLM-L6-v2",
                )

        match = await asyncio.to_thread(
            compute_match,
            resume["raw_text"], resume_skills, job["description"],
            resume_embedding, job_embedding,
        )

        async with get_db() as db:
            await matches_repo.upsert_match(db, {
                "resume_id": resume["id"],
                "job_id": job["id"],
                "overall_score": match["overall_score"],
                "embedding_similarity": match["embedding_similarity"],
                "skill_overlap_score": match["skill_overlap_score"],
                "keyword_score": match["keyword_score"],
            })
            computed += 1

    logger.info(f"Computed match scores for {computed} jobs")
    return computed


def _extract_skills_from_text(text: str, known_skills: list[str]) -> list[str]:
    """Find which known skills appear in the text."""
    text_lower = text.lower()
    found = []
    for skill in known_skills:
        if len(skill) <= 3:
            if re.search(r'\b' + re.escape(skill) + r'\b', text, re.IGNORECASE):
                found.append(skill)
        else:
            if skill.lower() in text_lower:
                found.append(skill)
    return found


def _tfidf_similarity(text_a: str, text_b: str) -> float:
    """Simple TF-IDF cosine similarity between two texts."""
    tokens_a = _tokenize(text_a)
    tokens_b = _tokenize(text_b)

    if not tokens_a or not tokens_b:
        return 0.0

    # Build vocabulary
    vocab = set(tokens_a) | set(tokens_b)
    tf_a = Counter(tokens_a)
    tf_b = Counter(tokens_b)

    # Build TF vectors
    vec_a = np.array([tf_a.get(w, 0) for w in vocab], dtype=float)
    vec_b = np.array([tf_b.get(w, 0) for w in vocab], dtype=float)

    # Normalize
    norm_a = np.linalg.norm(vec_a)
    norm_b = np.linalg.norm(vec_b)
    if norm_a == 0 or norm_b == 0:
        return 0.0

    return float(np.dot(vec_a, vec_b) / (norm_a * norm_b))


def _tokenize(text: str) -> list[str]:
    """Simple whitespace + lowercase tokenization with stopword removal."""
    words = re.findall(r'\b\w+\b', text.lower())
    return [w for w in words if len(w) > 2 and w not in _STOPWORDS]


_STOPWORDS = {
    'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'had',
    'her', 'was', 'one', 'our', 'out', 'has', 'have', 'been', 'some', 'them',
    'than', 'its', 'over', 'such', 'that', 'this', 'with', 'will', 'each',
    'from', 'they', 'were', 'which', 'their', 'said', 'what', 'about',
    'would', 'make', 'could', 'when', 'into', 'your', 'just', 'also',
    'more', 'other', 'then', 'like', 'these', 'only', 'come', 'most',
}
