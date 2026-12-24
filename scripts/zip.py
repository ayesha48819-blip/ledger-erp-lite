#!/usr/bin/env python3
"""Package the deliverable:  python3 scripts/zip.py  →  ../ledger-erp-lite.zip
Folder ka poora content (git, node_modules, screenshots aur zip files chhor kar)."""
import pathlib, zipfile

root = pathlib.Path(__file__).resolve().parent.parent
out = root.parent / 'ledger-erp-lite.zip'
SKIP_DIRS = {'.git', 'node_modules', '__pycache__', 'shots', '.venv', 'test-results', 'playwright-report'}
SKIP_EXT = {'.zip', '.pyc'}

with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for p in sorted(root.rglob('*')):
        rel = p.relative_to(root)
        if any(part in SKIP_DIRS for part in rel.parts):
            continue
        if p.is_dir() or p.suffix in SKIP_EXT:
            continue
        z.write(p, f'ledger-erp-lite/{rel}')

z = zipfile.ZipFile(out)
print(f'wrote {out} ({out.stat().st_size/1024:.1f} KB, {len(z.infolist())} files)')
for i in z.infolist():
    print(f'  {i.file_size:>8,}  {i.filename}')
