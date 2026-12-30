#!/usr/bin/env python3
"""Vérifie le contraste (WCAG 2.2) des jetons de src/index.css, en clair et en sombre."""
import re, sys, pathlib

css = (pathlib.Path(__file__).resolve().parent.parent / "src/index.css").read_text()

def tokens(block):
    return dict(re.findall(r"--color-([\w-]+):\s*(#[0-9a-fA-F]{6})", block))

light = tokens(css[css.index("@theme {"):css.index(':root[data-theme="dark"]')])
dark = {**light, **tokens(re.search(r':root\[data-theme="dark"\] \{(.*?)\}', css, re.S).group(1))}
light["white"] = dark["white"] = "#ffffff"

def lum(h):
    def f(c):
        c /= 255
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (int(h[i:i + 2], 16) for i in (1, 3, 5))
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)

def ratio(a, b):
    x, y = sorted((lum(a), lum(b)), reverse=True)
    return (x + 0.05) / (y + 0.05)

# (texte, fond, minimum) : 4,5 pour du texte courant, 3 pour les grands chiffres et les icônes.
PAIRS = []
for bg in ("bg", "surface", "raised", "sand"):
    PAIRS += [("ink", bg, 4.5), ("muted", bg, 4.5), ("brand-ink", bg, 4.5), ("price", bg, 4.5), ("star", bg, 3)]
PAIRS += [("white", "brand", 4.5), ("white", "brand-deep", 4.5), ("brand-ink", "brand-soft", 4.5), ("ink", "brand-soft", 4.5),
          ("gombo", "gombo-bg", 4.5), ("closed-ink", "closed-bg", 4.5), ("warn-ink", "warn-bg", 4.5),
          ("danger", "surface", 4.5), ("white", "mango", 3)]

bad = 0
for name, t in (("clair", light), ("sombre", dark)):
    for fg, bg, mini in PAIRS:
        r = ratio(t[fg], t[bg])
        if r < mini:
            bad += 1
            print(f"ÉCHEC {name}: {fg} sur {bg} = {r:.2f} (min {mini})")
print(f"{len(PAIRS) * 2} paires vérifiées, {bad} en échec")
sys.exit(1 if bad else 0)
