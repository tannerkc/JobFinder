import logging
import re
from datetime import datetime, timezone

from jobspy import scrape_jobs

from backend.utils.hashing import job_id_from_url
from backend.utils.text import (
    clean_text, extract_city_from_location, extract_state_from_location,
    parse_cities, parse_states, state_code_to_full_name,
)

logger = logging.getLogger(__name__)


def run_scrape(config: dict) -> list[dict]:
    """Scrape jobs using python-jobspy based on a search config.

    Supports multiple locations: loops over each location from the config,
    deduplicates results by job ID, and returns the combined list.
    """
    locations = _build_location_list(config)
    seen_ids: set[str] = set()
    all_jobs: list[dict] = []

    for loc in locations:
        jobs = _scrape_single_location(config, loc)
        for job in jobs:
            if job["id"] not in seen_ids:
                seen_ids.add(job["id"])
                all_jobs.append(job)

    logger.info(
        f"Scraped {len(all_jobs)} unique jobs across {len(locations)} location(s) "
        f"for '{config['search_term']}'"
    )
    return all_jobs


def _build_location_list(config: dict) -> list[str | None]:
    """Build a list of locations to scrape from a search config.

    Merges cities (as-is) and states (converted to full names).
    Returns [None] for nationwide (no location filter).
    """
    locations: list[str] = []

    for city in parse_cities(config.get("location")):
        locations.append(city)

    for code in parse_states(config.get("state")):
        full_name = state_code_to_full_name(code)
        if full_name:
            locations.append(full_name)

    return locations if locations else [None]


def _scrape_single_location(config: dict, location: str | None) -> list[dict]:
    """Run a single scrape_jobs call for one location."""
    sites = [s.strip() for s in config["sites"].split(",")]
    now = datetime.now(timezone.utc).isoformat()

    search_term = config["search_term"]
    if config.get("experience_level"):
        search_term = f"{config['experience_level']} {search_term}"

    kwargs = {
        "site_name": sites,
        "search_term": search_term,
        "results_wanted": config.get("results_wanted", 25),
        "hours_old": config.get("hours_old", 72),
        "country_indeed": "USA",
    }

    if location:
        kwargs["location"] = location
    if config.get("distance_miles"):
        kwargs["distance"] = config["distance_miles"]
    if config.get("is_remote"):
        kwargs["is_remote"] = True
    if config.get("job_type"):
        kwargs["job_type"] = config["job_type"]

    try:
        df = scrape_jobs(**kwargs)
    except Exception as e:
        logger.error(f"Scraping failed for location '{location}': {e}")
        raise

    df = _filter_by_title_relevance(df, config["search_term"])

    jobs = []
    for _, row in df.iterrows():
        job_url = str(row.get("job_url", ""))
        if not job_url or job_url == "nan":
            continue

        job_location = str(row.get("location", "")) if row.get("location") else None

        job = {
            "id": job_id_from_url(job_url),
            "title": str(row.get("title", "Unknown")),
            "company": str(row.get("company", "Unknown")),
            "company_url": _clean_field(row.get("company_url")),
            "job_url": job_url,
            "location_city": extract_city_from_location(job_location),
            "location_state": extract_state_from_location(job_location),
            "location_country": "US",
            "is_remote": bool(row.get("is_remote", False)),
            "description": clean_text(_clean_field(row.get("description"))) or None,
            "job_type": _clean_field(row.get("job_type")),
            "salary_min": _to_float(row.get("min_amount")),
            "salary_max": _to_float(row.get("max_amount")),
            "salary_currency": "USD",
            "date_posted": _clean_field(row.get("date_posted")),
            "date_scraped": now,
            "source": str(row.get("site", "unknown")),
            "search_config_id": config.get("id"),
        }
        jobs.append(job)

    return jobs


_TITLE_STOPWORDS = {"and", "the", "for", "with", "from", "this", "that"}


def _filter_by_title_relevance(df, search_term: str):
    """Discard rows whose title shares no significant tokens with the search term."""
    if df.empty or "title" not in df.columns:
        return df
    tokens = [
        w.lower() for w in re.split(r"\W+", search_term)
        if len(w) >= 4 and w.lower() not in _TITLE_STOPWORDS
    ]
    if not tokens:
        return df
    mask = df["title"].str.lower().apply(
        lambda t: any(tok in t for tok in tokens) if isinstance(t, str) else False
    )
    removed = (~mask).sum()
    if removed:
        logger.info(f"Title filter removed {removed} irrelevant jobs for '{search_term}'")
    return df[mask]


def _clean_field(val) -> str | None:
    if val is None:
        return None
    s = str(val)
    if s in ("nan", "None", ""):
        return None
    return s


def _to_float(val) -> float | None:
    if val is None:
        return None
    try:
        f = float(val)
        if f != f:  # NaN check
            return None
        return f
    except (ValueError, TypeError):
        return None
