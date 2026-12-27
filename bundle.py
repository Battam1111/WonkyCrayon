"""Everything a web page needs in one file, and the colours as CSS variables if a second name is given.

    python bundle.py crayon.js [crayon.css [selectors that are dark, ':root[data-theme="dark"]' if not given]]

Copyright 2026 Yanjun Chen, PolyForm Noncommercial License 1.0.0 (see LICENSE.md). SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
"""
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
PARTS = ["src/crayon.js", "cast/leads.js", "src/page.js", "cast/essays.js"]  # in the order they load; each keeps its own notice

if len(sys.argv) < 2:
    sys.exit(__doc__)
js = [(HERE / p).read_text(encoding="utf-8") for p in PARTS]
Path(sys.argv[1]).write_text("\n".join(js), encoding="utf-8", newline="\n")
if len(sys.argv) > 2:
    css = []
    for theme, where in (("light", ":root"), ("dark", sys.argv[3] if len(sys.argv) > 3 else ':root[data-theme="dark"]')):
        inks = re.findall(r"(\w+): '(#\w+)'", re.search(rf"^    {theme}: \{{(.*)\}},$", js[0], re.M).group(1))
        css += [where + " {", *(f"  --ck-{name}: {value};" for name, value in inks), "}"]
    Path(sys.argv[2]).write_text("/* From INKS in src/crayon.js of Wonky Crayon, by its bundle.py: change them there. */\n" + "\n".join(css) + "\n", encoding="utf-8", newline="\n")
