import aiosqlite


async def create(db: aiosqlite.Connection, name: str, color: str = '#6366f1') -> dict:
    cursor = await db.execute(
        "INSERT INTO profiles (name, color) VALUES (?, ?)",
        [name, color],
    )
    await db.commit()
    return await get_by_id(db, cursor.lastrowid)


async def get_all(db: aiosqlite.Connection) -> list[dict]:
    cursor = await db.execute("SELECT * FROM profiles ORDER BY created_at ASC")
    rows = await cursor.fetchall()
    return [dict(r) for r in rows]


async def get_by_id(db: aiosqlite.Connection, profile_id: int) -> dict | None:
    cursor = await db.execute("SELECT * FROM profiles WHERE id = ?", [profile_id])
    row = await cursor.fetchone()
    return dict(row) if row else None


async def update(db: aiosqlite.Connection, profile_id: int, name: str | None, color: str | None) -> dict | None:
    fields = []
    values = []
    if name is not None:
        fields.append("name = ?")
        values.append(name)
    if color is not None:
        fields.append("color = ?")
        values.append(color)
    if not fields:
        return await get_by_id(db, profile_id)
    fields.append("updated_at = datetime('now')")
    values.append(profile_id)
    await db.execute(f"UPDATE profiles SET {', '.join(fields)} WHERE id = ?", values)
    await db.commit()
    return await get_by_id(db, profile_id)


async def delete(db: aiosqlite.Connection, profile_id: int, reassign_to_id: int | None = None) -> bool:
    target = reassign_to_id  # None means orphan (set to NULL)
    for table in ("search_configs", "resumes", "jobs"):
        await db.execute(
            f"UPDATE {table} SET profile_id = ? WHERE profile_id = ?",
            [target, profile_id],
        )
    cursor = await db.execute("DELETE FROM profiles WHERE id = ?", [profile_id])
    await db.commit()
    return cursor.rowcount > 0


async def count(db: aiosqlite.Connection) -> int:
    cursor = await db.execute("SELECT COUNT(*) FROM profiles")
    return (await cursor.fetchone())[0]
