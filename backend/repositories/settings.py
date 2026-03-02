import aiosqlite


async def get_all(db: aiosqlite.Connection) -> dict:
    cursor = await db.execute("SELECT key, value FROM settings")
    rows = await cursor.fetchall()
    return {row["key"]: row["value"] for row in rows}


async def get(db: aiosqlite.Connection, key: str) -> str | None:
    cursor = await db.execute("SELECT value FROM settings WHERE key = ?", [key])
    row = await cursor.fetchone()
    return row["value"] if row else None


async def set_value(db: aiosqlite.Connection, key: str, value: str):
    await db.execute(
        "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = ?",
        [key, value, value],
    )
    await db.commit()


async def set_many(db: aiosqlite.Connection, settings: dict):
    for key, value in settings.items():
        await set_value(db, key, str(value))
