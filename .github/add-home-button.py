from pathlib import Path
import re
import sys

LINK = """<link rel="stylesheet" href="/amfs-home.css">
<a class="amfs-home" href="/" aria-label="Înapoi la prima pagină" title="Prima pagină">
  <img src="/amfs-home-school.webp" width="146" height="150" alt="">
</a>
"""

FULLSCREEN = """<style>
.amfs-fullscreen-control,.amfs-rotate-notice {
  position:fixed; z-index:101; bottom:max(6px,env(safe-area-inset-bottom));
  left:50%; transform:translateX(-50%); margin:0; padding:5px 9px;
  border:1px solid #163d34; border-radius:8px; background:#fffaf0;
  color:#163d34; font:600 13px/1.3 system-ui,sans-serif;
}
.amfs-fullscreen-control {cursor:pointer}
.amfs-fullscreen-control[hidden],.amfs-rotate-notice[hidden] {display:none!important}
.amfs-fullscreen-control:not([hidden]) + .amfs-rotate-notice {bottom:calc(max(6px,env(safe-area-inset-bottom)) + 34px)}
body:has(#board:not([hidden]) #fullscreen) > .amfs-fullscreen-control {display:none}
</style>
<script id="amfs-fullscreen">
(() => {
  const root = document.documentElement;
  const mobile = matchMedia('(pointer: coarse)');
  const portrait = matchMedia('(orientation: portrait)');
  const supported = document.fullscreenEnabled && typeof root.requestFullscreen === 'function';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'amfs-fullscreen-control';
  const notice = document.createElement('p');
  notice.className = 'amfs-rotate-notice';
  notice.textContent = 'Rotește telefonul pe orizontală.';
  notice.setAttribute('role', 'status');
  document.body.append(button, notice);

  let attempted = false;
  function refreshControls() {
    button.hidden = !supported;
    button.textContent = document.fullscreenElement ? 'Ieși din ecran complet' : 'Ecran complet';
    notice.hidden = !(mobile.matches && portrait.matches);
  }

  async function enterFullscreen() {
    attempted = true;
    try {
      await root.requestFullscreen();
    } catch {
      refreshControls();
    }
  }

  button.addEventListener('click', () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(refreshControls);
    } else {
      enterFullscreen();
    }
  });

  document.addEventListener('click', event => {
    if (attempted || !supported || !event.isTrusted || event.defaultPrevented || document.fullscreenElement) return;
    if (event.target.closest('a, input, textarea, select, [contenteditable], #fullscreen, .amfs-fullscreen-control')) return;
    enterFullscreen();
  });

  document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement) {
      attempted = true;
      if (mobile.matches && screen.orientation?.lock) {
        screen.orientation.lock('landscape').catch(refreshControls);
      }
    }
    refreshControls();
  });

  portrait.addEventListener?.('change', refreshControls);
  refreshControls();
})();
</script>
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
        if 'id="amfs-fullscreen"' not in html:
            end = re.search(r"</body\s*>|</html\s*>", html, re.IGNORECASE)
            offset = end.start() if end else len(html)
            html = html[:offset] + FULLSCREEN + html[offset:]
            page.write_text(html, encoding="utf-8")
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
