#!/usr/bin/env python3
"""
build.py — bundles src/ into one self-contained index.html
(fonts, avatar and the dotted world-map mask are inlined so the file
works offline and inside sandboxed previews with no network access).
"""
import base64
import pathlib

ROOT = pathlib.Path(__file__).parent
SRC = ROOT / "src"
ASSETS = ROOT / "assets"


def b64(path, mime):
    data = base64.b64encode(pathlib.Path(path).read_bytes()).decode()
    return f"data:{mime};base64,{data}"


def main():
    html = (SRC / "index.template.html").read_text()
    css = (SRC / "style.css").read_text()
    js = (SRC / "app.js").read_text()
    fonts = (SRC / "fonts.css").read_text()

    world = b64(ASSETS / "worldmask.png", "image/png")
    avatar = b64(ASSETS / "avatar.jpg", "image/jpeg")

    css = css.replace(":root{", ':root{\n  --worldmask:url("%s");' % world, 1)

    out = (html
           .replace("{{FONTS}}", fonts)
           .replace("{{CSS}}", css)
           .replace("{{JS}}", js)
           .replace("{{AVATAR}}", avatar))

    (ROOT / "index.html").write_text(out)
    kb = len(out.encode()) / 1024
    print(f"built index.html  ({kb:.1f} KB)")


if __name__ == "__main__":
    main()
