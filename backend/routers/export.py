from fastapi import APIRouter, Response
from pydantic import BaseModel
from state.session import get_session
from engines.analytics import compute_kpis
from engines.export import generate_pdf_report

router = APIRouter()

class ExportRequest(BaseModel):
    session_id: str
    insight_text: str

@router.post("/api/export/pdf")
async def export_pdf(req: ExportRequest):
    df = get_session(req.session_id)
    kpis = await compute_kpis(df)
    
    pdf_bytes = generate_pdf_report(kpis, req.insight_text)
    
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": "attachment; filename=AI_BI_Report.pdf"
        }
    )