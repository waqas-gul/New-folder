"""
PDF Generator for Royal Builder Tax Invoices.
Uses reportlab with gold/black theme.
"""
import os
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas
from reportlab.platypus import Table, TableStyle

OUTPUT_DIR = "generated_docs"
os.makedirs(OUTPUT_DIR, exist_ok=True)

GOLD = colors.HexColor("#C9A84C")
BLACK = colors.black
WHITE = colors.white
LIGHT = colors.HexColor("#F5F0E8")

W, H = A4


def _draw_footer(c: canvas.Canvas):
    c.setFillColor(GOLD)
    c.rect(0, 0, W, 18*mm, fill=1, stroke=0)
    c.setFillColor(WHITE)
    c.setFont("Helvetica", 7)
    c.drawCentredString(W/2, 10*mm,
        "+971 55 499 7178  |  royalbuilderdxb@gmail.com  |  Office 134, M-37 Musafah Abu Dhabi  |  Office 101, Zalfa Building, Garhoud, Dubai")


def _draw_label_value(c: canvas.Canvas, y: float, label: str, value: str, x: float):
    c.setFont("Helvetica-Bold", 7)
    c.setFillColor(BLACK)
    c.drawString(x, y, f"{label}:")
    c.setFont("Helvetica", 7)
    c.drawString(x + 35*mm, y, (value or "")[:50])


def generate_tax_invoice_pdf(invoice) -> str:
    """Generate Tax Invoice PDF from Invoice ORM (IRBI template style)."""
    path = os.path.join(OUTPUT_DIR, f"{invoice.invoice_no}.pdf")
    c = canvas.Canvas(path, pagesize=A4)
    c.setFillColor(GOLD)
    c.rect(0, H - 55*mm, W, 55*mm, fill=1, stroke=0)
    c.setFillColor(WHITE)
    c.setFont("Helvetica-Bold", 10)
    c.drawString(60*mm, H - 20*mm, "THE ROYAL BUILDER GENERAL CONTRACTING L.L.C - S.P.C")
    c.setFont("Helvetica", 8)
    c.drawString(60*mm, H - 28*mm, "ذي رويال بيلدر للمقاولات العامة - ذ.م.م - ش.ش. و")
    c.setFillColor(BLACK)
    c.setFont("Helvetica-Bold", 16)
    c.drawCentredString(W/2, H - 70*mm, "TAX INVOICE")
    c.setFont("Helvetica", 8)
    c.drawRightString(W - 25*mm, H - 72*mm, f"TRN No: {invoice.trn_no or '-'}")

    y = H - 82*mm
    x_left, x_right = 25*mm, 105*mm
    _draw_label_value(c, y, "Customer Name", invoice.customer_name, x_left)
    _draw_label_value(c, y - 5*mm, "Bill To Address", invoice.bill_to_address or "", x_left)
    _draw_label_value(c, y - 10*mm, "Customer Tax Reg No", invoice.customer_trn_no or "", x_left)
    _draw_label_value(c, y - 15*mm, "Phone", invoice.phone or "", x_left)
    _draw_label_value(c, y - 20*mm, "Fax", invoice.fax or "", x_left)
    _draw_label_value(c, y - 25*mm, "Contact Person", invoice.contact_person or "", x_left)
    _draw_label_value(c, y - 30*mm, "Project Number", invoice.project_number or "", x_left)
    _draw_label_value(c, y, "Invoice No", invoice.invoice_no, x_right)
    _draw_label_value(c, y - 5*mm, "Invoice Date", str(invoice.invoice_date), x_right)
    _draw_label_value(c, y - 10*mm, "Currency", invoice.currency or "AED", x_right)

    table_data = [["Sl.No.", "Description of Goods", "Qty", "Rate", "Per", "VAT %", "Amount", "VAT (AED)", "Total (Incl VAT)"]]
    for it in sorted(invoice.items, key=lambda x: x.s_no):
        table_data.append([
            str(it.s_no), (it.description or "")[:30], f"{it.quantity}", f"{it.rate:,.2f}",
            it.per or "Unit", f"{it.vat_percent}", f"{it.amount:,.2f}", f"{it.vat_amount:,.2f}", f"{it.total:,.2f}",
        ])
    table_data.append(["", "", "", "", "", "Total", f"{invoice.subtotal:,.2f}", f"{invoice.vat_total:,.2f}", f"{invoice.total_incl_vat:,.2f}"])

    col_widths = [12*mm, 50*mm, 12*mm, 18*mm, 12*mm, 12*mm, 22*mm, 22*mm, 26*mm]
    t = Table(table_data, colWidths=col_widths)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,0), GOLD),
        ("TEXTCOLOR", (0,0), (-1,0), WHITE),
        ("FONTNAME", (0,0), (-1,0), "Helvetica-Bold"),
        ("FONTSIZE", (0,0), (-1,-1), 6),
        ("GRID", (0,0), (-1,-1), 0.3, colors.grey),
        ("BACKGROUND", (0,-1), (-1,-1), LIGHT),
        ("FONTNAME", (0,-1), (-1,-1), "Helvetica-Bold"),
    ]))
    t.wrapOn(c, W, H)
    table_y = y - 45*mm
    t.drawOn(c, 15*mm, table_y)

    tot_y = table_y - 20*mm
    c.setFont("Helvetica", 8)
    c.drawString(25*mm, tot_y, f"Total amount in Words: {invoice.amount_in_words or '-'}")
    c.drawString(25*mm, tot_y - 6*mm, f"Total Amount (Including VAT): {invoice.currency or 'AED'} {invoice.total_incl_vat:,.2f}")

    foot_y = tot_y - 20*mm
    c.setFont("Helvetica-Bold", 7)
    c.drawString(25*mm, foot_y, "Payment Terms:")
    c.setFont("Helvetica", 7)
    c.drawString(25*mm, foot_y - 5*mm, (invoice.payment_terms or "")[:60])
    c.drawString(25*mm, foot_y - 12*mm, "Remarks:")
    c.drawString(25*mm, foot_y - 17*mm, (invoice.remarks or "")[:60])
    c.drawString(25*mm, foot_y - 24*mm, f"Prepared By: {invoice.prepared_by or '-'}")
    c.drawString(110*mm, foot_y, f"Receivers Name: {invoice.receivers_name or '-'}")
    c.drawString(110*mm, foot_y - 8*mm, f"Receivers Sign & Date: {invoice.receivers_sign_date or '-'}")
    c.drawString(110*mm, foot_y - 16*mm, f"Authorized By: {invoice.authorized_by or '-'}")

    _draw_footer(c)
    c.save()
    return path


def generate_quotation_pdf(quotation) -> str:
    """Generate Quotation PDF from Quotation ORM (IRBI template style)."""
    path = os.path.join(OUTPUT_DIR, f"{quotation.quotation_no}.pdf")
    c = canvas.Canvas(path, pagesize=A4)
    c.setFillColor(GOLD)
    c.rect(0, H - 55*mm, W, 55*mm, fill=1, stroke=0)
    c.setFillColor(WHITE)
    c.setFont("Helvetica-Bold", 10)
    c.drawString(60*mm, H - 20*mm, "THE ROYAL BUILDER GENERAL CONTRACTING L.L.C - S.P.C")
    c.setFont("Helvetica", 8)
    c.drawString(60*mm, H - 28*mm, "ذي رويال بيلدر للمقاولات العامة - ذ.م.م - ش.ش. و")
    c.setFillColor(BLACK)
    c.setFont("Helvetica-Bold", 16)
    c.drawCentredString(W/2, H - 70*mm, "QUOTATION")

    y = H - 82*mm
    x_left, x_right = 25*mm, 105*mm
    _draw_label_value(c, y, "Bill To", quotation.bill_to or "", x_left)
    _draw_label_value(c, y - 5*mm, "Date", str(quotation.date), x_right)
    _draw_label_value(c, y - 10*mm, "Invoice No", quotation.invoice_reference_no or "", x_right)
    _draw_label_value(c, y - 15*mm, "To", quotation.to_person or "", x_right)

    table_data = [["SL No.", "Description", "Amount in AED"]]
    for it in sorted(quotation.items, key=lambda x: x.s_no):
        table_data.append([str(it.s_no), (it.description or "")[:50], f"{it.amount:,.2f}"])
    table_data.append(["", "Sub Total", f"{quotation.subtotal:,.2f}"])

    col_widths = [20*mm, 110*mm, 45*mm]
    t = Table(table_data, colWidths=col_widths)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,0), BLACK),
        ("TEXTCOLOR", (0,0), (-1,0), WHITE),
        ("FONTNAME", (0,0), (-1,0), "Helvetica-Bold"),
        ("FONTSIZE", (0,0), (-1,-1), 8),
        ("GRID", (0,0), (-1,-1), 0.3, colors.grey),
        ("BACKGROUND", (0,-1), (-1,-1), LIGHT),
        ("FONTNAME", (0,-1), (-1,-1), "Helvetica-Bold"),
    ]))
    t.wrapOn(c, W, H)
    table_y = y - 45*mm
    t.drawOn(c, 25*mm, table_y)

    tot_y = table_y - 25*mm
    c.setFont("Helvetica", 8)
    c.drawString(25*mm, tot_y, f"Amount In Words: {quotation.amount_in_words or '-'}")
    c.drawString(25*mm, tot_y - 8*mm, f"Sub Total: {quotation.currency or 'AED'} {quotation.subtotal:,.2f}")

    foot_y = tot_y - 25*mm
    c.setFont("Helvetica-Bold", 7)
    c.drawString(25*mm, foot_y, "Receiver's Sign:")
    c.setFont("Helvetica", 7)
    c.drawString(25*mm, foot_y - 5*mm, (quotation.receiver_sign or "")[:40])
    c.drawString(110*mm, foot_y, "For Company Sign:")
    c.drawString(110*mm, foot_y - 5*mm, (quotation.company_sign or "")[:40])

    _draw_footer(c)
    c.save()
    return path


def _reshape_arabic(text: str) -> str:
    """Reshape Arabic text for proper RTL display."""
    try:
        import arabic_reshaper
        from bidi.algorithm import get_display
        reshaped = arabic_reshaper.reshape(text or "")
        return get_display(reshaped)
    except Exception:
        return text or ""


def generate_payment_voucher_pdf(pv) -> str:
    """Generate Payment Voucher PDF (bilingual Arabic/English, IRBI template)."""
    path = os.path.join(OUTPUT_DIR, f"{pv.voucher_no}.pdf")
    c = canvas.Canvas(path, pagesize=A4)
    c.setTitle("Payment Voucher")

    # Header - gold bar with company name
    c.setFillColor(GOLD)
    c.rect(0, H - 45*mm, W, 45*mm, fill=1, stroke=0)
    c.setFillColor(WHITE)
    c.setFont("Helvetica-Bold", 11)
    c.drawString(25*mm, H - 18*mm, "THE ROYAL BUILDER GENERAL CONTRACTING L.L.C S.P.C")
    c.setFont("Helvetica", 9)
    ar_name = _reshape_arabic("ذي رويال بيلدر للمقاولات العامة - ذ.م.م - ش.ش. و")
    c.drawString(25*mm, H - 26*mm, ar_name[:60] if ar_name else "Royal Builder")
    c.setFont("Helvetica", 7)
    c.drawString(W - 70*mm, H - 15*mm, "+971 55 499 7178")
    c.drawString(W - 70*mm, H - 21*mm, "royalbuilderdxb@gmail.com")
    c.drawString(W - 70*mm, H - 27*mm, "Office 134-M-37 Musafah Abu Dhabi")
    c.drawString(W - 70*mm, H - 33*mm, "Office 101-Zalfa Building-Garhoud-Dubai")

    # Amount boxes (Dhs / Fils) - left
    c.setFillColor(BLACK)
    c.setFont("Helvetica", 8)
    c.drawString(25*mm, H - 58*mm, "Dhs")
    c.drawString(45*mm, H - 58*mm, "Fils")
    c.rect(25*mm, H - 65*mm, 18*mm, 6*mm)
    c.rect(45*mm, H - 65*mm, 18*mm, 6*mm)
    c.drawString(27*mm, H - 63*mm, str(pv.amount_dhs))
    c.drawString(47*mm, H - 63*mm, str(pv.amount_fils).zfill(2))

    # Title - center
    c.setFont("Helvetica-Bold", 14)
    ar_title = _reshape_arabic("سند صرف")
    c.drawCentredString(W/2, H - 58*mm, ar_title if ar_title else "Payment Voucher")
    c.setFont("Helvetica-Bold", 12)
    c.drawCentredString(W/2, H - 65*mm, "PAYMENT VOUCHER")

    # No. and Date - right
    c.setFont("Helvetica", 9)
    c.drawString(W - 55*mm, H - 55*mm, f"No. {pv.voucher_no}")
    c.drawString(W - 55*mm, H - 62*mm, f"Date: {pv.date}")
    ar_date = _reshape_arabic("التاريخ")
    c.drawString(W - 55*mm, H - 68*mm, f"{ar_date}: {pv.date}" if ar_date else f"Date: {pv.date}")

    y = H - 82*mm
    c.setFont("Helvetica", 9)
    c.drawString(25*mm, y, "Paid to Mr./M/s.")
    c.drawString(25*mm, y - 2*mm, (pv.paid_to or "")[:50])
    ar_paid = _reshape_arabic("المدفوع الى السيد / السادة")
    if ar_paid:
        c.drawRightString(W - 25*mm, y, ar_paid[:30])

    y -= 12*mm
    c.drawString(25*mm, y, "The Sum of Dhs.")
    c.drawString(25*mm, y - 2*mm, (pv.amount_in_words or "")[:60])
    ar_sum = _reshape_arabic("مبلغ قدره درهم")
    if ar_sum:
        c.drawRightString(W - 25*mm, y, ar_sum[:25])

    y -= 12*mm
    c.drawString(25*mm, y, f"Cash/Cheque No: {pv.cash_or_cheque_no or '______'}")
    c.drawString(25*mm, y - 6*mm, f"Bank: {pv.bank_name or '______'}")
    c.drawString(90*mm, y - 6*mm, f"Dated: {pv.bank_date or '______'}")
    ar_cash = _reshape_arabic("نقداً / شيك رقم")
    if ar_cash:
        c.drawRightString(W - 25*mm, y, ar_cash[:20])

    y -= 14*mm
    c.drawString(25*mm, y, "Being:")
    c.drawString(25*mm, y - 2*mm, (pv.being or "")[:80])
    ar_being = _reshape_arabic("وذلك عن")
    if ar_being:
        c.drawRightString(W - 25*mm, y, ar_being[:15])

    y -= 25*mm
    c.drawString(25*mm, y, "Receiver's Sign.")
    c.drawString(25*mm, y - 2*mm, (pv.receiver_signature or "")[:30])
    ar_recv = _reshape_arabic("توقيع المستلم")
    if ar_recv:
        c.drawString(25*mm, y - 8*mm, ar_recv[:20])
    c.drawString(110*mm, y, "Signature.")
    c.drawString(110*mm, y - 2*mm, (pv.accountant_signature or "")[:30])
    ar_acc = _reshape_arabic("المحاسب")
    if ar_acc:
        c.drawString(110*mm, y - 8*mm, ar_acc[:15])

    _draw_footer(c)
    c.save()
    return path
