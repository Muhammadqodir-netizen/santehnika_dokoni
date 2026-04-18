from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from io import BytesIO
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet
from app.core.database import get_db
from app.core.deps import get_current_user
from app.services.transaction_service import get_transaction

router = APIRouter(prefix="/api/pdf", tags=["pdf"])

@router.get("/transaction/{txn_id}")
def generate_pdf(txn_id: int, db: Session = Depends(get_db), _=Depends(get_current_user)):
    txn = get_transaction(db, txn_id)
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4)
    styles = getSampleStyleSheet()
    elements = []

    title = "RECEIPT" if txn.type == "shop_sale" else "INVOICE"
    elements.append(Paragraph(f"{title} #{txn.id}", styles["Title"]))
    elements.append(Spacer(1, 12))

    if txn.project:
        elements.append(Paragraph(f"Project: {txn.project.name} | Owner: {txn.project.owner}", styles["Normal"]))
    if txn.supplier:
        elements.append(Paragraph(f"Supplier: {txn.supplier.name}", styles["Normal"]))
    elements.append(Paragraph(f"Date: {txn.created_at.strftime('%Y-%m-%d %H:%M')}", styles["Normal"]))
    elements.append(Spacer(1, 12))

    table_data = [["#", "Product", "Size", "Qty", "Unit", "Price", "Total"]]
    for i, item in enumerate(txn.items, 1):
        name = item.custom_name or (item.product.name if item.product else "-")
        table_data.append([
            str(i), name, item.size or "-",
            str(item.quantity), item.unit,
            f"{item.price:,.0f}", f"{item.total:,.0f}"
        ])
    table_data.append(["", "", "", "", "", "TOTAL", f"{txn.total_amount:,.0f}"])

    t = Table(table_data, colWidths=[25, 150, 60, 40, 40, 70, 80])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.grey),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.whitesmoke),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("ROWBACKGROUNDS", (0, 1), (-1, -2), [colors.white, colors.lightgrey]),
        ("FONTNAME", (0, -1), (-1, -1), "Helvetica-Bold"),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.black),
        ("ALIGN", (3, 0), (-1, -1), "RIGHT"),
    ]))
    elements.append(t)
    doc.build(elements)
    buffer.seek(0)
    return StreamingResponse(buffer, media_type="application/pdf",
                             headers={"Content-Disposition": f"attachment; filename=txn_{txn_id}.pdf"})
