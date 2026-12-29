"""Build a single-file preview (every built chapter unlocked, progress not saved) (retrolucion-preview.html) from index.html by inlining local scripts.
Run: python3 build.py"""
import re, pathlib
root = pathlib.Path(__file__).parent
html = (root / 'index.html').read_text()
def inline(m):
    src = m.group(1)
    if src.startswith('http'):
        return m.group(0)
    return '<script>\n' + (root / src).read_text() + '\n</script>'
html = re.sub(r'<script src="([^"]+)"></script>', inline, html)
# images the single file can't reach as separate files: embed them
import base64
for img in ['icons/support-button.png']:
    data = base64.b64encode((root / img).read_bytes()).decode()
    html = html.replace(f'src="{img}"', f'src="data:image/png;base64,{data}"')
html = html.replace('<!-- engine -->', '<script>window.RETRO_PREVIEW = true;</script>', 1)
(root / 'retrolucion-preview.html').write_text(html)
print('built', len(html), 'bytes')
