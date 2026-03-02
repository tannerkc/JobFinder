import hashlib


def job_id_from_url(url: str) -> str:
    """Generate a deterministic job ID from its URL for deduplication."""
    return hashlib.sha256(url.encode()).hexdigest()[:16]
