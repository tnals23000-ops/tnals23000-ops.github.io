#!/usr/bin/env python3
"""Build assets/swiftinvoice-template.xlsx — the free invoice/quote template on the
SwiftInvoice pre-launch landing page (gate 2). Run from the repo root:

    python3 invoice-generator/tools/build_template.py

Two numbered sheets (English, Korean) plus a short "How to use" sheet. Amounts are
formulas, so the file is a working template rather than a picture of one.
"""
from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.properties import PageSetupProperties

INK = "101318"
GREY = "6B7280"
LINE = "D9DCE1"
SOFT = "F5F6F8"

thin = Side(style="thin", color=LINE)
hair = Border(bottom=thin)
head_border = Border(bottom=Side(style="medium", color=INK))

SHEETS = [
    {
        "name": "Invoice (EN)",
        "title": "INVOICE",
        "labels": {
            "bill": "Bill to",
            "terms": "Payment terms",
            "terms_value": "14 days",
            "no": "No.",
            "issued": "Issued",
            "due": "Due",
            "head": ["Description", "Qty", "Unit price", "Amount"],
            "subtotal": "Subtotal",
            "vat": "VAT",
            "total": "Total",
            "note": "Bank: KB 123-456-789012 · SWIFT KBBK   |   Replace the sample lines. Change the VAT rate in the total block if your country uses another one.",
            "money": '#,##0.00',
            "date": "yyyy-mm-dd",
        },
        "party": ["Northwind Atelier", "Torstraße 12, 10119 Berlin, DE", "VAT DE000000000"],
        "rows": [
            ("SS27 lookbook — design", 1, 1800),
            ("Retouch, per image", 12, 45),
            ("Print production", 1, 520),
        ],
    },
    {
        "name": "청구서 (KO)",
        "title": "청구서",
        "labels": {
            "bill": "청구 대상",
            "terms": "결제 조건",
            "terms_value": "14일 이내",
            "no": "번호",
            "issued": "발행일",
            "due": "납기일",
            "head": ["품목", "수량", "단가", "금액"],
            "subtotal": "공급가액",
            "vat": "부가세",
            "total": "합계",
            "note": "입금 계좌: 국민은행 123-456-789012   |   예시 항목을 지우고 쓰세요. 부가세율은 합계 칸에서 바꿀 수 있습니다.",
            "money": '"₩"#,##0',
            "date": "yyyy-mm-dd",
        },
        "party": ["노스윈드 아틀리에", "독일 베를린 Torstraße 12, 10119", "사업자등록번호 DE000000000"],
        "rows": [
            ("SS27 룩북 디자인", 1, 1800000),
            ("리터치 (컷당)", 12, 45000),
            ("인쇄 제작", 1, 520000),
        ],
    },
]

HOW_TO = [
    ("How to use", [
        "1. Replace the studio name, address, business number and bank line at the top and bottom.",
        "2. Put your client in the 'Bill to' block and add one line per item. Amount = Qty × Unit price is a formula.",
        "3. Subtotal, VAT and Total are formulas too. Change the VAT rate cell (10%) to the rate you charge; use 0 if you do not charge VAT.",
        "4. Print to PDF or send the file. For a quote, change the title to QUOTATION and add a valid-until date.",
        "This template is a document builder's starting point, not tax advice. Check what your country requires on an invoice.",
    ]),
    ("사용법", [
        "1. 위아래의 스튜디오 이름·주소·사업자등록번호·계좌를 본인 것으로 바꾸세요.",
        "2. '청구 대상'에 거래처를 적고 항목을 한 줄씩 넣으세요. 금액은 수량 × 단가 수식입니다.",
        "3. 공급가액·부가세·합계도 수식입니다. 부가세율 칸(10%)을 실제 세율로 바꾸고, 부가세를 받지 않으면 0으로 두세요.",
        "4. PDF로 인쇄하거나 파일을 그대로 보내세요. 견적서로 쓸 때는 제목을 견적서로 바꾸고 유효기간을 적으세요.",
        "이 템플릿은 문서 작성 출발점이며 세무 자문이 아닙니다. 인보이스에 꼭 들어가야 하는 항목은 본인 나라 규정을 확인하세요.",
    ]),
]


def style_header(ws, row, labels):
    for col, text in enumerate(labels, start=1):
        c = ws.cell(row=row, column=col, value=text)
        c.font = Font(name="Helvetica", bold=True, color="FFFFFF", size=10)
        c.fill = PatternFill("solid", fgColor=INK)
        c.alignment = Alignment(horizontal="right" if col > 1 else "left", vertical="center")
        c.border = head_border
    ws.row_dimensions[row].height = 22


def build_sheet(wb, spec, first=False):
    ws = wb.active if first else wb.create_sheet()
    ws.title = spec["name"]
    L = spec["labels"]
    ws.sheet_view.showGridLines = False

    widths = {"A": 40, "B": 8, "C": 14, "D": 16, "E": 12, "F": 18}
    for col, w in widths.items():
        ws.column_dimensions[col].width = w

    ws.merge_cells("A1:D1")
    ws["A1"] = "YOUR STUDIO"
    ws["A1"].font = Font(name="Helvetica", bold=True, size=16, color=INK)
    for r, text in zip((2, 3, 4), (
        "12 Yeonmujang-gil, Seongdong-gu, Seoul",
        "hello@yourstudio.example · +82 10 0000 0000",
        "Business No. 123-45-67890 · VAT No. 123-45-67890",
    )):
        ws.merge_cells(f"A{r}:D{r}")
        c = ws[f"A{r}"]
        c.value = text
        c.font = Font(name="Helvetica", size=9, color=GREY)

    ws.merge_cells("E1:F1")
    ws["E1"] = spec["title"]
    ws["E1"].font = Font(name="Helvetica", bold=True, size=18, color=INK)
    ws["E1"].alignment = Alignment(horizontal="right")

    meta = [(L["no"], "INV-2026-001"), (L["issued"], None), (L["due"], None)]
    for i, (label, value) in enumerate(meta, start=2):
        ws[f"E{i}"] = label
        ws[f"E{i}"].font = Font(name="Helvetica", size=9, color=GREY)
        ws[f"E{i}"].alignment = Alignment(horizontal="right")
        f = ws[f"F{i}"]
        if value:
            f.value = value
            f.font = Font(name="Helvetica", size=9, color=INK)
            f.alignment = Alignment(horizontal="right")
        else:
            f.value = "=TODAY()"
            f.number_format = L["date"]
            f.font = Font(name="Helvetica", size=9, color=INK)
            f.alignment = Alignment(horizontal="right")

    ws["A6"] = L["bill"]
    ws["A6"].font = Font(name="Helvetica", bold=True, size=9, color=GREY)
    ws["E6"] = L["terms"]
    ws["E6"].font = Font(name="Helvetica", bold=True, size=9, color=GREY)
    ws.merge_cells("E6:F6")
    ws["E6"].alignment = Alignment(horizontal="right")
    ws["E7"] = L["terms_value"]
    ws.merge_cells("E7:F7")
    ws["E7"].font = Font(name="Helvetica", size=10)
    ws["E7"].alignment = Alignment(horizontal="right")
    ws["A7"] = spec["party"][0]
    ws["A7"].font = Font(name="Helvetica", bold=True, size=11)
    ws["A8"] = spec["party"][1]
    ws["A8"].font = Font(name="Helvetica", size=9, color=GREY)
    ws["A9"] = spec["party"][2]
    ws["A9"].font = Font(name="Helvetica", size=9, color=GREY)

    head_row = 12
    style_header(ws, head_row, L["head"])

    first_item = head_row + 1
    last_item = first_item + 9
    for i in range(10):
        r = first_item + i
        if i < len(spec["rows"]):
            desc, qty, unit = spec["rows"][i]
            ws.cell(row=r, column=1, value=desc)
            ws.cell(row=r, column=2, value=qty)
            ws.cell(row=r, column=3, value=unit)
        else:
            ws.cell(row=r, column=1, value=None)
            ws.cell(row=r, column=2, value=None)
            ws.cell(row=r, column=3, value=None)
        amt = ws.cell(row=r, column=4, value=f'=IF(AND(ISNUMBER(B{r}),ISNUMBER(C{r})),B{r}*C{r},"")')
        amt.number_format = L["money"]
        for col in range(1, 5):
            cell = ws.cell(row=r, column=col)
            cell.border = hair
            cell.font = Font(name="Helvetica", size=10)
            if col == 2:
                cell.alignment = Alignment(horizontal="right")
            elif col >= 3:
                cell.alignment = Alignment(horizontal="right")
                cell.number_format = L["money"] if col == 3 else cell.number_format

    sub_row = last_item + 2
    vat_row = sub_row + 1
    total_row = vat_row + 1

    ws.cell(row=sub_row, column=3, value=L["subtotal"]).alignment = Alignment(horizontal="right")
    s = ws.cell(row=sub_row, column=4, value=f"=SUM(D{first_item}:D{last_item})")
    ws.cell(row=vat_row, column=3, value=L["vat"]).alignment = Alignment(horizontal="right")
    vat_rate_cell = ws.cell(row=vat_row, column=2, value=0.1)
    vat_rate_cell.number_format = "0%"
    vat_rate_cell.font = Font(name="Helvetica", size=10, color=GREY)
    vat_rate_cell.alignment = Alignment(horizontal="right")
    v = ws.cell(row=vat_row, column=4, value=f"=D{sub_row}*B{vat_row}")
    t = ws.cell(row=total_row, column=4, value=f"=D{sub_row}+D{vat_row}")

    for r, cell in ((sub_row, s), (vat_row, v), (total_row, t)):
        cell.number_format = L["money"]
        cell.font = Font(name="Helvetica", size=10, bold=(r == total_row))
        cell.alignment = Alignment(horizontal="right")
        cell.border = hair
    ws.cell(row=total_row, column=3, value=L["total"])
    ws.cell(row=total_row, column=3).font = Font(name="Helvetica", size=10, bold=True)
    ws.cell(row=total_row, column=3).alignment = Alignment(horizontal="right")
    for col in range(1, 5):
        c = ws.cell(row=total_row, column=col)
        c.border = Border(top=Side(style="medium", color=INK), bottom=thin)

    note_row = total_row + 3
    ws.merge_cells(start_row=note_row, start_column=1, end_row=note_row, end_column=6)
    note = ws.cell(row=note_row, column=1, value=L["note"])
    note.font = Font(name="Helvetica", size=8, color=GREY, italic=True)
    note.alignment = Alignment(wrap_text=True, vertical="top")
    ws.row_dimensions[note_row].height = 28

    ws.print_area = f"A1:F{note_row}"
    ws.page_setup.orientation = "portrait"
    ws.page_setup.paperSize = ws.PAPERSIZE_A4
    ws.page_setup.fitToWidth = 1
    ws.sheet_properties.pageSetUpPr = PageSetupProperties(fitToPage=True)
    ws.print_options.horizontalCentered = True

    return ws


def build_howto(wb):
    ws = wb.create_sheet("How to use")
    ws.sheet_view.showGridLines = False
    ws.column_dimensions["A"].width = 104
    row = 1
    for title, lines in HOW_TO:
        c = ws.cell(row=row, column=1, value=title)
        c.font = Font(name="Helvetica", bold=True, size=13, color=INK)
        row += 1
        for line in lines:
            c = ws.cell(row=row, column=1, value=line)
            c.font = Font(name="Helvetica", size=9, color="49505B")
            c.alignment = Alignment(wrap_text=True, vertical="top")
            ws.row_dimensions[row].height = 26
            row += 1
        row += 1


def main():
    wb = Workbook()
    for i, spec in enumerate(SHEETS):
        build_sheet(wb, spec, first=(i == 0))
    build_howto(wb)
    out = "invoice-generator/assets/swiftinvoice-template.xlsx"
    wb.save(out)
    print("wrote", out)


if __name__ == "__main__":
    main()
