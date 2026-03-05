from datetime import datetime, timezone

import aiosqlite

from backend.repositories.base import paginate


async def insert_job(db: aiosqlite.Connection, job: dict) -> bool:
    """Insert a job, returning True if it was new (not a duplicate)."""
    try:
        await db.execute(
            """INSERT INTO jobs
            (id, title, company, company_url, job_url, location_city, location_state,
             location_country, is_remote, description, job_type, salary_min, salary_max,
             salary_currency, date_posted, date_scraped, source, search_config_id, created_at,
             profile_id)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            [
                job["id"], job["title"], job["company"], job.get("company_url"),
                job["job_url"], job.get("location_city"), job.get("location_state"),
                job.get("location_country", "US"), int(job.get("is_remote", False)),
                job.get("description"), job.get("job_type"),
                job.get("salary_min"), job.get("salary_max"),
                job.get("salary_currency", "USD"), job.get("date_posted"),
                job["date_scraped"], job["source"], job.get("search_config_id"),
                datetime.now(timezone.utc).isoformat(),
                job.get("profile_id"),
            ],
        )
        return True
    except aiosqlite.IntegrityError:
        return False


async def insert_jobs_batch(db: aiosqlite.Connection, jobs: list[dict]) -> tuple[int, int]:
    """Insert multiple jobs. Returns (total_found, new_count)."""
    new_count = 0
    for job in jobs:
        if await insert_job(db, job):
            new_count += 1
    await db.commit()
    return len(jobs), new_count


async def get_jobs(
    db: aiosqlite.Connection,
    page: int = 1,
    per_page: int = 25,
    status: str | None = None,
    state: str | None = None,
    city: str | None = None,
    source: str | None = None,
    is_remote: bool | None = None,
    search: str | None = None,
    bookmarked: bool | None = None,
    min_match_score: float | None = None,
    sort_by: str = "date_scraped",
    sort_order: str = "desc",
    search_config_id: int | None = None,
    profile_id: int | None = None,
) -> tuple[list[dict], int]:
    """Get paginated, filtered job listings."""
    conditions = []
    params: list = []

    if status:
        conditions.append("j.status = ?")
        params.append(status)
    if state:
        conditions.append("j.location_state = ?")
        params.append(state)
    if city:
        conditions.append("j.location_city LIKE ?")
        params.append(f"%{city}%")
    if source:
        conditions.append("j.source = ?")
        params.append(source)
    if is_remote is not None:
        conditions.append("j.is_remote = ?")
        params.append(int(is_remote))
    if bookmarked is not None:
        conditions.append("j.is_bookmarked = ?")
        params.append(int(bookmarked))
    if search:
        conditions.append("(j.title LIKE ? OR j.company LIKE ? OR j.description LIKE ?)")
        params.extend([f"%{search}%"] * 3)
    if search_config_id:
        conditions.append("j.search_config_id = ?")
        params.append(search_config_id)
    if profile_id is not None:
        conditions.append("j.profile_id = ?")
        params.append(profile_id)

    where = " AND ".join(conditions) if conditions else "1=1"

    # Join with match_results for score
    join = "LEFT JOIN match_results m ON j.id = m.job_id"

    if min_match_score is not None:
        where += " AND m.overall_score >= ?"
        params.append(min_match_score)

    allowed_sorts = {"date_scraped", "date_posted", "salary_min", "salary_max", "title", "company"}
    if sort_by == "match_score":
        order_col = "m.overall_score"
    elif sort_by in allowed_sorts:
        order_col = f"j.{sort_by}"
    else:
        order_col = "j.date_scraped"

    order_dir = "ASC" if sort_order.lower() == "asc" else "DESC"

    base_query = f"""
        SELECT j.*, m.overall_score as match_score
        FROM jobs j {join}
        WHERE {where}
        ORDER BY {order_col} {order_dir}
    """
    count_query = f"SELECT COUNT(*) FROM jobs j {join} WHERE {where}"

    rows, total = await paginate(db, base_query, count_query, params, page, per_page)
    return [dict(r) for r in rows], total


async def get_by_id(db: aiosqlite.Connection, job_id: str) -> dict | None:
    cursor = await db.execute(
        """SELECT j.*, m.overall_score as match_score,
           m.embedding_similarity, m.skill_overlap_score, m.keyword_score,
           m.suggestions as match_suggestions
        FROM jobs j
        LEFT JOIN match_results m ON j.id = m.job_id
        WHERE j.id = ?""",
        [job_id],
    )
    row = await cursor.fetchone()
    return dict(row) if row else None


async def update_status(db: aiosqlite.Connection, job_id: str, status: str) -> bool:
    cursor = await db.execute("UPDATE jobs SET status = ? WHERE id = ?", [status, job_id])
    await db.commit()
    return cursor.rowcount > 0


async def batch_update_status(db: aiosqlite.Connection, job_ids: list[str], status: str) -> int:
    placeholders = ",".join("?" * len(job_ids))
    cursor = await db.execute(
        f"UPDATE jobs SET status = ? WHERE id IN ({placeholders})",
        [status] + job_ids,
    )
    await db.commit()
    return cursor.rowcount


async def toggle_bookmark(db: aiosqlite.Connection, job_id: str, bookmarked: bool) -> bool:
    cursor = await db.execute(
        "UPDATE jobs SET is_bookmarked = ? WHERE id = ?",
        [int(bookmarked), job_id],
    )
    await db.commit()
    return cursor.rowcount > 0


async def get_notes(db: aiosqlite.Connection, job_id: str) -> list[dict]:
    cursor = await db.execute(
        "SELECT * FROM job_notes WHERE job_id = ? ORDER BY created_at DESC",
        [job_id],
    )
    rows = await cursor.fetchall()
    return [dict(r) for r in rows]


async def add_note(db: aiosqlite.Connection, job_id: str, content: str) -> dict:
    now = datetime.now(timezone.utc).isoformat()
    cursor = await db.execute(
        "INSERT INTO job_notes (job_id, content, created_at, updated_at) VALUES (?, ?, ?, ?)",
        [job_id, content, now, now],
    )
    await db.commit()
    note_cursor = await db.execute("SELECT * FROM job_notes WHERE id = ?", [cursor.lastrowid])
    return dict(await note_cursor.fetchone())


async def update_note(db: aiosqlite.Connection, note_id: int, content: str) -> dict | None:
    now = datetime.now(timezone.utc).isoformat()
    await db.execute(
        "UPDATE job_notes SET content = ?, updated_at = ? WHERE id = ?",
        [content, now, note_id],
    )
    await db.commit()
    cursor = await db.execute("SELECT * FROM job_notes WHERE id = ?", [note_id])
    row = await cursor.fetchone()
    return dict(row) if row else None


async def delete_note(db: aiosqlite.Connection, note_id: int) -> bool:
    cursor = await db.execute("DELETE FROM job_notes WHERE id = ?", [note_id])
    await db.commit()
    return cursor.rowcount > 0


async def delete_orphaned(db: aiosqlite.Connection) -> int:
    """Delete jobs with no linked search config, skipping bookmarked ones."""
    cursor = await db.execute(
        "DELETE FROM jobs WHERE search_config_id IS NULL AND is_bookmarked = 0"
    )
    await db.commit()
    return cursor.rowcount


async def get_stats(db: aiosqlite.Connection, profile_id: int | None = None) -> dict:
    """Get job statistics for analytics."""
    where = "WHERE profile_id = ?" if profile_id is not None else ""
    params = [profile_id] if profile_id is not None else []

    stats = {}
    cursor = await db.execute(f"SELECT COUNT(*) FROM jobs {where}", params)
    stats["total"] = (await cursor.fetchone())[0]

    cursor = await db.execute(
        f"SELECT status, COUNT(*) as count FROM jobs {where} GROUP BY status", params
    )
    stats["by_status"] = {row["status"]: row["count"] for row in await cursor.fetchall()}

    cursor = await db.execute(
        f"SELECT source, COUNT(*) as count FROM jobs {where} GROUP BY source", params
    )
    stats["by_source"] = {row["source"]: row["count"] for row in await cursor.fetchall()}

    new_where = "WHERE profile_id = ? AND status = 'new'" if profile_id is not None else "WHERE status = 'new'"
    new_params = [profile_id] if profile_id is not None else []
    cursor = await db.execute(f"SELECT COUNT(*) FROM jobs {new_where}", new_params)
    stats["new_count"] = (await cursor.fetchone())[0]

    return stats
