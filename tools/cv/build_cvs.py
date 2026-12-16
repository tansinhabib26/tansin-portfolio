"""Build the web CVs in assets/cv/ from the JSON sources in this folder.

    pip install reportlab
    python3 tools/cv/build_cvs.py

For a private copy with a phone number (never commit it), run:

    python3 tools/cv/build_cvs.py --phone "+358 ..." --out ~/cv-private

Each JSON file holds one CV: a header and a list of sections. A block is either
a "para" or a "bullet", and its text may use <b>...</b> for bold. Edit the JSON,
run the script and commit both the JSON and the PDF.
"""
import argparse
import json
from pathlib import Path

from reportlab.lib.colors import Color, black
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import (HRFlowable, Image, KeepTogether, Paragraph,
                                SimpleDocTemplate, Spacer, Table, TableStyle)

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
PHOTO = ROOT / 'assets' / 'tansin-habib.jpg'
NAVY = Color(0.121569, 0.227451, 0.372549)
GREY = Color(0.45, 0.45, 0.45)
MARGIN = 45.35

S = {
    'name': ParagraphStyle('name', fontName='Helvetica-Bold', fontSize=22, leading=26, textColor=NAVY),
    'title': ParagraphStyle('title', fontName='Helvetica-Bold', fontSize=11.5, leading=14, spaceBefore=4, spaceAfter=4),
    'contact': ParagraphStyle('contact', fontName='Helvetica', fontSize=9, leading=12),
    'summary': ParagraphStyle('summary', fontName='Helvetica', fontSize=9, leading=12, spaceBefore=4),
    'h': ParagraphStyle('h', fontName='Helvetica-Bold', fontSize=11, leading=14, textColor=NAVY, spaceBefore=8, spaceAfter=2, keepWithNext=1),
    'p': ParagraphStyle('p', fontName='Helvetica', fontSize=9.5, leading=12.8, spaceBefore=1),
    'item': ParagraphStyle('item', fontName='Helvetica', fontSize=9.5, leading=12.8, spaceBefore=4),
    'b': ParagraphStyle('b', fontName='Helvetica', fontSize=9.5, leading=12.8, leftIndent=10,
                        bulletIndent=0, bulletFontSize=8),
}


def footer(canvas, doc):
    if doc.page < 2:
        return
    canvas.saveState()
    canvas.setFont('Helvetica', 7.5)
    canvas.setFillColor(GREY)
    canvas.drawRightString(A4[0] - MARGIN, 28, f'{doc.title_name} · page {doc.page}')
    canvas.restoreState()


def build(src: Path, out_dir: Path, phone: str = ''):
    cv = json.loads(src.read_text(encoding='utf-8'))
    h = cv['header']
    out = out_dir / cv['file']
    if phone:
        first = h['contact'][0].split(' · ')
        h['contact'][0] = ' · '.join([first[0], phone] + first[1:])
    doc = SimpleDocTemplate(str(out), pagesize=A4, leftMargin=MARGIN, rightMargin=MARGIN,
                            topMargin=MARGIN, bottomMargin=MARGIN + 6,
                            title=cv['pdf_title'], subject=cv['pdf_subject'], author=cv['pdf_author'],
                            creator='', producer='ReportLab PDF Library - (opensource)')
    doc.title_name = cv['pdf_author']

    left = [Paragraph(h['name'], S['name']), Paragraph(h['title'], S['title'])]
    left += [Paragraph(c, S['contact']) for c in h['contact']]
    left.append(Paragraph(h['summary'], S['summary']))
    photo = Image(str(PHOTO), width=85, height=102)
    head = Table([[left, photo]], colWidths=[doc.width - 95, 95])
    head.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('ALIGN', (1, 0), (1, 0), 'RIGHT'),
                              ('LEFTPADDING', (0, 0), (-1, -1), 0), ('RIGHTPADDING', (0, 0), (-1, -1), 0),
                              ('TOPPADDING', (0, 0), (-1, -1), 0), ('BOTTOMPADDING', (0, 0), (-1, -1), 0)]))
    story = [head, Spacer(1, 10), HRFlowable(width='100%', thickness=1, color=NAVY, spaceAfter=4)]

    for sec in cv['sections']:
        story.append(Paragraph(sec['title'], S['h']))
        group = []
        for i, blk in enumerate(sec['blocks']):
            if blk['type'] == 'bullet':
                group.append(Paragraph(blk['text'], S['b'], bulletText='•'))
                continue
            if group:
                story.append(KeepTogether(group))
            style = S['item'] if i and sec['title'] in ('PROJECTS', 'EXPERIENCE') else S['p']
            group = [Paragraph(blk['text'], style)]
        if group:
            story.append(KeepTogether(group))
    doc.build(story, onFirstPage=footer, onLaterPages=footer)
    print('wrote', out)


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--phone', default='', help='add a phone number after the city (private copies only)')
    ap.add_argument('--out', type=Path, default=ROOT / 'assets' / 'cv', help='output folder')
    args = ap.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    for f in sorted(HERE.glob('*.json')):
        build(f, args.out, args.phone)
