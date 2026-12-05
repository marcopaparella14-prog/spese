"""Ricrea ../index.html da app.css, app.js e template.html (python3 build.py)."""
import base64, pathlib
here = pathlib.Path(__file__).resolve().parent
out = here.parent
b64 = lambda n: "data:image/png;base64," + base64.b64encode((out / "icons" / n).read_bytes()).decode()
html = (here / "template.html").read_text()
html = (html.replace("{{FAVICON}}", b64("favicon-64.png")).replace("{{ICON180}}", b64("icon-180.png"))
        .replace("{{CSS}}", (here / "app.css").read_text()).replace("{{JS}}", (here / "app.js").read_text())
        .replace("{{SEED}}", ""))
(out / "index.html").write_text(html)
print("index.html ricreato", len(html))
