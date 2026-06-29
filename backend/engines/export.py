from fpdf import FPDF
from datetime import datetime

class BIReport(FPDF):
    def header(self):
        self.set_font('helvetica', 'B', 15)
        self.cell(0, 10, 'AI BI ANALYST — EXECUTIVE REPORT', border=False, align='L')
        self.set_font('helvetica', '', 9)
        self.cell(0, 10, f'Generated: {datetime.now().strftime("%Y-%m-%d %H:%M")}', align='R')
        self.ln(20)

    def footer(self):
        self.set_y(-15)
        self.set_font('helvetica', 'I', 8)
        self.cell(0, 10, f'Page {self.page_no()}/{{nb}}', align='C')

import locale

def generate_pdf_report(kpis: dict, insights: str) -> bytes:
    """
    Constructs a professional PDF document from dashboard metrics.
    """
    # Simple Python currency formatter helper
    def fmt_curr(val):
        symbol = kpis.get('currency_code', 'USD')
        # Map symbols for PDF (basic)
        sym_map = {"INR": "₹", "GBP": "£", "EUR": "€", "USD": "$", "JPY": "¥"}
        char = sym_map.get(symbol, "$")
        return f"{char}{val:,.2f}"

    pdf = BIReport()
    pdf.alias_nb_pages()
    pdf.add_page()

    # 1. KPI Summary Section
    pdf.set_font('helvetica', 'B', 12)
    pdf.set_text_color(59, 130, 246) # Blue accent
    pdf.cell(0, 10, 'CORE BUSINESS METRICS', ln=True)
    pdf.set_text_color(0, 0, 0)
    pdf.ln(5)

    pdf.set_font('helvetica', '', 10)
    kpi_data = [
        ['Metric', 'Value'],
        ['Total Revenue', fmt_curr(kpis['total_revenue'])],
        ['Total Orders', f"{kpis['total_orders']:,}"],
        ['Average Order Value', fmt_curr(kpis['average_order_value'])],
        ['Revenue Growth', f"{kpis['revenue_growth_rate']:+.1f}%"],
        ['Top Region', str(kpis['top_region'])],
        ['Top Product', str(kpis['top_product'])]
    ]

    col_width = pdf.epw / 2
    for row in kpi_data:
        for datum in row:
            pdf.cell(col_width, 8, str(datum), border=1)
        pdf.ln()

    pdf.ln(15)

    # 2. Executive Insights Section
    pdf.set_font('helvetica', 'B', 12)
    pdf.set_text_color(59, 130, 246)
    pdf.cell(0, 10, 'AI EXECUTIVE SUMMARY', ln=True)
    pdf.set_text_color(0, 0, 0)
    pdf.ln(5)

    pdf.set_font('times', 'I', 11)
    # Basic markdown cleanup for PDF
    clean_insight = insights.replace('**', '')
    pdf.multi_cell(0, 7, clean_insight)

    pdf.ln(15)

    # 3. Anomaly Report Section (If any)
    if kpis.get('anomalies'):
        pdf.set_font('helvetica', 'B', 12)
        pdf.set_text_color(245, 158, 11) # Amber for risk
        pdf.cell(0, 10, 'RISK & ANOMALY REPORT', ln=True)
        pdf.set_text_color(0, 0, 0)
        pdf.ln(5)

        pdf.set_font('helvetica', '', 9)
        for anomaly in kpis['anomalies']:
            pdf.set_font('helvetica', 'B', 9)
            pdf.cell(0, 6, f"[{anomaly['type'].upper()}] {anomaly['severity'].upper()} SEVERITY", ln=True)
            pdf.set_font('helvetica', '', 9)
            pdf.cell(0, 6, f"Reason: {anomaly['reason']}", ln=True)
            pdf.multi_cell(0, 6, f"Details: {anomaly['details']}")
            pdf.ln(3)

    return pdf.output()