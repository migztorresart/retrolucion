"""Package the GitHub Pages folder as retrolucion.zip. Every script link in index.html gets the same version stamp
(?v=...), so a browser that kept old copies of some files fetches the whole new set together instead of mixing versions."""
import os, re, shutil, time, zipfile, json
SRC = os.path.dirname(os.path.abspath(__file__)); OUT = '/mnt/user-data/outputs/retrolucion.zip'
v = time.strftime('%Y%m%d%H%M')
html = open(os.path.join(SRC, 'index.html'), encoding='utf-8').read()
html = re.sub(r'<script src="((?!https?:)[^"?]+\.js)"', lambda m: f'<script src="{m.group(1)}?v={v}"', html)
# the service worker: the version and the full list of files to save for offline play (the addresses exactly as the page asks for them)
files = ['./', 'index.html', 'manifest.json'] + re.findall(r'<script src="((?!https?:)[^"]+)"', html)
for d in ['icons']:
    for f in sorted(os.listdir(os.path.join(SRC, d))): files.append(f'{d}/{f}')
sw = open(os.path.join(SRC, 'sw.template.js'), encoding='utf-8').read().replace('__VERSION__', v).replace('__FILES__', json.dumps(files, indent=1))
if os.path.exists(OUT): os.remove(OUT)
with zipfile.ZipFile(OUT, 'w', zipfile.ZIP_DEFLATED) as z:
    z.writestr('index.html', html)
    z.writestr('sw.js', sw)
    for f in ['README.md', 'build.py', 'pack.py', 'manifest.json', 'sw.template.js']: z.write(os.path.join(SRC, f), f)
    for d in ['engine', 'stages', 'icons']:
        for root, _, files in os.walk(os.path.join(SRC, d)):
            for f in files: p = os.path.join(root, f); z.write(p, os.path.relpath(p, SRC))
print('version', v, '->', OUT)
