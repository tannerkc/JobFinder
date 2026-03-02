from typing import Any

import aiosqlite


async def paginate(
    db: aiosqlite.Connection,
    base_query: str,
    count_query: str,
    params: list[Any],
    page: int = 1,
    per_page: int = 25,
) -> tuple[list[aiosqlite.Row], int]:
    """Execute a paginated query. Returns (rows, total_count)."""
    # Get total count
    cursor = await db.execute(count_query, params)
    total = (await cursor.fetchone())[0]

    # Get page of results
    offset = (page - 1) * per_page
    query = f"{base_query} LIMIT ? OFFSET ?"
    cursor = await db.execute(query, params + [per_page, offset])
    rows = await cursor.fetchall()

    return rows, total


def build_where(
    filters: dict[str, Any],
    column_map: dict[str, str] | None = None,
) -> tuple[str, list[Any]]:
    """Build a WHERE clause from a dict of filters.

    column_map lets you rename filter keys to column names.
    Skips None values.
    """
    conditions = []
    params = []
    col_map = column_map or {}

    for key, value in filters.items():
        if value is None:
            continue
        col = col_map.get(key, key)
        conditions.append(f"{col} = ?")
        params.append(value)

    where = " AND ".join(conditions) if conditions else "1=1"
    return where, params
