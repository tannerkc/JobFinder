import re


def clean_text(text: str | None) -> str:
    """Normalize whitespace and strip HTML tags from text."""
    if not text:
        return ""
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def extract_state_from_location(location: str | None) -> str | None:
    """Try to extract a 2-letter US state code from a location string."""
    if not location:
        return None
    # Match patterns like "Austin, TX" or "TX" or "Texas"
    state_match = re.search(r"\b([A-Z]{2})\b", location)
    if state_match:
        code = state_match.group(1)
        if code in US_STATE_CODES:
            return code
    return None


def extract_city_from_location(location: str | None) -> str | None:
    """Try to extract city name from a location string like 'Austin, TX'."""
    if not location:
        return None
    parts = location.split(",")
    if parts:
        city = parts[0].strip()
        if city and not re.match(r"^[A-Z]{2}$", city):
            return city
    return None


STATE_CODE_TO_NAME: dict[str, str] = {
    "AL": "Alabama", "AK": "Alaska", "AZ": "Arizona", "AR": "Arkansas",
    "CA": "California", "CO": "Colorado", "CT": "Connecticut", "DE": "Delaware",
    "FL": "Florida", "GA": "Georgia", "HI": "Hawaii", "ID": "Idaho",
    "IL": "Illinois", "IN": "Indiana", "IA": "Iowa", "KS": "Kansas",
    "KY": "Kentucky", "LA": "Louisiana", "ME": "Maine", "MD": "Maryland",
    "MA": "Massachusetts", "MI": "Michigan", "MN": "Minnesota", "MS": "Mississippi",
    "MO": "Missouri", "MT": "Montana", "NE": "Nebraska", "NV": "Nevada",
    "NH": "New Hampshire", "NJ": "New Jersey", "NM": "New Mexico", "NY": "New York",
    "NC": "North Carolina", "ND": "North Dakota", "OH": "Ohio", "OK": "Oklahoma",
    "OR": "Oregon", "PA": "Pennsylvania", "RI": "Rhode Island", "SC": "South Carolina",
    "SD": "South Dakota", "TN": "Tennessee", "TX": "Texas", "UT": "Utah",
    "VT": "Vermont", "VA": "Virginia", "WA": "Washington", "WV": "West Virginia",
    "WI": "Wisconsin", "WY": "Wyoming", "DC": "Washington DC",
}

US_STATE_CODES = set(STATE_CODE_TO_NAME.keys())


def parse_cities(location: str | None) -> list[str]:
    """Split a pipe-delimited location string into a list of city strings."""
    if not location:
        return []
    return [c.strip() for c in location.split("|") if c.strip()]


def parse_states(state: str | None) -> list[str]:
    """Split a comma-delimited state string into a list of state codes."""
    if not state:
        return []
    return [s.strip() for s in state.split(",") if s.strip()]


def state_code_to_full_name(code: str) -> str | None:
    """Convert a 2-letter state code to its full name (e.g. 'TX' -> 'Texas')."""
    return STATE_CODE_TO_NAME.get(code.upper())
