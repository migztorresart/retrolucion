"""Package the GitHub Pages folder as retrolucion.zip. Every script link in index.html gets the same version stamp
(?v=...), so a browser that kept old copies of some files fetches the whole new set together instead of mixing versions."""
import os, re, shutil, time, zipfile
SRC = os.path.dirname(os.path.abspath(__file__)); OUT = '/mnt/user-data/outputs/retrolucion.zip'
v = time.strftime('%Y%m%d%H%M')
html = open(os.path.join(SRC, 'index.html'), encoding='utf-8').read()
html = re.sub(r'<script src="((?!https?:)[^"?]+\.js)"', lambda m: f'<script src="{m.group(1)}?v={v}"', html)
if os.path.exists(OUT): os.remove(OUT)
with zipfile.ZipFile(OUT, 'w', zipfile.ZIP_DEFLATED) as z:
    z.writestr('index.html', html)
    for f in ['README.md', 'build.py', 'pack.py']: z.write(os.path.join(SRC, f), f)
    for d in ['engine', 'stages']:
        for root, _, files in os.walk(os.path.join(SRC, d)):
            for f in files: p = os.path.join(root, f); z.write(p, os.path.relpath(p, SRC))
print('version', v, '->', OUT)
