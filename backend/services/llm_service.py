import json
import logging

import httpx

from backend.config import settings

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """You are a career advisor. Analyze the resume against the job description and provide specific, actionable suggestions to improve the resume for this role.

Provide 3-5 suggestions as a JSON array. Each suggestion should have:
- "category": one of "skills", "experience", "keywords", "formatting", "content"
- "suggestion": specific actionable advice (1-2 sentences)
- "priority": "high", "medium", or "low"

Return ONLY the JSON array, no other text."""

USER_PROMPT_TEMPLATE = """Resume:
{resume_text}

Job Description:
{job_description}"""

GROQ_MODELS = [
    "llama-3.3-70b-versatile",
    "llama-3.1-8b-instant",
    "gemma2-9b-it",
    "mixtral-8x7b-32768",
]


async def generate_suggestions(
    resume_text: str,
    job_description: str,
    model: str | None = None,
) -> list[dict]:
    """Generate resume improvement suggestions using Groq."""
    if not settings.groq_api_key:
        return [{"category": "error", "suggestion": "Groq API key is not configured. Set the GROQ_API_KEY environment variable to enable AI suggestions.", "priority": "high"}]

    model = model or settings.groq_model

    user_prompt = USER_PROMPT_TEMPLATE.format(
        resume_text=(resume_text or "")[:3000],
        job_description=(job_description or "")[:2000],
    )

    timeout = httpx.Timeout(connect=10.0, read=30.0, write=10.0, pool=10.0)

    try:
        async with httpx.AsyncClient(timeout=timeout) as client:
            response = await client.post(
                f"{settings.groq_base_url}/chat/completions",
                headers={
                    "Authorization": f"Bearer {settings.groq_api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": model,
                    "messages": [
                        {"role": "system", "content": SYSTEM_PROMPT},
                        {"role": "user", "content": user_prompt},
                    ],
                    "temperature": 0.3,
                    "max_tokens": 1024,
                },
            )

            if response.status_code == 401:
                return [{"category": "error", "suggestion": "Invalid Groq API key. Check your GROQ_API_KEY environment variable.", "priority": "high"}]
            if response.status_code == 429:
                return [{"category": "error", "suggestion": "Groq rate limit reached. The free tier allows 1,000 requests/day. Try again later.", "priority": "high"}]

            response.raise_for_status()
            result = response.json()

        text = result["choices"][0]["message"]["content"]
        suggestions = _parse_suggestions(text)
        return suggestions

    except httpx.ConnectError:
        logger.warning("Groq API is not reachable")
        return [{"category": "error", "suggestion": "Cannot reach the Groq API. Check your network connection.", "priority": "high"}]
    except httpx.ReadTimeout:
        logger.warning("Groq request timed out after 30s")
        return [{"category": "error", "suggestion": "Request timed out. Try again in a moment.", "priority": "high"}]
    except Exception as e:
        logger.error(f"LLM suggestion generation failed: {type(e).__name__}: {e}")
        return [{"category": "error", "suggestion": f"Failed to generate suggestions: {type(e).__name__}: {e}", "priority": "high"}]


async def get_available_models() -> list[str]:
    """Get list of known free Groq models."""
    return GROQ_MODELS


def _parse_suggestions(text: str) -> list[dict]:
    """Try to parse JSON suggestions from LLM output."""
    # Try direct parse
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass

    # Try to find JSON array in the text
    import re
    match = re.search(r'\[.*\]', text, re.DOTALL)
    if match:
        try:
            return json.loads(match.group())
        except json.JSONDecodeError:
            pass

    # Fallback
    return [{"category": "general", "suggestion": text.strip(), "priority": "medium"}]
