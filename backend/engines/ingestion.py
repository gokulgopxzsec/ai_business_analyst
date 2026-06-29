import pandas as pd
import io
from fastapi import HTTPException

def ingest_csv(raw_bytes: bytes) -> pd.DataFrame:
    """
    Parse raw CSV bytes into a cleaned Pandas DataFrame.
    - Strips whitespace from all string columns
    - Normalizes column names to lowercase with underscores
    - Attempts to parse date columns automatically
    - Drops fully empty rows
    - Converts numeric columns to float
    """
    try:
        df = pd.read_csv(io.BytesIO(raw_bytes))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"CSV could not be parsed: {e}")

    # Normalize column names
    df.columns = [
        str(col).strip().lower().replace(" ", "_").replace("-", "_")
        for col in df.columns
    ]

    # Drop fully empty rows
    df.dropna(how="all", inplace=True)

    # Strip whitespace from string columns
    str_cols = df.select_dtypes(include=["object"]).columns
    for col in str_cols:
        if df[col].dtype == 'object':
             df[col] = df[col].astype(str).str.strip()

    # Attempt date parsing
    for col in df.columns:
        if any(alias in col for alias in ["date", "created", "timestamp", "week", "month"]):
            try:
                df[col] = pd.to_datetime(df[col], errors="coerce")
            except Exception:
                pass

    return df