"""
PDF Generator for Royal Builder documents:
- Quotation, Tax Invoice, Payment Voucher, Receipt Voucher, LH (Labour Hire)
Uses reportlab to match company branding (gold/black theme, RBI logo header/footer)
"""
import os
from datetime import date
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas
from reportlab.platypus import Table, TableStyle

OUTPUT_DIR = "generated_docs"
os.makedirs(OUTPUT_DIR, exist_ok=True)

GOLD  = colors.HexColor("#C9A84C")
BLACK = colors.black
WHITE = colors.white
LIGHT = colors.HexColor("#F5F0E8")

W, H = A4  # 595, 842

def _draw_header(c: canvas.Canvas, title: str):
    """Company header with logo area and gold styling"""
    # Gold top bar
    c.setFillColor(GOLD)
    c.rect(0, H - 55*mm, W, 55*mm, fill=1, stroke=0)

    # Company name
    c.setFillColor(WHITE)
    c.setFont("Helvetica-Bold", 10)
    c.drawString(60*mm, H - 20*mm, "THE ROYAL BUILDER GENERAL CONTRACTING L.L.C - S.P.C")
    c.setFont("Helvetica", 8)
    c.drawString(60*mm, H - 28*mm, "ذي رويال بيلدر للمقاولات العامة - ذ.م.م - ش.ش. و")

    # Document title
    c.setFillColor(BLACK)
    c.setFont("Helvetica-Bold", 18)
    c.drawCentredString(W/2, H - 70*mm, title)

def _draw_footer(c: canvas.Canvas):
    """Footer with contact info"""
    c.setFillColor(GOLD)
    c.rect(0, 0, W, 18*mm, fill=1, stroke=0)
    c.setFillColor(WHITE)
    c.setFont("Helvetica", 7)
    c.drawCentredString(W/2, 10*mm,
        "+971 55 499 7178  |  royalbuilderdxb@gmail.com  |  Office 134, M-37 Musafah Abu Dhabi  |  Office 101, Zalfa Building, Garhoud, Dubai")

def _draw_info_row(c: canvas.Canvas, y: float, label: str, value: str, x=25*mm):
    c.setFont("Helvetica-Bold", 8)
    c.setFillColor(BLACK)
    c.drawString(x, y, f"{label}:")
    c.setFont("Helvetica", 8)
    c.drawString(x + 40*mm, y, str(value))

def _new_doc_number(doc_type: str) -> str:
    import random
    prefix = {"quotation": "QT", "invoice": "INV", "payment_voucher": "PV",
              "receipt_voucher": "RV", "lh": "LH"}.get(doc_type, "DOC")
    return f"{prefix}-{date.today().strftime('%Y%m')}-{random.randint(1000,9999)}"

def generate_quotation(data: dict) -> str:
    doc_number = _new_doc_number("quotation")
    path = os.path.join(OUTPUT_DIR, f"{doc_number}.pdf")
    c = canvas.Canvas(path, pagesize=A4)

    _draw_header(c, "QUOTATION")
    _draw_footer(c)

    y = H - 80*mm
    _draw_info_row(c, y,      "Bill To",     data.get("customer_name", ""))
    _draw_info_row(c, y-8*mm, "Date",        str(data.get("date", date.today())), x=350)
    _draw_info_row(c, y-14*mm,"Invoice No",  doc_number, x=350)

    # Table
    table_data = [["SL No.", "Description", "Amount (AED)"]]
    items = data.get("items", [{"desc": data.get("description",""), "amount": data.get("amount",0)}])
    for i, item in enumerate(items, 1):
        table_data.append([str(i), item.get("desc",""), f"{item.get('amount',0):,.2f}"])
    table_data.append(["", "Sub Total", f"{data.get('amount',0):,.2f}"])

    t = Table(table_data, colWidths=[20*mm, 110*mm, 45*mm])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,0), GOLD),
        ("TEXTCOLOR",  (0,0), (-1,0), WHITE),
        ("FONTNAME",   (0,0), (-1,0), "Helvetica-Bold"),
        ("FONTSIZE",   (0,0), (-1,-1), 8),
        ("GRID",       (0,0), (-1,-1), 0.5, colors.grey),
        ("ROWBACKGROUNDS", (0,1), (-1,-2), [WHITE, LIGHT]),
        ("BACKGROUND", (0,-1), (-1,-1), LIGHT),
        ("FONTNAME",   (0,-1), (-1,-1), "Helvetica-Bold"),
    ]))
    t.wrapOn(c, W, H)
    t.drawOn(c, 25*mm, y - 80*mm)

    c.save()
    return path


def generate_invoice(data: dict) -> str:
    doc_number = _new_doc_number("invoice")
    path = os.path.join(OUTPUT_DIR, f"{doc_number}.pdf")
    c = canvas.Canvas(path, pagesize=A4)

    _draw_header(c, "TAX INVOICE")
    _draw_footer(c)

    y = H - 80*mm
    _draw_info_row(c, y,         "Customer",    data.get("customer_name",""))
    _draw_info_row(c, y-8*mm,    "Bill To",     data.get("address",""))
    _draw_info_row(c, y-16*mm,   "Phone",       data.get("phone",""))
    _draw_info_row(c, y,         "Invoice No",  doc_number, x=320)
    _draw_info_row(c, y-8*mm,    "Date",        str(data.get("date", date.today())), x=320)
    _draw_info_row(c, y-16*mm,   "TRN No",      data.get("trn",""), x=320)

    amount   = data.get("amount", 0)
    vat      = data.get("vat_amount", amount * 0.05)
    total    = amount + vat

    table_data = [["Sl.", "Description", "Qty", "Rate", "VAT%", "Amount", "VAT(AED)", "Total"]]
    table_data.append(["1", data.get("description",""), "1", f"{amount:,.2f}",
                        "5%", f"{amount:,.2f}", f"{vat:,.2f}", f"{total:,.2f}"])
    table_data.append(["", "", "", "", "", "Total", f"{vat:,.2f}", f"{total:,.2f}"])

    t = Table(table_data, colWidths=[10*mm, 60*mm, 15*mm, 22*mm, 15*mm, 22*mm, 22*mm, 22*mm])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,0), GOLD),
        ("TEXTCOLOR",  (0,0), (-1,0), WHITE),
        ("FONTNAME",   (0,0), (-1,0), "Helvetica-Bold"),
        ("FONTSIZE",   (0,0), (-1,-1), 7),
        ("GRID",       (0,0), (-1,-1), 0.4, colors.grey),
        ("BACKGROUND", (0,-1), (-1,-1), LIGHT),
        ("FONTNAME",   (0,-1), (-1,-1), "Helvetica-Bold"),
    ]))
    t.wrapOn(c, W, H)
    t.drawOn(c, 15*mm, y - 85*mm)

    c.save()
    return path


GENERATORS = {
    "quotation": generate_quotation,
    "invoice": generate_invoice,
}

def generate_document(doc_type: str, data: dict) -> str:
    generator = GENERATORS.get(doc_type)
    if not generator:
        raise ValueError(f"Unknown doc_type: {doc_type}")
    return generator(data)
