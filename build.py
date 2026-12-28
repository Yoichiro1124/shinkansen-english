# すべてを1つのHTMLにまとめる: python3 build.py → dist/index.html
import re, pathlib
d = pathlib.Path(__file__).parent
h = (d/'index.html').read_text()
h = h.replace('<link rel="stylesheet" href="style.css">', '<style>\n' + (d/'style.css').read_text() + '</style>')
h = re.sub(r'<script src="([a-z]+\.js)"></script>', lambda m: '<script>\n' + (d/m[1]).read_text() + '</script>\n', h)
(d/'dist').mkdir(exist_ok=True); (d/'dist/index.html').write_text(h)
