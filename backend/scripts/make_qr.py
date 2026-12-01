"""Create printable QR codes (PNG and SVG) for the wall and the three challenges.

Usage: python scripts/make_qr.py https://public-address-of-the-app
"""

import sys
from pathlib import Path

import segno

PAGES = {
    "wall": "/wall",
    "meme": "/c/meme",
    "coffee": "/c/coffee",
    "compliments": "/c/compliments",
}

if len(sys.argv) != 2:
    sys.exit(__doc__)

base = sys.argv[1].rstrip("/")
out = Path(__file__).resolve().parents[2] / "qr"
out.mkdir(exist_ok=True)
for name, path in PAGES.items():
    code = segno.make(base + path, error="q")
    code.save(str(out / f"{name}.png"), scale=20, border=4)
    code.save(str(out / f"{name}.svg"), scale=10, border=4)
print(f"QR codes for {base} written to {out}")
