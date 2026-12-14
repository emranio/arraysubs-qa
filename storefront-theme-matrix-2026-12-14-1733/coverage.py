from collections import Counter
import json
from pathlib import Path

run = Path(__file__).parent
results = run / 'results'
theme_names = {
    'twentytwentyfive': 'Twenty Twenty-Five',
    'astra': 'Astra',
    'kadence': 'Kadence',
    'blocksy': 'Blocksy',
    'oceanwp': 'OceanWP',
    'generatepress': 'GeneratePress',
    'neve': 'Neve',
}
ignore_before_final = {
    'commerce-empty-desktop', 'commerce-empty-mobile',
    'commerce-blockcart-desktop','commerce-blockcart-mobile',
    'commerce-blockcheckout-desktop','commerce-blockcheckout-mobile',
    'commerce-drawer-desktop-wc','commerce-drawer-mobile-wc',
}
coverage_head = '''# Storefront theme coverage

This index groups browser observations by theme, surface and viewport. The raw logs include repeated captures and harness retries. The report separates confirmed defects from test-fixture limitations and transient measurements. Fixture screens were opened without committing transactions.

'''
out = [coverage_head]
for slug, name in theme_names.items():
    file = results / slug / 'observations.jsonl'
    if not file.exists():
        continue
    folder = file.parent
    rows = [json.loads(row) for row in file.read_text().splitlines() if row.strip()]
    final = {}
    for row in rows:
        case = row['scenario']
        row_width = row.get('width')
        role = row.get('stage', '')
        if case.startswith('commerce') and case in ignore_before_final:
            if 'rowWidth' in row:
                role = 'geometry'
            elif not row.get('actualTheme') and row.get('reason'):
                continue
        phase = row.get('step', '') if any(k in row for k in ('kind', 'stage', 'error', 'status')) else ''
        key = (case, row_width, role, phase)
        final[key] = row
    out += [f'## {name}\n', f'[{slug} observations](results/{slug}/observations.jsonl)\n',
            '| Screen | Width | Route | Browser observation |',
            '|---|---:|---|---|']
    for (case, width, role, _), row in sorted(final.items(),key=lambda x: (x[0][0],x[0][1] or 0,x[0][2],x[0][3])):
        if case.endswith('cleanup'):
            continue
        value = row.get('ok')
        outcome = 'Rendered' if value is True else 'Review' if value is False else 'Conditional'
        detail = row.get('error') or row.get('reason') or row.get('kind') or row.get('step') or role
        if row.get('overflow',0)>2:
            detail = f"Document width exceeded viewport by {row['overflow']}px"
        if 'alignmentDelta' in row and row['alignmentDelta'] is not None:
            detail = f"Price column edge difference {row['alignmentDelta']}px"
        detail = str(detail).replace('|','&#124;').split('\n')[0][:165]
        route = row.get('route', '—')
        out.append(f"| {case} | {width or '—'} | {route} | {outcome}{' · ' + detail if detail else ''} |")
    out.append('')
(run/'coverage.md').write_text('\n'.join(out) + '\n')
