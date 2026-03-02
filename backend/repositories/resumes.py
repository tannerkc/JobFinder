from datetime import datetime, timezone

import aiosqlite


async def create(db: aiosqlite.Connection, data: dict) -> dict:
    # Deactivate all existing resumes first
    await db.execute("UPDATE resumes SET is_active = 0")

    now = datetime.now(timezone.utc).isoformat()
    cursor = await db.execute(
        """INSERT INTO resumes
        (filename, file_type, raw_text, parsed_skills, parsed_name, parsed_email,
         parsed_phone, is_active, uploaded_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)""",
        [
            data["filename"], data["file_type"], data["raw_text"],
            data.get("parsed_skills"), data.get("parsed_name"),
            data.get("parsed_email"), data.get("parsed_phone"), now,
        ],
    )
    await db.commit()
    return await get_by_id(db, cursor.lastrowid)


async def get_all(db: aiosqlite.Connection) -> list[dict]:
    cursor = await db.execute("SELECT * FROM resumes ORDER BY uploaded_at DESC")
    rows = await cursor.fetchall()
    return [dict(r) for r in rows]


async def get_by_id(db: aiosqlite.Connection, resume_id: int) -> dict | None:
    cursor = await db.execute("SELECT * FROM resumes WHERE id = ?", [resume_id])
    row = await cursor.fetchone()
    return dict(row) if row else None


async def get_active(db: aiosqlite.Connection) -> dict | None:
    cursor = await db.execute("SELECT * FROM resumes WHERE is_active = 1 LIMIT 1")
    row = await cursor.fetchone()
    return dict(row) if row else None


async def activate(db: aiosqlite.Connection, resume_id: int) -> dict | None:
    await db.execute("UPDATE resumes SET is_active = 0")
    await db.execute("UPDATE resumes SET is_active = 1 WHERE id = ?", [resume_id])
    await db.commit()
    return await get_by_id(db, resume_id)


async def delete(db: aiosqlite.Connection, resume_id: int) -> bool:
    cursor = await db.execute("DELETE FROM resumes WHERE id = ?", [resume_id])
    await db.commit()
    return cursor.rowcount > 0
