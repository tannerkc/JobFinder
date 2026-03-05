import json
import re
import logging
from pathlib import Path

import pdfplumber
import docx2txt

from backend.utils.text import clean_text

logger = logging.getLogger(__name__)

SKILLS_PATH = Path(__file__).parent.parent / "data" / "skills_taxonomy.json"
_skills_cache: list[str] | None = None
_taxonomy_cache: dict[str, list[str]] | None = None


def _load_skills() -> list[str]:
    global _skills_cache
    if _skills_cache is None:
        with open(SKILLS_PATH) as f:
            taxonomy = json.load(f)
        _skills_cache = []
        for category_skills in taxonomy.values():
            _skills_cache.extend(category_skills)
    return _skills_cache


def _load_taxonomy() -> dict[str, list[str]]:
    global _taxonomy_cache
    if _taxonomy_cache is None:
        with open(SKILLS_PATH) as f:
            _taxonomy_cache = json.load(f)
    return _taxonomy_cache


def extract_text_from_pdf(file_path: str) -> str:
    text_parts = []
    with pdfplumber.open(file_path) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text()
            if page_text:
                text_parts.append(page_text)
    return "\n".join(text_parts)


def extract_text_from_docx(file_path: str) -> str:
    return docx2txt.process(file_path)


def extract_text(file_path: str, file_type: str) -> str:
    if file_type == "pdf":
        raw = extract_text_from_pdf(file_path)
    elif file_type == "docx":
        raw = extract_text_from_docx(file_path)
    else:
        raise ValueError(f"Unsupported file type: {file_type}")

    text = clean_text(raw)
    if not text or len(text) < 50:
        raise ValueError("Could not extract meaningful text from the file. It may be image-only or corrupted.")
    return text


def extract_skills(text: str) -> list[str]:
    """Match skills from taxonomy against resume text."""
    all_skills = _load_skills()
    text_lower = text.lower()
    found = []
    for skill in all_skills:
        # Use word boundary matching for short skills, substring for longer ones
        if len(skill) <= 3:
            pattern = r'\b' + re.escape(skill) + r'\b'
            if re.search(pattern, text, re.IGNORECASE):
                found.append(skill)
        else:
            if skill.lower() in text_lower:
                found.append(skill)
    return sorted(set(found))


def extract_skills_with_categories(text: str) -> list[dict]:
    """Match skills from taxonomy against text, returning skill + category.

    Returns list of {"skill": "React", "category": "frameworks"}.
    """
    taxonomy = _load_taxonomy()
    text_lower = text.lower()
    found = []
    seen = set()

    for category, skills in taxonomy.items():
        for skill in skills:
            key = skill.lower()
            if key in seen:
                continue
            if len(skill) <= 3:
                pattern = r'\b' + re.escape(skill) + r'\b'
                if re.search(pattern, text, re.IGNORECASE):
                    found.append({"skill": skill, "category": category})
                    seen.add(key)
            else:
                if key in text_lower:
                    found.append({"skill": skill, "category": category})
                    seen.add(key)

    return found


def extract_email(text: str) -> str | None:
    match = re.search(r'[\w.+-]+@[\w-]+\.[\w.-]+', text)
    return match.group(0) if match else None


def extract_phone(text: str) -> str | None:
    match = re.search(r'(\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}', text)
    return match.group(0) if match else None


def extract_name(text: str) -> str | None:
    """Extract name from the first line of the resume (heuristic)."""
    lines = text.strip().split('\n')
    for line in lines[:3]:
        line = line.strip()
        # Name is typically the first short line that doesn't look like an address/email
        if line and len(line) < 60 and '@' not in line and not re.match(r'^\d', line):
            # Simple heuristic: if it looks like 2-3 capitalized words
            words = line.split()
            if 1 < len(words) <= 4 and all(w[0].isupper() for w in words if w):
                return line
    return None


def parse_resume(file_path: str, file_type: str) -> dict:
    """Full resume parsing pipeline. Returns parsed data dict."""
    text = extract_text(file_path, file_type)
    skills = extract_skills(text)
    email = extract_email(text)
    phone = extract_phone(text)
    name = extract_name(text)

    return {
        "raw_text": text,
        "parsed_skills": json.dumps(skills),
        "parsed_name": name,
        "parsed_email": email,
        "parsed_phone": phone,
    }
