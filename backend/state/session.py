import pandas as pd
from uuid import uuid4
from fastapi import HTTPException

_sessions: dict[str, pd.DataFrame] = {}

def create_session(df: pd.DataFrame) -> str:
    session_id = str(uuid4())
    _sessions[session_id] = df
    return session_id

def get_session(session_id: str) -> pd.DataFrame:
    if session_id not in _sessions:
        raise HTTPException(status_code=404, detail=f"Session '{session_id}' not found. Please re-upload your CSV.")
    return _sessions[session_id]

def delete_session(session_id: str) -> None:
    _sessions.pop(session_id, None)

def list_sessions() -> list[str]:
    return list(_sessions.keys())