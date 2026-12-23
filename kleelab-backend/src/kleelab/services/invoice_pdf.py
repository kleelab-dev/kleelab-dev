"""Invoice and receipt PDFs, in the KleeLab look: one cobalt field with a curved corner, one yellow line, white paper.

Uses fpdf2's built-in Helvetica, which only covers Latin-1. Everything printed goes
through `_t`, which swaps typographic punctuation for plain characters and drops
accents it cannot print, so an odd character in a title never breaks a download.
Amounts are written with the currency code ("NGN 150,000.00") for the same reason.
"""

from __future__ import annotations

import unicodedata
from datetime import date, datetime
from io import BytesIO
from urllib.parse import urlparse

from fpdf import FPDF
from fpdf.enums import XPos, YPos

from kleelab.core.config import settings
from kleelab.models.offline import OfflineInvoice, OfflineInvoicePayment, OfflineReceipt
from kleelab.models.project import Project, ProjectInvoice

INK = (14, 21, 48)
COBALT = (35, 64, 232)
MUTED = (74, 85, 120)
LINE = (223, 230, 246)
PAPER = (243, 246, 252)
DANGER = (200, 40, 40)
DANGER_SOFT = (253, 236, 236)
COBALT_SOFT = (232, 236, 253)
SUN = (255, 210, 63)
PALE = (219, 227, 255)
BAND_H = 50
CORNER = 24

# The logo for a cobalt field, as shapes rather than type: PDF viewers do not have our font.
# Same drawing as kleelab-frontend/src/components/ui/Logo.tsx.
LOGO_W, LOGO_H = 44.3, 9
LOGO_SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 472.74 96" width="472.74" height="96">'
    '<path fill="#f3f6fc" d="M0 0H28V96H0Z"/>'
    '<path fill="#ffd23f" d="M34 48A48 48 0 0 0 82 0H54A20 20 0 0 1 34 20Z"/>'
    '<path fill="#f3f6fc" d="M34 48A48 48 0 0 1 82 96H54A20 20 0 0 0 34 76Z"/>'
    '<path fill="#f3f6fc" d="'
    "M107 83V13H121.97V83ZM117.21 46.64 148.71 13H168.64L135.39 46.64ZM150.26 83 117.01 46.64H135.39L170."
    "58 83ZM175.74 83V13H190.32V83ZM223.29 83.97Q215.02 83.97 208.9 80.72Q202.77 77.46 199.42 71.62Q196.0"
    "7 65.79 196.07 58.21Q196.07 50.53 199.42 44.74Q202.77 38.96 208.8 35.7Q214.83 32.44 222.8 32.44Q230."
    "48 32.44 236.12 35.56Q241.76 38.67 244.87 44.21Q247.98 49.75 247.98 57.24Q247.98 58.79 247.89 60.1Q2"
    "47.79 61.42 247.59 62.58H204.62V52.96H235.83L233.3 54.71Q233.3 48.68 230.43 45.81Q227.57 42.94 222.6"
    "1 42.94Q216.87 42.94 213.71 46.83Q210.55 50.72 210.55 58.5Q210.55 66.08 213.71 69.78Q216.87 73.47 22"
    "3.19 73.47Q226.69 73.47 229.22 72.31Q231.75 71.14 233.01 68.51H246.72Q244.29 75.71 238.41 79.84Q232."
    "52 83.97 223.29 83.97ZM279.64 83.97Q271.37 83.97 265.25 80.72Q259.12 77.46 255.77 71.62Q252.41 65.79"
    " 252.41 58.21Q252.41 50.53 255.77 44.74Q259.12 38.96 265.15 35.7Q271.18 32.44 279.15 32.44Q286.83 32"
    ".44 292.47 35.56Q298.11 38.67 301.22 44.21Q304.33 49.75 304.33 57.24Q304.33 58.79 304.23 60.1Q304.14"
    " 61.42 303.94 62.58H260.97V52.96H292.18L289.65 54.71Q289.65 48.68 286.78 45.81Q283.91 42.94 278.96 4"
    "2.94Q273.22 42.94 270.06 46.83Q266.9 50.72 266.9 58.5Q266.9 66.08 270.06 69.78Q273.22 73.47 279.54 7"
    "3.47Q283.04 73.47 285.57 72.31Q288.09 71.14 289.36 68.51H303.07Q300.64 75.71 294.75 79.84Q288.87 83."
    "97 279.64 83.97ZM310.51 83V13H325.48V83ZM317.51 83V71.53H359.12V83ZM397.98 83Q397.4 80.86 397.15 78."
    "43Q396.91 76 396.91 72.79H396.52V49.36Q396.52 46.35 394.53 44.65Q392.54 42.94 388.65 42.94Q384.95 42"
    ".94 382.77 44.21Q380.58 45.47 379.9 47.9H365.99Q366.97 41.19 372.9 36.82Q378.83 32.44 389.13 32.44Q3"
    "99.83 32.44 405.47 37.21Q411.11 41.97 411.11 50.92V72.79Q411.11 75.22 411.45 77.7Q411.79 80.18 412.5"
    "6 83ZM380.67 83.97Q373.29 83.97 368.91 80.23Q364.54 76.49 364.54 70.26Q364.54 63.36 369.74 59.13Q374"
    ".94 54.9 384.27 53.64L398.76 51.6V60.06L386.7 61.9Q382.81 62.49 380.97 64.04Q379.12 65.6 379.12 68.3"
    "2Q379.12 70.75 380.87 72.01Q382.62 73.28 385.54 73.28Q390.11 73.28 393.31 70.8Q396.52 68.32 396.52 6"
    "5.01L397.88 72.79Q395.74 78.33 391.37 81.15Q386.99 83.97 380.67 83.97ZM450.09 83.97Q442.99 83.97 438"
    ".57 80.67Q434.15 77.36 433.37 71.62L434.15 71.53V83H419.86V13H434.44V44.4L433.56 44.21Q434.63 38.76 "
    "439.25 35.6Q443.87 32.44 450.87 32.44Q457.58 32.44 462.49 35.6Q467.4 38.76 470.07 44.5Q472.74 50.24 "
    "472.74 58.01Q472.74 65.89 469.92 71.72Q467.11 77.56 462.05 80.76Q456.99 83.97 450.09 83.97ZM446.01 7"
    "2.31Q451.16 72.31 454.37 68.61Q457.58 64.92 457.58 58.11Q457.58 51.31 454.32 47.71Q451.06 44.11 445."
    "81 44.11Q440.76 44.11 437.5 47.76Q434.24 51.4 434.24 58.21Q434.24 65.01 437.5 68.66Q440.76 72.31 446"
    ".01 72.31Z"
    '"/></svg>'
).encode()

_PLAIN = {
    "–": "-", "—": "-", "‘": "'", "’": "'", "“": '"', "”": '"',
    "•": "*", "…": "...", " ": " ", "₦": "NGN ", "→": "->",
}


def _t(text: str | None) -> str:
    out = []
    for char in text or "":
        char = _PLAIN.get(char, char)
        try:
            char.encode("latin-1")
            out.append(char)
            continue
        except UnicodeEncodeError:
            pass
        base = "".join(c for c in unicodedata.normalize("NFKD", char) if not unicodedata.combining(c))
        try:
            base.encode("latin-1")
            out.append(base)
        except UnicodeEncodeError:
            out.append("?")
    return "".join(out)


def _lines(value: str | None) -> list[str]:
    if not value:
        return []
    return [line.strip() for line in value.replace("\\n", "\n").splitlines() if line.strip()]


def money(cents: int, currency: str) -> str:
    return f"{currency} {cents / 100:,.2f}"


def _day(value: date | datetime | None) -> str:
    return f"{value.day} {value:%b %Y}" if value else "-"


def _site() -> str:
    host = urlparse(settings.FRONTEND_URL).netloc or "kleelab.com"
    return host.removeprefix("www.")


class _InvoicePDF(FPDF):
    def footer(self) -> None:
        self.set_y(-18)
        self.set_draw_color(*LINE)
        self.set_line_width(0.3)
        self.line(self.l_margin, self.get_y(), self.w - self.r_margin, self.get_y())
        self.ln(3)
        self.set_font("Helvetica", "", 8)
        self.set_text_color(*MUTED)
        contact = settings.REPLY_TO_EMAIL or settings.TEAM_INBOX
        parts = ["KleeLab", _site()] + ([contact] if contact else [])
        self.cell(0, 4, _t("  |  ".join(parts)), align="L")
        self.cell(0, 4, f"Page {self.page_no()}", align="R")


# --- Building blocks, shared by every document ---------------------------------------
#
# The online invoice and the offline documents share every block, so a change here
# changes all three. scripts/check_offline_money.py records the online invoice's hash.

AMOUNT_W = 48
BOX_H = 22


def _width(pdf: FPDF) -> float:
    return pdf.w - pdf.l_margin - pdf.r_margin


def _new_pdf(title: str) -> FPDF:
    pdf = _InvoicePDF(format="A4", unit="mm")
    pdf.set_margins(18, 18, 18)
    pdf.set_auto_page_break(True, margin=24)
    pdf.set_title(_t(title))
    pdf.set_author("KleeLab")
    pdf.set_creator("KleeLab")
    pdf.add_page()
    return pdf


def _header(pdf: FPDF, word: str, number: str) -> None:
    """A cobalt field across the top with one curved corner: the logo, the document word and number."""

    width = _width(pdf)
    pdf.set_fill_color(*COBALT)
    pdf.rect(0, 0, pdf.w, BAND_H - CORNER, style="F")
    pdf.rect(CORNER, 0, pdf.w - CORNER, BAND_H, style="F")
    pdf.ellipse(0, BAND_H - 2 * CORNER, 2 * CORNER, 2 * CORNER, style="F")
    pdf.image(BytesIO(LOGO_SVG), x=pdf.l_margin, y=16, w=LOGO_W, h=LOGO_H)

    pdf.set_xy(pdf.l_margin, 13)
    pdf.set_font("Helvetica", "", 10)
    pdf.set_text_color(*PALE)
    pdf.cell(width, 5, word, align="R", new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.ln(1)
    pdf.set_font("Helvetica", "B", 24)
    pdf.set_text_color(255, 255, 255)
    pdf.cell(width, 11, _t(number), align="R", new_x=XPos.LMARGIN, new_y=YPos.NEXT)

    # The one yellow line, running off the right edge.
    pdf.set_fill_color(*SUN)
    pdf.rect(pdf.w / 2 + 1.5, BAND_H - 12, pdf.w / 2, 3, style="F")
    pdf.ellipse(pdf.w / 2, BAND_H - 12, 3, 3, style="F")

    pdf.set_y(BAND_H + 12)


def _parties(pdf: FPDF, right_label: str, right_lines: list[str]) -> None:
    """KleeLab on the left (FROM), the customer on the right."""

    half = _width(pdf) / 2
    top = pdf.get_y()

    def block(x: float, label: str, lines: list[str], bold_first: bool = True) -> float:
        pdf.set_xy(x, top)
        pdf.set_font("Helvetica", "", 8)
        pdf.set_text_color(*MUTED)
        pdf.cell(half - 6, 5, label, new_x=XPos.LEFT, new_y=YPos.NEXT)
        for index, line in enumerate(lines):
            pdf.set_x(x)
            pdf.set_font("Helvetica", "B" if index == 0 and bold_first else "", 10.5 if index == 0 else 9.5)
            pdf.set_text_color(*(INK if index == 0 else MUTED))
            pdf.multi_cell(half - 6, 5, _t(line), new_x=XPos.LEFT, new_y=YPos.NEXT)
        return pdf.get_y()

    contact = settings.REPLY_TO_EMAIL or settings.TEAM_INBOX
    from_lines = ["KleeLab", *_lines(settings.INVOICE_FROM_ADDRESS)] + ([contact] if contact else [])
    bottom = max(block(pdf.l_margin, "FROM", from_lines), block(pdf.l_margin + half, right_label, right_lines))
    pdf.set_y(bottom + 8)


def _facts(pdf: FPDF, facts: list[tuple[str, str]]) -> None:
    """Key facts in a soft band, one column each (three or four)."""

    width = _width(pdf)
    band_y = pdf.get_y()
    pdf.set_fill_color(*PAPER)
    pdf.rect(pdf.l_margin, band_y, width, 16, style="F")
    column = width / len(facts)
    for index, (label, value) in enumerate(facts):
        x = pdf.l_margin + index * column + 4
        pdf.set_xy(x, band_y + 3)
        pdf.set_font("Helvetica", "", 8)
        pdf.set_text_color(*MUTED)
        pdf.cell(column - 6, 4, label)
        pdf.set_xy(x, band_y + 8)
        pdf.set_font("Helvetica", "B", 10)
        pdf.set_text_color(*INK)
        pdf.cell(column - 6, 5, _t(value))
    pdf.set_y(band_y + 16 + 10)


def _items(pdf: FPDF, rows: list[dict], with_qty: bool) -> None:
    """The line items.

    Each row is {"title", "subtitle" (optional), "amount"}, plus "qty" and
    "unit" when `with_qty`. Without it the table is DESCRIPTION / AMOUNT.
    """

    width = _width(pdf)
    amount_w = 38 if with_qty else AMOUNT_W
    qty_w, unit_w = (16, 36) if with_qty else (0, 0)
    desc_w = width - amount_w - qty_w - unit_w
    pdf.set_font("Helvetica", "", 8)
    pdf.set_text_color(*MUTED)
    pdf.cell(desc_w, 6, "DESCRIPTION")
    if with_qty:
        pdf.cell(qty_w, 6, "QTY", align="R")
        pdf.cell(unit_w, 6, "UNIT PRICE", align="R")
    pdf.cell(amount_w, 6, "AMOUNT", align="R", new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.set_draw_color(*COBALT)
    pdf.set_line_width(0.4)
    pdf.line(pdf.l_margin, pdf.get_y(), pdf.w - pdf.r_margin, pdf.get_y())
    pdf.ln(3)
    for index, row in enumerate(rows):
        if index:
            pdf.ln(3)
        # Start a row on a fresh page rather than split it from its amount.
        if pdf.get_y() + 14 > pdf.page_break_trigger:
            pdf.add_page()
        row_y = pdf.get_y()
        pdf.set_font("Helvetica", "B", 11)
        pdf.set_text_color(*INK)
        pdf.multi_cell(desc_w - 4, 6, _t(row["title"]), new_x=XPos.LMARGIN, new_y=YPos.NEXT)
        if row.get("subtitle"):
            pdf.set_font("Helvetica", "", 9)
            pdf.set_text_color(*MUTED)
            pdf.multi_cell(desc_w - 4, 5, _t(row["subtitle"]), new_x=XPos.LMARGIN, new_y=YPos.NEXT)
        after = pdf.get_y()
        pdf.set_xy(pdf.l_margin + desc_w, row_y)
        pdf.set_font("Helvetica", "", 11)
        pdf.set_text_color(*INK)
        if with_qty:
            pdf.cell(qty_w, 6, _t(str(row["qty"])), align="R")
            pdf.cell(unit_w, 6, _t(row["unit"]), align="R")
        pdf.cell(amount_w, 6, _t(row["amount"]), align="R")
        pdf.set_y(after + 3)
        pdf.set_draw_color(*LINE)
        pdf.set_line_width(0.3)
        pdf.line(pdf.l_margin, pdf.get_y(), pdf.w - pdf.r_margin, pdf.get_y())
    pdf.ln(8)


def _sums(pdf: FPDF, rows: list[tuple[str, str]]) -> None:
    """Right-aligned label and amount pairs under the table. The last one is bold."""

    width = _width(pdf)
    pdf.set_y(pdf.get_y() - 4)
    for index, (label, amount) in enumerate(rows):
        last = index == len(rows) - 1
        pdf.set_font("Helvetica", "B" if last else "", 10)
        pdf.set_text_color(*(INK if last else MUTED))
        pdf.cell(width - AMOUNT_W, 6, _t(label), align="R")
        pdf.set_text_color(*INK)
        pdf.cell(AMOUNT_W, 6, _t(amount), align="R", new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.ln(6)


def _solid_round_rect(pdf: FPDF, x: float, y: float, w: float, h: float, r: float, colour: tuple[int, int, int]) -> None:
    """A filled rectangle with round corners, built from two rectangles and four circles.

    fpdf2's own round_corners leaves faint seams at two corners on dark fills.
    """

    pdf.set_fill_color(*colour)
    pdf.rect(x + r, y, w - 2 * r, h, style="F")
    pdf.rect(x, y + r, w, h - 2 * r, style="F")
    for cx, cy in ((x, y), (x + w - 2 * r, y), (x, y + h - 2 * r), (x + w - 2 * r, y + h - 2 * r)):
        pdf.ellipse(cx, cy, 2 * r, 2 * r, style="F")


def _total_box(pdf: FPDF, label: str, amount: str) -> float:
    """The total, on a cobalt panel. Returns the panel's top."""

    box_w, box_h = 84, BOX_H
    box_x = pdf.w - pdf.r_margin - box_w
    if pdf.get_y() + box_h + 4 > pdf.page_break_trigger:
        pdf.add_page()
    box_y = pdf.get_y()
    _solid_round_rect(pdf, box_x, box_y, box_w, box_h, 6, COBALT)
    pdf.set_xy(box_x + 6, box_y + 4)
    pdf.set_font("Helvetica", "", 8)
    pdf.set_text_color(*PALE)
    pdf.cell(box_w - 12, 4, label)
    pdf.set_xy(box_x + 6, box_y + 9.5)
    pdf.set_font("Helvetica", "B", 17)
    pdf.set_text_color(255, 255, 255)
    pdf.cell(box_w - 12, 9, _t(amount), align="R")
    return box_y


def _after_box(pdf: FPDF, box_y: float) -> None:
    pdf.set_y(box_y + BOX_H + 14)


def _stamp(pdf: FPDF, text: str, colour: tuple[int, int, int], y: float) -> None:
    """A flat status chip beside the total panel, whose top is `y`."""

    soft = DANGER_SOFT if colour == DANGER else COBALT_SOFT
    pdf.set_font("Helvetica", "B", 10)
    chip_w, chip_h = pdf.get_string_width(text) + 12, 9
    sx, sy = pdf.l_margin, y + (BOX_H - chip_h) / 2
    _solid_round_rect(pdf, sx, sy, chip_w, chip_h, chip_h / 2, soft)
    pdf.set_xy(sx, sy + 1)
    pdf.set_text_color(*colour)
    pdf.cell(chip_w, 7, text, align="C")


def _how_to_pay(pdf: FPDF, number: str, pay_url: str | None, details: list[str]) -> None:
    width = _width(pdf)
    pdf.set_font("Helvetica", "", 8)
    pdf.set_text_color(*MUTED)
    pdf.cell(width, 5, "HOW TO PAY", new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.ln(1)
    if pay_url:
        pdf.set_font("Helvetica", "", 10)
        pdf.set_text_color(*INK)
        pdf.cell(pdf.get_string_width("Pay online: ") + 1, 6, "Pay online: ")
        pdf.set_text_color(*COBALT)
        pdf.set_font("Helvetica", "U", 10)
        pdf.multi_cell(0, 6, _t(pay_url), link=pay_url, new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    if details:
        if pay_url:
            pdf.ln(1)
            pdf.set_font("Helvetica", "", 10)
            pdf.set_text_color(*INK)
            pdf.cell(width, 6, "Or by bank transfer:", new_x=XPos.LMARGIN, new_y=YPos.NEXT)
        pdf.set_font("Helvetica", "", 10)
        pdf.set_text_color(*INK)
        for line in details:
            pdf.multi_cell(width, 5.5, _t(line), new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.set_font("Helvetica", "", 9)
    pdf.set_text_color(*MUTED)
    pdf.ln(1)
    pdf.multi_cell(width, 5, _t(f"Please use {number} as the payment reference."), new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.ln(6)


def _labelled(pdf: FPDF, label: str, lines: list[str]) -> None:
    """A small label with plain lines under it (notes, receipt details)."""

    width = _width(pdf)
    # Keep the label with at least its first line.
    if pdf.get_y() + 12 > pdf.page_break_trigger:
        pdf.add_page()
    pdf.set_font("Helvetica", "", 8)
    pdf.set_text_color(*MUTED)
    pdf.cell(width, 5, label, new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.ln(1)
    pdf.set_font("Helvetica", "", 10)
    pdf.set_text_color(*INK)
    for line in lines:
        pdf.multi_cell(width, 5.5, _t(line), new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.ln(6)


def _thanks(pdf: FPDF, text: str) -> None:
    pdf.set_font("Helvetica", "B", 11)
    pdf.set_text_color(*INK)
    pdf.cell(_width(pdf), 6, text, new_x=XPos.LMARGIN, new_y=YPos.NEXT)


# --- Online (project) invoices -------------------------------------------------------


def render_invoice_pdf(invoice: ProjectInvoice, project: Project) -> bytes:
    client = project.client
    pdf = _new_pdf(f"Invoice {invoice.number}")
    _header(pdf, "INVOICE", invoice.number)
    bill_lines = [
        (client.full_name if client else None) or (client.email if client else "Client"),
        *([client.email] if client and client.full_name else []),
    ]
    _parties(pdf, "BILL TO", bill_lines)
    _facts(pdf, [
        ("INVOICE NO.", invoice.number),
        ("ISSUED", _day(invoice.created_at)),
        ("DUE", _day(invoice.due_date) if invoice.due_date else "On receipt"),
        ("PROJECT", project.reference),
    ])
    _items(pdf, [{
        "title": invoice.title,
        "subtitle": f"{project.title} ({project.reference})",
        "amount": money(invoice.amount_cents, invoice.currency),
    }], with_qty=False)

    label = "TOTAL PAID" if invoice.status == "paid" else "TOTAL DUE" if invoice.status == "unpaid" else "TOTAL"
    box_y = _total_box(pdf, label, money(invoice.amount_cents, invoice.currency))
    # A stamp for anything that is no longer waiting to be paid.
    if invoice.status in ("paid", "cancelled"):
        colour = COBALT if invoice.status == "paid" else DANGER
        text = f"PAID {_day(invoice.paid_at).upper()}" if invoice.status == "paid" and invoice.paid_at else invoice.status.upper()
        _stamp(pdf, text, colour, box_y)
    _after_box(pdf, box_y)

    # How to pay, only while there is something to pay.
    details = _lines(settings.INVOICE_PAYMENT_DETAILS)
    if invoice.status == "unpaid" and (invoice.pay_url or details):
        _how_to_pay(pdf, invoice.number, invoice.pay_url, details)
    _thanks(pdf, "Thank you for building with KleeLab.")
    return bytes(pdf.output())


def pdf_filename(invoice: ProjectInvoice) -> str:
    return f"KleeLab-{invoice.number}.pdf"


# --- Offline invoices and receipts ---------------------------------------------------

METHOD_LABELS = {"bank_transfer": "Bank transfer", "cash": "Cash", "other": "Other"}
OFFLINE_THANKS = "Thank you for working with KleeLab."


def _bill_to_lines(document: OfflineInvoice | OfflineReceipt) -> list[str]:
    return [
        document.bill_to_name,
        *([document.bill_to_company] if document.bill_to_company else []),
        *_lines(document.bill_to_address),
        *([document.bill_to_email] if document.bill_to_email else []),
        *([document.bill_to_phone] if document.bill_to_phone else []),
    ]


def _line_rows(lines: list[dict], currency: str) -> list[dict]:
    return [
        {
            "title": line["description"],
            "qty": line["quantity"],
            "unit": money(line["unit_price_cents"], currency),
            "amount": money(line["amount_cents"], currency),
        }
        for line in lines
    ]


def _fit(pdf: FPDF, text: str, width: float) -> str:
    """Cut text to fit a table column, marking the cut with '~'."""

    if pdf.get_string_width(text) <= width:
        return text
    while text and pdf.get_string_width(text + "~") > width:
        text = text[:-1]
    return text + "~"


def _payments_table(pdf: FPDF, payments: list[OfflineInvoicePayment], currency: str) -> None:
    width = _width(pdf)
    columns = [("DATE", 28, "L"), ("RECEIPT", 26, "L"), ("METHOD", 30, "L"), ("REFERENCE", width - 28 - 26 - 30 - 40, "L"),
               ("AMOUNT", 40, "R")]
    pdf.set_font("Helvetica", "", 8)
    pdf.set_text_color(*MUTED)
    pdf.cell(width, 5, "PAYMENTS", new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.ln(1)
    pdf.set_font("Helvetica", "", 8)
    for label, w, align in columns:
        pdf.cell(w, 5, label, align=align)
    pdf.ln(5)
    pdf.set_draw_color(*COBALT)
    pdf.set_line_width(0.4)
    pdf.line(pdf.l_margin, pdf.get_y(), pdf.w - pdf.r_margin, pdf.get_y())
    pdf.ln(1.5)
    pdf.set_font("Helvetica", "", 9.5)
    pdf.set_text_color(*INK)
    for payment in sorted(payments, key=lambda p: (p.paid_on, p.created_at or datetime.min)):
        receipt = payment.receipt
        values = [
            _day(payment.paid_on),
            receipt.number if receipt else "-",
            METHOD_LABELS.get(payment.method, payment.method),
            payment.reference or "-",
            money(payment.amount_cents, currency),
        ]
        for (_, w, align), value in zip(columns, values):
            pdf.cell(w, 6, _fit(pdf, _t(value), w - 2), align=align)
        pdf.ln(6)
    pdf.set_draw_color(*LINE)
    pdf.set_line_width(0.3)
    pdf.line(pdf.l_margin, pdf.get_y(), pdf.w - pdf.r_margin, pdf.get_y())
    pdf.ln(8)


def render_offline_invoice_pdf(invoice: OfflineInvoice, payments: list[OfflineInvoicePayment]) -> bytes:
    """An invoice for someone without an account: lines with quantities, part payments, a promised date."""

    currency = invoice.currency
    cancelled = invoice.status == "cancelled"
    left = 0 if cancelled else invoice.amount_cents - invoice.paid_cents
    live = [p for p in payments if p.voided_at is None]

    pdf = _new_pdf(f"Invoice {invoice.number}")
    _header(pdf, "INVOICE", invoice.number)
    _parties(pdf, "BILL TO", _bill_to_lines(invoice))
    facts = [
        ("INVOICE NO.", invoice.number),
        ("ISSUED", _day(invoice.created_at)),
        ("DUE", _day(invoice.due_date) if invoice.due_date else "On receipt"),
    ]
    if left and invoice.balance_promised_on:
        facts.append(("PROMISED", _day(invoice.balance_promised_on)))
    _facts(pdf, facts)
    _items(pdf, _line_rows(invoice.lines, currency), with_qty=True)

    sums = [("Total", money(invoice.amount_cents, currency))]
    if invoice.paid_cents > 0:
        balance_label = "Balance due"
        if invoice.balance_promised_on and left:
            balance_label = f"Balance due, promised by {_day(invoice.balance_promised_on)}"
        sums += [("Paid to date", money(invoice.paid_cents, currency)), (balance_label, money(left, currency))]
    _sums(pdf, sums)

    if invoice.status == "part_paid":
        box_y = _total_box(pdf, "BALANCE DUE", money(left, currency))
        _stamp(pdf, "PART PAID", COBALT, box_y)
    elif invoice.status == "paid":
        box_y = _total_box(pdf, "TOTAL PAID", money(invoice.amount_cents, currency))
        _stamp(pdf, f"PAID {_day(invoice.paid_at).upper()}" if invoice.paid_at else "PAID", COBALT, box_y)
    elif cancelled:
        box_y = _total_box(pdf, "TOTAL", money(invoice.amount_cents, currency))
        _stamp(pdf, "CANCELLED", DANGER, box_y)
    else:
        box_y = _total_box(pdf, "TOTAL DUE", money(invoice.amount_cents, currency))
    _after_box(pdf, box_y)

    if live:
        _payments_table(pdf, live, currency)
    details = _lines(settings.INVOICE_PAYMENT_DETAILS)
    if left and details:
        _how_to_pay(pdf, invoice.number, None, details)
    if invoice.notes:
        _labelled(pdf, "NOTES", invoice.notes.replace("\r\n", "\n").split("\n"))
    _thanks(pdf, OFFLINE_THANKS)
    return bytes(pdf.output())


def render_receipt_pdf(receipt: OfflineReceipt) -> bytes:
    """A receipt for one payment against an invoice, or for money taken with no invoice."""

    currency = receipt.currency
    invoice = receipt.invoice
    pdf = _new_pdf(f"Receipt {receipt.number}")
    _header(pdf, "RECEIPT", receipt.number)
    _parties(pdf, "RECEIVED FROM", _bill_to_lines(receipt))
    _facts(pdf, [
        ("RECEIPT NO.", receipt.number),
        ("RECEIVED", _day(receipt.received_on)),
        ("METHOD", METHOD_LABELS.get(receipt.method, receipt.method)),
        ("FOR", invoice.number if invoice else "Direct payment"),
    ])

    amount = money(receipt.amount_cents, currency)
    if receipt.kind == "payment":
        title = f"Payment towards {invoice.number}: {invoice.title}" if invoice else "Payment towards an invoice"
        _items(pdf, [{"title": title, "amount": amount}], with_qty=False)
        _sums(pdf, [
            ("Amount received", amount),
            ("Invoice total", money(receipt.invoice_total_cents or 0, currency)),
            ("Paid to date", money(receipt.paid_to_date_cents or 0, currency)),
            ("Balance due", money(receipt.balance_after_cents or 0, currency)),
        ])
    else:
        _items(pdf, _line_rows(receipt.lines or [], currency), with_qty=True)
        _sums(pdf, [("Amount received", amount)])

    box_y = _total_box(pdf, "AMOUNT RECEIVED", amount)
    if receipt.voided_at is not None:
        _stamp(pdf, f"VOID {_day(receipt.voided_at).upper()}", DANGER, box_y)
    _after_box(pdf, box_y)

    details = []
    if receipt.reference:
        details.append(f"Reference: {receipt.reference}")
    if receipt.note:
        details.append(f"Note: {receipt.note}")
    if details:
        _labelled(pdf, "DETAILS", details)
    _thanks(pdf, OFFLINE_THANKS)
    return bytes(pdf.output())


def offline_pdf_filename(number: str) -> str:
    return f"KleeLab-{number}.pdf"
