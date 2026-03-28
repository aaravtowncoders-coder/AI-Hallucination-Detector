import sqlite3
import json
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "truthlens.db")


def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_connection()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS analyses (
            id TEXT PRIMARY KEY,
            input_text TEXT NOT NULL,
            result_json TEXT NOT NULL,
            score REAL NOT NULL,
            created_at TEXT NOT NULL
        )
    """)
    conn.commit()
    conn.close()


def save_analysis(analysis_id: str, input_text: str, result: dict, score: float, created_at: str):
    conn = get_connection()
    conn.execute(
        "INSERT INTO analyses (id, input_text, result_json, score, created_at) VALUES (?, ?, ?, ?, ?)",
        (analysis_id, input_text, json.dumps(result), score, created_at),
    )
    conn.commit()
    conn.close()


def get_history():
    conn = get_connection()
    rows = conn.execute(
        "SELECT id, input_text, score, created_at, result_json FROM analyses ORDER BY created_at DESC"
    ).fetchall()
    conn.close()
    items = []
    for row in rows:
        result = json.loads(row["result_json"])
        items.append({
            "id": row["id"],
            "input_preview": row["input_text"][:100] + ("..." if len(row["input_text"]) > 100 else ""),
            "score": row["score"],
            "verdict": result.get("verdict", ""),
            "claim_count": len(result.get("claims", [])),
            "created_at": row["created_at"],
        })
    return items


def get_analysis(analysis_id: str):
    conn = get_connection()
    row = conn.execute(
        "SELECT * FROM analyses WHERE id = ?", (analysis_id,)
    ).fetchone()
    conn.close()
    if row is None:
        return None
    return json.loads(row["result_json"])


def delete_analysis(analysis_id: str) -> bool:
    conn = get_connection()
    cursor = conn.execute("DELETE FROM analyses WHERE id = ?", (analysis_id,))
    conn.commit()
    conn.close()
    return cursor.rowcount > 0


def clear_all():
    conn = get_connection()
    conn.execute("DELETE FROM analyses")
    conn.commit()
    conn.close()
