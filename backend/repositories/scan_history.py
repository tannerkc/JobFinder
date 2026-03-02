from datetime import datetime, timezone

import aiosqlite


async def create(db: aiosqlite.Connection, config_id: int, trigger_type: str) -> int:
    now = datetime.now(timezone.utc).isoformat()
    cursor = await db.execute(
        """INSERT INTO scan_history (search_config_id, trigger_type, status, started_at)
        VALUES (?, ?, 'running', ?)""",
        [config_id, trigger_type, now],
    )
    await db.commit()
    return cursor.lastrowid


async def complete(
    db: aiosqlite.Connection,
    scan_id: int,
    jobs_found: int,
    jobs_new: int,
    error: str | None = None,
):
    now = datetime.now(timezone.utc).isoformat()
    status = "failed" if error else "completed"
    await db.execute(
        """UPDATE scan_history
        SET status = ?, completed_at = ?, jobs_found = ?, jobs_new = ?, error_message = ?
        WHERE id = ?""",
        [status, now, jobs_found, jobs_new, error, scan_id],
    )
    await db.commit()


async def get_recent(db: aiosqlite.Connection, limit: int = 20) -> list[dict]:
    cursor = await db.execute(
        "SELECT * FROM scan_history ORDER BY started_at DESC LIMIT ?",
        [limit],
    )
    rows = await cursor.fetchall()
    return [dict(r) for r in rows]


async def get_running(db: aiosqlite.Connection) -> list[dict]:
    cursor = await db.execute(
        "SELECT * FROM scan_history WHERE status = 'running' ORDER BY started_at DESC"
    )
    rows = await cursor.fetchall()
    return [dict(r) for r in rows]
