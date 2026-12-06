from pathlib import Path
import re
import sys

LINK = """<link rel="stylesheet" href="/amfs-home.css">
<a class="amfs-home" href="/" aria-label="Înapoi la prima pagină" title="Prima pagină">
  <img src="/amfs-home-school.webp" width="146" height="150" alt="">
</a>
"""

BACK_LINK = '<a class="amfs-back" href="{href}" aria-label="Înapoi" title="Înapoi"></a>'
ANCHOR = re.compile(r'<a\b[^>]*>', re.IGNORECASE)
CLASSES = re.compile(r'\bclass\s*=\s*(["\'])(.*?)\1', re.IGNORECASE)
BACK_CLASSES = {"back", "cabinet-back", "table-back", "amfs-back"}

def add_back_button(html, relative):
    found = False

    def reuse(match):
        nonlocal found
        tag = match.group()
        attr = CLASSES.search(tag)
        if not attr or not BACK_CLASSES.intersection(attr.group(2).split()):
            if "data-amfs-back" in tag:
                found = True
            return tag
        found = True
        if "amfs-back" in attr.group(2).split():
            return tag
        return tag[:attr.end(2)] + " amfs-back" + tag[attr.end(2):]

    html = ANCHOR.sub(reuse, html)
    if found:
        return html, ""
    parent = relative.parent
    if relative.name == "index.html":
        parent = parent.parent
    href = "/" if parent == Path(".") else "/" + parent.as_posix() + "/"
    return html, BACK_LINK.format(href=href) + "\n"

def add_home_button(root):
    for page in root.rglob("*.html"):
        relative = page.relative_to(root)
        if relative.parts[0] == "descarca":
            continue
        html = page.read_text(encoding="utf-8")
        if 'class="amfs-home"' in html:
            continue
        if relative == Path("index.html"):
            if '/amfs-home.css' not in html:
                before, end, after = html.rpartition("</html>")
                style = LINK.splitlines(keepends=True)[0]
                page.write_text(before + style + end + after, encoding="utf-8")
            continue
        html, back = add_back_button(html, relative)
        end = re.search(r"</body\s*>|</html\s*>", html, re.IGNORECASE)
        offset = end.start() if end else len(html)
        page.write_text(html[:offset] + LINK + back + html[offset:], encoding="utf-8")

if __name__ == "__main__":
    add_home_button(Path(sys.argv[1]))
