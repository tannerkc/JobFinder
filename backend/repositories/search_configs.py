from datetime import datetime, timezone

import aiosqlite


async def create(db: aiosqlite.Connection, data: dict) -> dict:
    now = datetime.now(timezone.utc).isoformat()
    cursor = await db.execute(
        """INSERT INTO search_configs
        (name, search_term, location, state, distance_miles, job_type, is_remote,
         sites, results_wanted, hours_old, created_at, updated_at, profile_id, experience_level)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        [
            data["name"], data["search_term"], data.get("location"),
            data.get("state"), data.get("distance_miles", 50),
            data.get("job_type"), int(data.get("is_remote", False)),
            data.get("sites", "indeed,linkedin"),
            data.get("results_wanted", 25), data.get("hours_old", 72),
            now, now,
            data.get("profile_id"),
            data.get("experience_level"),
        ],
    )
    await db.commit()
    return await get_by_id(db, cursor.lastrowid)


async def get_all(db: aiosqlite.Connection, profile_id: int | None = None) -> list[dict]:
    if profile_id is not None:
        cursor = await db.execute(
            "SELECT * FROM search_configs WHERE profile_id = ? ORDER BY created_at DESC",
            [profile_id],
        )
    else:
        cursor = await db.execute("SELECT * FROM search_configs ORDER BY created_at DESC")
    rows = await cursor.fetchall()
    return [dict(r) for r in rows]


async def get_by_id(db: aiosqlite.Connection, config_id: int) -> dict | None:
    cursor = await db.execute("SELECT * FROM search_configs WHERE id = ?", [config_id])
    row = await cursor.fetchone()
    return dict(row) if row else None


async def update(db: aiosqlite.Connection, config_id: int, data: dict) -> dict | None:
    fields = []
    values = []
    for key, value in data.items():
        if value is not None:
            if key == "is_remote":
                value = int(value)
            fields.append(f"{key} = ?")
            values.append(value)

    if not fields:
        return await get_by_id(db, config_id)

    fields.append("updated_at = ?")
    values.append(datetime.now(timezone.utc).isoformat())
    values.append(config_id)

    await db.execute(
        f"UPDATE search_configs SET {', '.join(fields)} WHERE id = ?",
        values,
    )
    await db.commit()
    return await get_by_id(db, config_id)


async def delete(db: aiosqlite.Connection, config_id: int, cascade: bool = False) -> bool:
    if cascade:
        await db.execute("DELETE FROM jobs WHERE search_config_id = ?", [config_id])
    else:
        await db.execute("UPDATE jobs SET search_config_id = NULL WHERE search_config_id = ?", [config_id])
    await db.execute("DELETE FROM scan_history WHERE search_config_id = ?", [config_id])
    cursor = await db.execute("DELETE FROM search_configs WHERE id = ?", [config_id])
    await db.commit()
    return cursor.rowcount > 0


async def update_last_scan(db: aiosqlite.Connection, config_id: int):
    now = datetime.now(timezone.utc).isoformat()
    await db.execute(
        "UPDATE search_configs SET last_scan_at = ?, updated_at = ? WHERE id = ?",
        [now, now, config_id],
    )
    await db.commit()
