from pathlib import Path
import re
import sys

LINK = """<link rel="stylesheet" href="/amfs-home.css">
<a class="amfs-home" href="/" aria-label="Înapoi la prima pagină" title="Prima pagină">
  <img src="/amfs-home-school.webp" width="146" height="150" alt="">
</a>
"""

def add_home_button(root):
    for page in root.rglob("*.html"):
        relative = page.relative_to(root)
        if relative == Path("index.html") or relative.parts[0] == "descarca":
            continue
        html = page.read_text(encoding="utf-8")
        if 'class="amfs-home"' in html:
            continue
        end = re.search(r"</body\s*>|</html\s*>", html, re.IGNORECASE)
        offset = end.start() if end else len(html)
        page.write_text(html[:offset] + LINK + html[offset:], encoding="utf-8")

if __name__ == "__main__":
    add_home_button(Path(sys.argv[1]))
