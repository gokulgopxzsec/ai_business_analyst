from fastapi import APIRouter, UploadFile, File
from models.schemas import UploadResponse
from engines.ingestion import ingest_csv
from state.session import create_session

router = APIRouter()

@router.post("/api/upload", response_model=UploadResponse)
async def upload_csv(file: UploadFile = File(...)):
    raw_bytes = await file.read()
    df = ingest_csv(raw_bytes)
    session_id = create_session(df)
    
    # Generate preview
    # Fill NaN/NaT with empty strings or nulls for JSON serialization safety
    preview_df = df.head(5).fillna("")
    preview = preview_df.to_dict('records')
        
    return UploadResponse(
        session_id=session_id,
        rows=len(df),
        columns=list(df.columns),
        preview=preview
    )