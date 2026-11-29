"""Check generated print artifacts, not production data or a reference PDF."""
import json
from pathlib import Path
import pymupdf

root = Path(__file__).resolve().parents[1] / 'artifacts'
reports = []
for name in ['false', 'true', 'long-table']:
    path = root / f'movie2song-type-print-{name}.pdf'
    doc = pymupdf.open(path)
    headers = []
    legend_checks = []
    for number, page in enumerate(doc):
        words = page.get_text('words')
        assert not any(word[4] == 'Questio' for word in words), 'Question header was split'
        if any(word[4] == 'Question' for word in words):
            headers.append(number + 1)
            if name == 'true' and len(headers) == 1:
                page.get_pixmap(matrix=pymupdf.Matrix(1.5, 1.5)).save(root / 'movie2song-type-print-table.png')
        for legend in page.search_for('Circle = one human song choice'):
            titles = [r for r in page.search_for('Turning Down the Role') if r.y0 > legend.y1]
            gap = min((r.y0-legend.y1 for r in titles), default=None)
            if legend.y0 < page.rect.height * .65:
                assert gap is not None and gap < 140, 'Large unfilled gap after legend'
            legend_checks.append(dict(page=number+1,gap_to_scene_title_points=gap))
    assert len(headers) >= (4 if name == 'long-table' else 2), 'Missing or unrepeated table headers'
    reports.append(dict(file=path.name,question_header_pages=headers,headers_unbroken=True,
                        legend_checks=legend_checks,long_table_fixture=name=='long-table'))
(root / 'movie2song-type-print-checks.json').write_text(json.dumps(reports,indent=2)+'\n',encoding='utf-8')
print(json.dumps(reports,indent=2))
