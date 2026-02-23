"""
PDF Generator for Royal Builder documents.
A4 layout (210mm x 297mm) matching original design.
Arabic text uses embedded font (Noto Sans Arabic, Amiri, or Arial fallback).
"""
import os
from pathlib import Path
from io import BytesIO
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas
from reportlab.platypus import Table, TableStyle

_BACKEND_DIR = Path(__file__).resolve().parent.parent.parent
OUTPUT_DIR = str(_BACKEND_DIR / "generated_docs")
os.makedirs(OUTPUT_DIR, exist_ok=True)
LETTERHEAD_PATH = _BACKEND_DIR / "assets" / "letterhead.jpg"
FONTS_DIR = _BACKEND_DIR / "assets" / "fonts"

# Arabic font name - set after registration
_ARABIC_FONT = None


# ReportLab 4.4+ native RTL (HarfBuzz + rlbidi) - use when available
_RTL_SUPPORT = None
_FRESH_TTFONT = None


def _check_rtl_support() -> bool:
    """Check if ReportLab native RTL (rlbidi + uharfbuzz) is available."""
    global _RTL_SUPPORT
    if _RTL_SUPPORT is not None:
        return _RTL_SUPPORT
    try:
        from reportlab.pdfgen.textobject import rtlSupport
        from reportlab.pdfbase.ttfonts import uharfbuzz
        _RTL_SUPPORT = bool(rtlSupport and uharfbuzz)
    except Exception:
        _RTL_SUPPORT = False
    return _RTL_SUPPORT


def _register_arabic_font() -> str | None:
    """Register ONE proper Arabic TTF. Prefer shapable (HarfBuzz) when RTL support available."""
    global _ARABIC_FONT
    if _ARABIC_FONT:
        return _ARABIC_FONT
    try:
        from reportlab.pdfbase import pdfmetrics
        from reportlab.pdfbase.ttfonts import TTFont

        # Prefer shapable font for ReportLab 4.4+ native RTL
        try:
            from reportlab.pdfbase.ttfonts import freshTTFont
            _fresh = freshTTFont
        except ImportError:
            _fresh = None

        def _register(name: str, path: Path, shapable: bool = False) -> bool:
            try:
                if shapable and _fresh is not None:
                    pdfmetrics.registerFont(_fresh(name, str(path), shapable=True))
                else:
                    pdfmetrics.registerFont(TTFont(name, str(path)))
                return True
            except Exception:
                return False

        # 1) Prefer Amiri or Noto from assets/fonts
        for path in [
            FONTS_DIR / "Amiri-Regular.ttf",
            FONTS_DIR / "NotoNaskhArabic-Regular.ttf",
            FONTS_DIR / "NotoSansArabic-Regular.ttf",
            FONTS_DIR / "NotoSansArabic.ttf",
        ]:
            if path.exists():
                name = "ArabicFont"
                if _check_rtl_support() and _register(name, path, shapable=True):
                    _ARABIC_FONT = name
                    return name
                if _register(name, path):
                    _ARABIC_FONT = name
                    return name

        # 2) Fallback: Windows Arial
        import platform
        if platform.system() == "Windows":
            arial_path = Path(r"C:\Windows\Fonts\arial.ttf")
            if arial_path.exists():
                name = "ArabicFont"
                if _check_rtl_support() and _register(name, arial_path, shapable=True):
                    _ARABIC_FONT = name
                    return name
                if _register(name, arial_path):
                    _ARABIC_FONT = name
                    return name
    except Exception:
        pass
    return None


# Register on import
_register_arabic_font()

# A4 fixed size
W, H = A4  # 210mm x 297mm

# Layout: top 120px ≈ 32mm, left/right 40px ≈ 11mm
MARGIN_TOP = 32 * mm
MARGIN_SIDE = 11 * mm
CONTENT_TOP = H - MARGIN_TOP
CONTENT_LEFT = MARGIN_SIDE
CONTENT_RIGHT = W - MARGIN_SIDE
CONTENT_WIDTH = W - 2 * MARGIN_SIDE

# Colors
BLACK = colors.black
WHITE = colors.white
LIGHT_GREY = colors.HexColor("#E8E8E8")
GREY_BORDER = colors.HexColor("#999999")
GOLD = colors.HexColor("#C8A146")

# Watermark: opacity 0.12, lower, behind content
WATERMARK_OPACITY = 0.12
WATERMARK_SIZE = 52 * mm
WATERMARK_Y_OFFSET = -24 * mm  # Lower than center, no overlap with totals


def _draw_letterhead_background(c: canvas.Canvas) -> bool:
    if not LETTERHEAD_PATH.exists():
        return False
    c.drawImage(str(LETTERHEAD_PATH), 0, 0, width=W, height=H)
    return True


def _draw_watermark(c: canvas.Canvas):
    """RB logo watermark: opacity 0.12, smaller, slightly lower, does not overlap totals."""
    if not LETTERHEAD_PATH.exists():
        return
    try:
        from PIL import Image
        img = Image.open(LETTERHEAD_PATH).convert("RGBA")
        iw, ih = img.size
        crop_size = min(iw, ih) // 2
        left = (iw - crop_size) // 2
        top = (ih - crop_size) // 2
        crop = img.crop((left, top, left + crop_size, top + crop_size))
        crop = crop.resize((int(WATERMARK_SIZE * 2), int(WATERMARK_SIZE * 2)))
        data = crop.getdata()
        new_data = [(r, g, b, int(255 * WATERMARK_OPACITY)) for r, g, b, a in data]
        crop.putdata(new_data)
        buf = BytesIO()
        crop.save(buf, format="PNG")
        buf.seek(0)
        x = (W - WATERMARK_SIZE) / 2
        y = (H - WATERMARK_SIZE) / 2 + WATERMARK_Y_OFFSET
        c.drawImage(buf, x, y, width=WATERMARK_SIZE, height=WATERMARK_SIZE, mask="auto")
    except Exception:
        pass


def _draw_label_value(c: canvas.Canvas, y: float, label: str, value: str, x: float, label_width: float = 40 * mm, max_val_len: int = 55):
    """Draw label : value. label_width = fixed width for label+colon so colons align; label right-aligned."""
    c.setFont("Helvetica-Bold", 8)
    c.setFillColor(BLACK)
    lbl = f"{label} :"
    c.drawRightString(x + label_width, y, lbl)
    c.setFont("Helvetica", 8)
    c.drawString(x + label_width + 1 * mm, y, (value or "-")[:max_val_len])


def _draw_label_value_left(c: canvas.Canvas, y: float, label: str, value: str, x: float, label_width: float, max_val_len: int = 55):
    """Draw label : value with label left-aligned at x (all labels start from same left margin)."""
    c.setFont("Helvetica-Bold", 8)
    c.setFillColor(BLACK)
    c.drawString(x, y, f"{label} :")
    c.setFont("Helvetica", 8)
    c.drawString(x + label_width, y, (value or "-")[:max_val_len])


# Quotation-specific: watermark opacity/size
QUOTATION_WATERMARK_OPACITY = 0.13
QUOTATION_WATERMARK_SIZE = 60 * mm


def _draw_quotation_watermark(c: canvas.Canvas, box_left: float, box_bottom: float, box_width: float, box_height: float):
    """Draw RB logo watermark centered inside quotation content box."""
    if not LETTERHEAD_PATH.exists():
        return
    try:
        from PIL import Image
        img = Image.open(LETTERHEAD_PATH).convert("RGBA")
        iw, ih = img.size
        crop_size = min(iw, ih) // 2
        left = (iw - crop_size) // 2
        top = (ih - crop_size) // 2
        crop = img.crop((left, top, left + crop_size, top + crop_size))
        crop = crop.resize((int(QUOTATION_WATERMARK_SIZE * 2), int(QUOTATION_WATERMARK_SIZE * 2)))
        data = crop.getdata()
        new_data = [(r, g, b, int(255 * QUOTATION_WATERMARK_OPACITY)) for r, g, b, a in data]
        crop.putdata(new_data)
        buf = BytesIO()
        crop.save(buf, format="PNG")
        buf.seek(0)
        x = box_left + (box_width - QUOTATION_WATERMARK_SIZE) / 2
        y = box_bottom + (box_height - QUOTATION_WATERMARK_SIZE) / 2
        c.drawImage(buf, x, y, width=QUOTATION_WATERMARK_SIZE, height=QUOTATION_WATERMARK_SIZE, mask="auto")
    except Exception:
        pass


def _draw_dotted_line(c: canvas.Canvas, x1: float, y: float, x2: float):
    """Draw dotted horizontal line."""
    c.setDash(2, 2)
    c.setStrokeColor(BLACK)
    c.setLineWidth(0.5)
    c.line(x1, y, x2, y)
    c.setDash()


def _table_style_quotation():
    """Quotation table: BLACK header, white text, strong borders."""
    return TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), BLACK),
        ("TEXTCOLOR", (0, 0), (-1, 0), WHITE),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("ALIGN", (0, 0), (0, -1), "CENTER"),
        ("ALIGN", (1, 0), (1, -1), "LEFT"),
        ("ALIGN", (2, 0), (2, -1), "RIGHT"),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("GRID", (0, 0), (-1, -1), 0.5, BLACK),
        ("TOPPADDING", (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ("BACKGROUND", (0, -1), (-1, -1), LIGHT_GREY),
        ("FONTNAME", (0, -1), (-1, -1), "Helvetica-Bold"),
        ("LINEABOVE", (0, -1), (-1, -1), 0.5, BLACK),
    ])


def _invoice_table_style():
    """Invoice table: light grey header, 6-8px padding, numeric columns right-aligned."""
    pad = 7  # ~6-8px
    return TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), LIGHT_GREY),
        ("TEXTCOLOR", (0, 0), (-1, 0), BLACK),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 8),
        ("ALIGN", (0, 0), (0, -1), "CENTER"),
        ("ALIGN", (1, 0), (1, -1), "LEFT"),
        ("ALIGN", (4, 0), (4, -1), "CENTER"),
        ("ALIGN", (2, 0), (3, -1), "RIGHT"),
        ("ALIGN", (5, 0), (-1, -1), "RIGHT"),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("GRID", (0, 0), (-1, -1), 0.5, GREY_BORDER),
        ("TOPPADDING", (0, 0), (-1, -1), pad),
        ("BOTTOMPADDING", (0, 0), (-1, -1), pad),
        ("LEFTPADDING", (0, 0), (-1, -1), pad),
        ("RIGHTPADDING", (0, 0), (-1, -1), pad),
        ("BACKGROUND", (0, -1), (-1, -1), LIGHT_GREY),
        ("FONTNAME", (0, -1), (-1, -1), "Helvetica-Bold"),
        ("FONTSIZE", (0, -1), (-1, -1), 8),
        ("LINEABOVE", (0, -1), (-1, -1), 0.5, GREY_BORDER),
    ])


def generate_tax_invoice_pdf(invoice) -> str:
    """Generate Tax Invoice PDF - clean A4 layout, no overlap."""
    path = os.path.join(OUTPUT_DIR, f"{invoice.invoice_no}.pdf")
    c = canvas.Canvas(path, pagesize=A4)
    _draw_letterhead_background(c)
    _draw_watermark(c)
    c.setFillColor(BLACK)

    # ---- 1) HEADER (TAX INVOICE centered between header and line, TRN top-right) ----
    header_line_y = CONTENT_TOP - 10 * mm
    title_y = CONTENT_TOP - 4 * mm  # ~12px lower, visually centered
    trn_right = CONTENT_RIGHT - 3 * mm  # consistent right margin
    c.setFont("Helvetica-Bold", 20)
    c.drawCentredString(W / 2, title_y, "TAX INVOICE")
    c.setFont("Helvetica", 9)
    c.drawRightString(trn_right, title_y, f"TRN No : {invoice.trn_no or '-'}")
    c.setStrokeColor(BLACK)
    c.setLineWidth(0.5)
    c.line(CONTENT_LEFT, header_line_y, CONTENT_RIGHT, header_line_y)

    # ---- 2) INFO SECTION (all labels from same left margin, equal spacing) ----
    info_top = header_line_y - 12 * mm
    info_row_h = 8 * mm
    col_mid = CONTENT_LEFT + CONTENT_WIDTH / 2
    lbl_w_left = 50 * mm
    lbl_w_right = 36 * mm

    left_rows = [
        ("Customer Name", invoice.customer_name),
        ("Bill To Address", invoice.bill_to_address or ""),
        ("Customer Tax Reg No", invoice.customer_trn_no or ""),
        ("Phone", invoice.phone or ""),
        ("Fax", invoice.fax or ""),
        ("Contact Person", invoice.contact_person or ""),
        ("Project Number", invoice.project_number or ""),
    ]
    right_rows = [
        ("Invoice No", invoice.invoice_no),
        ("Invoice Date", str(invoice.invoice_date)),
        ("Currency", invoice.currency or "AED"),
    ]

    for i, (label, val) in enumerate(left_rows):
        _draw_label_value_left(c, info_top - i * info_row_h, label, val, CONTENT_LEFT, lbl_w_left)
    for i, (label, val) in enumerate(right_rows):
        _draw_label_value_left(c, info_top - i * info_row_h, label, val, col_mid, lbl_w_right)

    info_bottom = info_top - 6 * info_row_h
    info_gap = 10 * mm

    # ---- 3) TABLE (full width, exact columns, starts BELOW info) ----
    cw = CONTENT_WIDTH / 100
    col_widths = [
        cw * 5, cw * 30, cw * 8, cw * 10, cw * 7, cw * 6, cw * 12, cw * 10, cw * 12,
    ]
    headers = ["Sl.No.", "Description of Goods", "Quantity", "Rate", "Per", "VAT %", "Amount", "VAT (AED)", "Total (Incl VAT)"]
    table_data = [headers]
    for it in sorted(invoice.items, key=lambda x: x.s_no):
        table_data.append([
            str(it.s_no), (it.description or "")[:50], f"{it.quantity:,.2f}", f"{it.rate:,.2f}",
            it.per or "Unit", f"{it.vat_percent}", f"{it.amount:,.2f}", f"{it.vat_amount:,.2f}", f"{it.total:,.2f}",
        ])
    table_data.append(["", "", "", "", "", "Total", f"{invoice.subtotal:,.2f}", f"{invoice.vat_total:,.2f}", f"{invoice.total_incl_vat:,.2f}"])

    t = Table(table_data, colWidths=col_widths)
    t.setStyle(_invoice_table_style())
    t.wrapOn(c, W, H)
    th = t._height
    table_bottom = info_bottom - info_gap - th
    t.drawOn(c, CONTENT_LEFT, table_bottom)

    # ---- 4) TOTALS BOX (full-width, right edge matches table) ----
    tot_y = table_bottom - 12 * mm
    box_h = 18 * mm
    c.setStrokeColor(BLACK)
    c.setLineWidth(0.5)
    c.rect(CONTENT_LEFT, tot_y - box_h, CONTENT_WIDTH, box_h)
    c.setFillColor(BLACK)
    pad_in = 5 * mm
    c.setFont("Helvetica", 8)
    c.drawString(CONTENT_LEFT + pad_in, tot_y - 6 * mm, f"Total amount in Words : {invoice.amount_in_words or '-'}")
    c.setFont("Helvetica-Bold", 9)
    c.drawString(CONTENT_LEFT + pad_in, tot_y - 14 * mm, "Total Amount (Including VAT) :")
    c.drawRightString(CONTENT_RIGHT - pad_in, tot_y - 14 * mm, f"{invoice.currency or 'AED'} {invoice.total_incl_vat:,.2f}")

    # ---- 5) FOOTER (both columns from same margins, equal vertical spacing) ----
    foot_y = tot_y - 24 * mm
    foot_row_h = 8 * mm
    foot_col_left = CONTENT_LEFT
    foot_col_right = CONTENT_LEFT + CONTENT_WIDTH / 2
    foot_lbl_left = 36 * mm
    foot_lbl_right = 48 * mm

    _draw_label_value_left(c, foot_y, "Payment Terms", invoice.payment_terms or "-", foot_col_left, foot_lbl_left)
    _draw_label_value_left(c, foot_y - foot_row_h, "Remarks", invoice.remarks or "-", foot_col_left, foot_lbl_left)
    _draw_label_value_left(c, foot_y - 2 * foot_row_h, "Prepared By", invoice.prepared_by or "-", foot_col_left, foot_lbl_left)
    _draw_label_value_left(c, foot_y, "Receivers Name", invoice.receivers_name or "-", foot_col_right, foot_lbl_right, 40)
    _draw_label_value_left(c, foot_y - foot_row_h, "Receivers Sign & Date", invoice.receivers_sign_date or "-", foot_col_right, foot_lbl_right, 40)
    _draw_label_value_left(c, foot_y - 2 * foot_row_h, "Authorized By", invoice.authorized_by or "-", foot_col_right, foot_lbl_right, 40)

    c.save()
    return path


def generate_quotation_pdf(quotation) -> str:
    """Generate Quotation PDF - matches original design exactly."""
    path = os.path.join(OUTPUT_DIR, f"{quotation.quotation_no}.pdf")
    c = canvas.Canvas(path, pagesize=A4)
    _draw_letterhead_background(c)
    c.setFillColor(BLACK)

    # ---- 1) TITLE SECTION ----
    title_y = CONTENT_TOP - 6 * mm
    c.setFont("Helvetica-Bold", 20)
    c.drawCentredString(W / 2, title_y, "QUOTATION")

    # ---- 2) TOP INFO SECTION (Bill To left; Date/Invoice No/To right with dotted lines) ----
    info_top = title_y - 14 * mm
    info_row_h = 10 * mm
    col_mid = CONTENT_LEFT + CONTENT_WIDTH / 2
    dotted_line_w = 70 * mm
    dotted_line_y_offset = -4 * mm

    # Left: Bill To
    c.setFont("Helvetica-Bold", 9)
    c.drawString(CONTENT_LEFT, info_top, "Bill To :")
    _draw_dotted_line(c, CONTENT_LEFT, info_top + dotted_line_y_offset, CONTENT_LEFT + dotted_line_w)
    c.setFont("Helvetica", 8)
    c.drawString(CONTENT_LEFT, info_top - 3 * mm, (quotation.bill_to or "")[:80])

    # Right: Date, Invoice No, To (stacked, dotted lines for values)
    right_lbl_w = 30 * mm
    right_line_w = 65 * mm
    right_labels = [
        ("Date", str(quotation.date)),
        ("Invoice No", quotation.invoice_reference_no or ""),
        ("To", quotation.to_person or ""),
    ]
    for i, (label, val) in enumerate(right_labels):
        y = info_top - i * info_row_h
        c.setFont("Helvetica-Bold", 9)
        c.drawString(col_mid, y, f"{label} :")
        _draw_dotted_line(c, col_mid + right_lbl_w, y + dotted_line_y_offset, col_mid + right_lbl_w + right_line_w)
        c.setFont("Helvetica", 8)
        c.drawString(col_mid + right_lbl_w + 2 * mm, y - 1 * mm, (val or "")[:50])

    info_bottom = info_top - 3 * info_row_h
    box_gap = 8 * mm

    # ---- 3) LARGE CONTENT BOX (full-width bordered rectangle) ----
    box_top = info_bottom - box_gap
    box_bottom = MARGIN_SIDE + 25 * mm
    box_height = box_top - box_bottom
    c.setStrokeColor(BLACK)
    c.setLineWidth(0.75)
    c.rect(CONTENT_LEFT, box_bottom, CONTENT_WIDTH, box_height)

    # Watermark centered inside box
    _draw_quotation_watermark(c, CONTENT_LEFT, box_bottom, CONTENT_WIDTH, box_height)

    # ---- 4) TABLE (inside box, top) - SL No 5%, Description 65%, Amount 30% ----
    cw = CONTENT_WIDTH / 100
    col_widths = [cw * 5, cw * 65, cw * 30]
    table_data = [["SL No.", "Description", "Amount in AED"]]
    for it in sorted(quotation.items, key=lambda x: x.s_no):
        table_data.append([str(it.s_no), (it.description or "")[:80], f"{it.amount:,.2f}"])

    t = Table(table_data, colWidths=col_widths)
    t.setStyle(_table_style_quotation())
    t.wrapOn(c, W, H)
    th = t._height
    table_bottom = box_top - 8 * mm - th
    t.drawOn(c, CONTENT_LEFT, table_bottom)

    # ---- 5) SUBTOTAL SECTION (at bottom of box, bordered cells) ----
    subtot_table = Table([
        [
            f"Amount In Words : {(quotation.amount_in_words or '-')[:60]}",
            f"Sub Total : {quotation.currency or 'AED'} {quotation.subtotal:,.2f}",
        ],
    ], colWidths=[cw * 70, cw * 30])
    subtot_table.setStyle(TableStyle([
        ("FONTNAME", (0, 0), (0, 0), "Helvetica-Bold"),
        ("FONTNAME", (1, 0), (1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("ALIGN", (0, 0), (0, 0), "LEFT"),
        ("ALIGN", (1, 0), (1, 0), "RIGHT"),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("GRID", (0, 0), (-1, -1), 0.5, BLACK),
        ("TOPPADDING", (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
    ]))
    subtot_table.wrapOn(c, W, H)
    subtot_table.drawOn(c, CONTENT_LEFT, box_bottom)

    # ---- 6) SIGNATURE SECTION (below box) ----
    sig_y = box_bottom - 20 * mm
    sig_line_w = 55 * mm
    sig_line_y = sig_y - 2 * mm

    c.setStrokeColor(BLACK)
    c.setLineWidth(0.5)
    c.setDash()
    c.line(CONTENT_LEFT, sig_line_y, CONTENT_LEFT + sig_line_w, sig_line_y)
    c.line(col_mid + 20 * mm, sig_line_y, col_mid + 20 * mm + sig_line_w, sig_line_y)

    c.setFont("Helvetica-Bold", 9)
    c.drawCentredString(CONTENT_LEFT + sig_line_w / 2, sig_y - 10 * mm, "Receiver's Sign")
    c.drawCentredString(col_mid + 20 * mm + sig_line_w / 2, sig_y - 10 * mm, "For Company Sign")

    c.save()
    return path


_ARABIC_RESHAPER = None


def _get_arabic_reshaper():
    """Get ArabicReshaper with font config for proper shaping. Cached."""
    global _ARABIC_RESHAPER
    if _ARABIC_RESHAPER is not None:
        return _ARABIC_RESHAPER
    import arabic_reshaper
    import platform
    font_paths = [
        FONTS_DIR / "Amiri-Regular.ttf",
        FONTS_DIR / "NotoNaskhArabic-Regular.ttf",
        FONTS_DIR / "NotoSansArabic-Regular.ttf",
        FONTS_DIR / "NotoSansArabic.ttf",
    ]
    if platform.system() == "Windows":
        font_paths.append(Path(r"C:\Windows\Fonts\arial.ttf"))
    for fp in font_paths:
        if fp.exists():
            try:
                config = arabic_reshaper.config_for_true_type_font(
                    str(fp), arabic_reshaper.ENABLE_ALL_LIGATURES
                )
                _ARABIC_RESHAPER = arabic_reshaper.ArabicReshaper(configuration=config)
                return _ARABIC_RESHAPER
            except Exception:
                pass
    _ARABIC_RESHAPER = arabic_reshaper.ArabicReshaper()
    return _ARABIC_RESHAPER


def _reshape_arabic(text: str) -> str:
    """Reshape Arabic for proper RTL display and letter joining."""
    if not text or not text.strip():
        return text or ""
    try:
        try:
            from bidi.algorithm import get_display
        except ImportError:
            from bidi import get_display
        reshaper = _get_arabic_reshaper()
        reshaped = reshaper.reshape(text)
        return get_display(reshaped, base_dir="R")
    except Exception:
        return text or ""


def _get_arabic_width(text: str, size: int = 9) -> float:
    """Get width of Arabic text (reshaped). Returns 0 if no font."""
    if not _ARABIC_FONT:
        return 0
    from reportlab.pdfbase import pdfmetrics
    return pdfmetrics.stringWidth(_reshape_arabic(text), _ARABIC_FONT, size)


def _draw_arabic_right(c: canvas.Canvas, x_right: float, y: float, text: str, size: int = 9) -> float:
    """Draw Arabic with proper RTL. Uses ReportLab native (direction='rtl', shaping=True) when available."""
    if not _ARABIC_FONT:
        return 0
    from reportlab.pdfbase import pdfmetrics
    c.setFont(_ARABIC_FONT, size)
    if _check_rtl_support():
        # ReportLab 4.4+: native HarfBuzz shaping + rlbidi - pass raw Arabic, no pre-processing
        try:
            c.drawRightString(x_right, y, text, direction="rtl", shaping=True)
            w = pdfmetrics.stringWidth(text, _ARABIC_FONT, size)
            return w
        except TypeError:
            pass  # drawRightString may not support direction/shaping, fall through
    # Fallback: arabic_reshaper + python-bidi
    visual = _reshape_arabic(text)
    c.drawRightString(x_right, y, visual)
    return pdfmetrics.stringWidth(visual, _ARABIC_FONT, size)


# Payment Voucher: watermark opacity, no overlap with body
PV_WATERMARK_OPACITY = 0.12
PV_WATERMARK_SIZE = 55 * mm
PV_WATERMARK_Y_OFFSET = -35 * mm  # Lower, behind signature area only


def _draw_pv_watermark(c: canvas.Canvas):
    """Payment voucher watermark: subtle, centered, opacity 0.12, behind content."""
    if not LETTERHEAD_PATH.exists():
        return
    try:
        from PIL import Image
        img = Image.open(LETTERHEAD_PATH).convert("RGBA")
        iw, ih = img.size
        crop_size = min(iw, ih) // 2
        left = (iw - crop_size) // 2
        top = (ih - crop_size) // 2
        crop = img.crop((left, top, left + crop_size, top + crop_size))
        crop = crop.resize((int(PV_WATERMARK_SIZE * 2), int(PV_WATERMARK_SIZE * 2)))
        data = crop.getdata()
        new_data = [(r, g, b, int(255 * PV_WATERMARK_OPACITY)) for r, g, b, a in data]
        crop.putdata(new_data)
        buf = BytesIO()
        crop.save(buf, format="PNG")
        buf.seek(0)
        x = (W - PV_WATERMARK_SIZE) / 2
        y = (H - PV_WATERMARK_SIZE) / 2 + PV_WATERMARK_Y_OFFSET
        c.drawImage(buf, x, y, width=PV_WATERMARK_SIZE, height=PV_WATERMARK_SIZE, mask="auto")
    except Exception:
        pass


def _draw_pv_dotted_line(c: canvas.Canvas, x1: float, y: float, x2: float):
    """Draw dotted underline for payment voucher."""
    c.setDash(2, 2)
    c.setStrokeColor(BLACK)
    c.setLineWidth(0.5)
    c.line(x1, y, x2, y)
    c.setDash()


def _draw_pv_bilingual_line(c: canvas.Canvas, y: float, left_en: str, right_ar: str, value: str = "", line_y_offset: float = -3 * mm):
    """Draw: Arabic first (drawRightString at right margin), then English to the left."""
    ar_w = _draw_arabic_right(c, CONTENT_RIGHT, y, right_ar, 9)
    c.setFont("Helvetica-Bold", 9)
    c.setFillColor(BLACK)
    left_w = c.stringWidth(left_en, "Helvetica-Bold", 9)
    c.drawString(CONTENT_LEFT, y, left_en)
    gap = 4 * mm
    line_start = CONTENT_LEFT + left_w + gap
    line_end = CONTENT_RIGHT - ar_w - gap
    _draw_pv_dotted_line(c, line_start, y + line_y_offset, line_end)
    if value:
        c.setFont("Helvetica", 9)
        c.drawString(line_start + 2 * mm, y - 1 * mm, (value or "")[:70])


def generate_payment_voucher_pdf(pv) -> str:
    """Generate Payment Voucher PDF - matches original bilingual layout exactly."""
    path = os.path.join(OUTPUT_DIR, f"{pv.voucher_no}.pdf")
    c = canvas.Canvas(path, pagesize=A4)
    c.setTitle("Payment Voucher")
    _draw_letterhead_background(c)
    _draw_pv_watermark(c)
    c.setFillColor(BLACK)

    # ---- 1) FIRST ROW: Title only (centered) ----
    title_y = CONTENT_TOP - 8 * mm
    ar_title = "سند صرف"
    if _ARABIC_FONT:
        from reportlab.pdfbase import pdfmetrics
        c.setFont(_ARABIC_FONT, 18)
        if _check_rtl_support():
            try:
                ar_title_w = pdfmetrics.stringWidth(ar_title, _ARABIC_FONT, 18)
                c.drawRightString(W / 2 + ar_title_w / 2, title_y, ar_title, direction="rtl", shaping=True)
            except TypeError:
                ar_title_visual = _reshape_arabic(ar_title)
                ar_title_w = pdfmetrics.stringWidth(ar_title_visual, _ARABIC_FONT, 18)
                c.drawRightString(W / 2 + ar_title_w / 2, title_y, ar_title_visual)
        else:
            ar_title_visual = _reshape_arabic(ar_title)
            ar_title_w = pdfmetrics.stringWidth(ar_title_visual, _ARABIC_FONT, 18)
            c.drawRightString(W / 2 + ar_title_w / 2, title_y, ar_title_visual)
    else:
        c.setFont("Helvetica-Bold", 18)
        c.drawCentredString(W / 2, title_y, "Payment Voucher")
    c.setFont("Helvetica-Bold", 16)
    c.drawCentredString(W / 2, title_y - 8 * mm, "PAYMENT VOUCHER")

    # ---- 2) SECOND ROW: 2-column layout (Dhs/Fils left, No/Date right) ----
    row2_y = title_y - 24 * mm  # Spacing between title row and second row
    box_w, box_h = 22 * mm, 8 * mm
    box_gap = 4 * mm

    # Left column: Arabic first (drawRightString), then English to the left
    label_y = row2_y + box_h + 2 * mm
    _draw_arabic_right(c, CONTENT_LEFT + box_w, label_y, "درهم", 9)
    c.setFont("Helvetica", 9)
    c.drawString(CONTENT_LEFT, label_y, "Dhs. ")
    _draw_arabic_right(c, CONTENT_LEFT + 2 * box_w + box_gap, label_y, "فلس", 9)
    c.setFont("Helvetica", 9)
    c.drawString(CONTENT_LEFT + box_w + box_gap, label_y, "Fils ")
    c.rect(CONTENT_LEFT, row2_y, box_w, box_h)
    c.rect(CONTENT_LEFT + box_w + box_gap, row2_y, box_w, box_h)
    c.setFont("Helvetica-Bold", 10)
    c.drawString(CONTENT_LEFT + 3 * mm, row2_y + 2 * mm, str(pv.amount_dhs))
    c.drawString(CONTENT_LEFT + box_w + box_gap + 3 * mm, row2_y + 2 * mm, str(pv.amount_fils).zfill(2))

    # Right column: Arabic first (drawRightString), then English to the left
    c.setFont("Helvetica-Bold", 9)
    c.drawRightString(CONTENT_RIGHT, row2_y + box_h + 2 * mm, f"No. {pv.voucher_no or ''}")
    ar_date_w = _draw_arabic_right(c, CONTENT_RIGHT, row2_y + 2 * mm, "التاريخ", 9)
    c.setFont("Helvetica-Bold", 9)
    c.drawRightString(CONTENT_RIGHT - ar_date_w - 2 * mm, row2_y + 2 * mm, f"Date {pv.date} ")

    # ---- 3) Main body lines (dotted underline structure) ----
    body_y = row2_y - 22 * mm
    line_h = 14 * mm

    _draw_pv_bilingual_line(c, body_y, "Paid to Mr./M/s.", "المدفوع الى السيد / السادة", pv.paid_to or "")

    _draw_arabic_right(c, CONTENT_RIGHT, body_y - line_h, "مبلغ قدره درهم", 9)
    c.setFont("Helvetica-Bold", 9)
    c.drawString(CONTENT_LEFT, body_y - line_h, "The Sum of Dhs.")
    sum_val = (pv.amount_in_words or "")[:65]
    _draw_pv_dotted_line(c, CONTENT_LEFT + 42 * mm, body_y - line_h - 3 * mm, CONTENT_RIGHT - 45 * mm)
    c.setFont("Helvetica", 9)
    c.drawString(CONTENT_LEFT + 42 * mm + 2 * mm, body_y - line_h - 1 * mm, sum_val)

    # Cash/Cheque No, Bank, Dated, التاريخ
    row3_y = body_y - 2 * line_h
    ar_tarikh3_w = _draw_arabic_right(c, CONTENT_RIGHT, row3_y, "التاريخ", 9)
    c.setFont("Helvetica-Bold", 9)
    c.drawString(CONTENT_LEFT, row3_y, "Cash/Cheque No.")
    _draw_pv_dotted_line(c, CONTENT_LEFT + 42 * mm, row3_y - 3 * mm, CONTENT_LEFT + 82 * mm)
    c.drawString(CONTENT_LEFT + 85 * mm, row3_y, "Bank")
    _draw_pv_dotted_line(c, CONTENT_LEFT + 100 * mm, row3_y - 3 * mm, CONTENT_LEFT + 135 * mm)
    c.drawString(CONTENT_LEFT + 138 * mm, row3_y, "Dated")
    _draw_pv_dotted_line(c, CONTENT_LEFT + 152 * mm, row3_y - 3 * mm, CONTENT_RIGHT - ar_tarikh3_w - 4 * mm)
    c.setFont("Helvetica", 9)
    c.drawString(CONTENT_LEFT + 42 * mm + 2 * mm, row3_y - 1 * mm, (pv.cash_or_cheque_no or "")[:18])
    c.drawString(CONTENT_LEFT + 100 * mm + 2 * mm, row3_y - 1 * mm, (pv.bank_name or "")[:15])
    c.drawString(CONTENT_LEFT + 152 * mm + 2 * mm, row3_y - 1 * mm, str(pv.bank_date) if pv.bank_date else "")

    # Being
    row4_y = body_y - 3 * line_h
    _draw_pv_bilingual_line(c, row4_y, "Being", "وذلك عن", pv.being or "")

    # ---- 4) Signature section (bottom) ----
    sig_y = row4_y - 28 * mm
    sig_line_w = 55 * mm
    sig_line_y = sig_y - 4 * mm

    c.setFont("Helvetica-Bold", 9)
    sig_left_center = CONTENT_LEFT + 38 * mm + sig_line_w / 2
    ar_recv_w = _get_arabic_width("توقيع المستلم", 9)
    _draw_arabic_right(c, sig_left_center + ar_recv_w / 2, sig_y - 12 * mm, "توقيع المستلم", 9)
    c.setFont("Helvetica-Bold", 9)
    c.drawString(CONTENT_LEFT, sig_y, "Receiver's Sign.")
    _draw_pv_dotted_line(c, CONTENT_LEFT + 38 * mm, sig_line_y, CONTENT_LEFT + 38 * mm + sig_line_w)

    sig_right_x = CONTENT_LEFT + CONTENT_WIDTH / 2 + 15 * mm
    sig_right_center = sig_right_x + 28 * mm + sig_line_w / 2
    ar_acc_w = _get_arabic_width("المحاسب", 9)
    _draw_arabic_right(c, sig_right_center + ar_acc_w / 2, sig_y - 12 * mm, "المحاسب", 9)
    c.setFont("Helvetica-Bold", 9)
    c.drawString(sig_right_x, sig_y, "Signature.")
    _draw_pv_dotted_line(c, sig_right_x + 28 * mm, sig_line_y, sig_right_x + 28 * mm + sig_line_w)

    c.save()
    return path
