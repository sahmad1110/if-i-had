"""Bundle this folder into a single file. Requires Python 3.8+."""
from pathlib import Path
from base64 import b64encode

root = Path(__file__).resolve().parent
html = (root / 'index.html').read_text(encoding='utf8')
css = (root / 'style.css').read_text(encoding='utf8')
types = {'.ttf': 'font/ttf', '.woff': 'font/woff', '.webp': 'image/webp', '.mp3': 'audio/mpeg'}
for asset in sorted((root / 'assets').iterdir()):
    if asset.suffix == '.txt':
        css += '\n/*' + asset.read_text(encoding='utf8').replace('*/', '* /') + '*/'
    elif asset.suffix in types:
        rel = 'assets/' + asset.name
        data = 'data:' + types[asset.suffix] + ';base64,' + b64encode(asset.read_bytes()).decode('ascii')
        html = html.replace(rel, data)
        css = css.replace(rel, data)
html = html.replace('<link href="style.css" rel="stylesheet">', '<style>' + css + '</style>')
for file in ('engine.js', 'world.js'):
    html = html.replace('<script src="' + file + '"></script>', '<script>' + (root / file).read_text(encoding='utf8') + '</script>')
(root / 'If-I-Had.html').write_text(html, encoding='utf8')
