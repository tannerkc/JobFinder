from datetime import datetime, timezone

import aiosqlite


async def add_stage(
    db: aiosqlite.Connection,
    job_id: str,
    stage: str,
    contact_name: str | None = None,
    contact_email: str | None = None,
    contact_title: str | None = None,
    notes: str | None = None,
) -> dict:
    """Add a new stage transition for a job.

    Auto-exits the previous active stage (sets exited_at) and
    auto-updates jobs.status to 'applied' if currently 'new' or 'seen'.
    Terminal stages (rejected/accepted/withdrawn) exit all prior active stages.
    """
    now = datetime.now(timezone.utc).isoformat()

    terminal_stages = {"rejected", "accepted", "withdrawn"}

    if stage in terminal_stages:
        # Exit ALL active stages
        await db.execute(
            "UPDATE application_stages SET exited_at = ? WHERE job_id = ? AND exited_at IS NULL",
            [now, job_id],
        )
    else:
        # Exit only the most recent active stage
        cursor = await db.execute(
            "SELECT id FROM application_stages WHERE job_id = ? AND exited_at IS NULL ORDER BY entered_at DESC LIMIT 1",
            [job_id],
        )
        prev = await cursor.fetchone()
        if prev:
            await db.execute(
                "UPDATE application_stages SET exited_at = ? WHERE id = ?",
                [now, prev["id"]],
            )

    # Insert the new stage
    cursor = await db.execute(
        """INSERT INTO application_stages
        (job_id, stage, entered_at, contact_name, contact_email, contact_title, notes, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
        [job_id, stage, now, contact_name, contact_email, contact_title, notes, now],
    )

    # Auto-update job status to 'applied' if it's still new/seen
    await db.execute(
        "UPDATE jobs SET status = 'applied' WHERE id = ? AND status IN ('new', 'seen')",
        [job_id],
    )

    await db.commit()

    new_cursor = await db.execute(
        "SELECT * FROM application_stages WHERE id = ?", [cursor.lastrowid]
    )
    return dict(await new_cursor.fetchone())


async def get_timeline(db: aiosqlite.Connection, job_id: str) -> list[dict]:
    """Get all stage transitions for a job, ordered chronologically."""
    cursor = await db.execute(
        "SELECT * FROM application_stages WHERE job_id = ? ORDER BY entered_at ASC",
        [job_id],
    )
    rows = await cursor.fetchall()
    return [dict(r) for r in rows]


async def get_current_stage(db: aiosqlite.Connection, job_id: str) -> dict | None:
    """Get the most recent active (non-exited) stage for a job."""
    cursor = await db.execute(
        "SELECT * FROM application_stages WHERE job_id = ? AND exited_at IS NULL ORDER BY entered_at DESC LIMIT 1",
        [job_id],
    )
    row = await cursor.fetchone()
    return dict(row) if row else None


async def update_stage(
    db: aiosqlite.Connection,
    stage_id: int,
    contact_name: str | None = None,
    contact_email: str | None = None,
    contact_title: str | None = None,
    notes: str | None = None,
) -> dict | None:
    """Update a stage transition's contact info or notes."""
    updates = []
    params = []

    if contact_name is not None:
        updates.append("contact_name = ?")
        params.append(contact_name)
    if contact_email is not None:
        updates.append("contact_email = ?")
        params.append(contact_email)
    if contact_title is not None:
        updates.append("contact_title = ?")
        params.append(contact_title)
    if notes is not None:
        updates.append("notes = ?")
        params.append(notes)

    if not updates:
        cursor = await db.execute(
            "SELECT * FROM application_stages WHERE id = ?", [stage_id]
        )
        row = await cursor.fetchone()
        return dict(row) if row else None

    params.append(stage_id)
    await db.execute(
        f"UPDATE application_stages SET {', '.join(updates)} WHERE id = ?",
        params,
    )
    await db.commit()

    cursor = await db.execute(
        "SELECT * FROM application_stages WHERE id = ?", [stage_id]
    )
    row = await cursor.fetchone()
    return dict(row) if row else None


async def delete_stage(db: aiosqlite.Connection, stage_id: int) -> bool:
    """Delete a stage transition."""
    cursor = await db.execute(
        "DELETE FROM application_stages WHERE id = ?", [stage_id]
    )
    await db.commit()
    return cursor.rowcount > 0


async def get_pipeline_summary(db: aiosqlite.Connection) -> list[dict]:
    """Get aggregate counts of jobs per current (active) stage.

    A job's current stage is its most recent stage without an exited_at.
    """
    cursor = await db.execute(
        """SELECT a.stage, COUNT(DISTINCT a.job_id) as count,
           GROUP_CONCAT(DISTINCT a.job_id) as job_ids_str
        FROM application_stages a
        INNER JOIN (
            SELECT job_id, MAX(entered_at) as max_entered
            FROM application_stages
            WHERE exited_at IS NULL
            GROUP BY job_id
        ) latest ON a.job_id = latest.job_id AND a.entered_at = latest.max_entered
        WHERE a.exited_at IS NULL
        GROUP BY a.stage"""
    )
    rows = await cursor.fetchall()
    result = []
    for r in rows:
        row_dict = dict(r)
        row_dict["job_ids"] = row_dict.pop("job_ids_str", "").split(",") if row_dict.get("job_ids_str") else []
        result.append(row_dict)
    return result
