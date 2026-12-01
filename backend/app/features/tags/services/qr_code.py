"""QR codes in the sticker style, the same look as design/gen-qr.cjs: round dots for the data,
the two top finder patterns as eyes (blue pupil). Rounded-square finders and error correction Q,
because round finders and level M failed decoder tests (see design/README.md)."""

import segno

INK = "#15171E"
BLUE = "#3355B3"
MAX_VERSION = 6  # bigger codes have more alignment patterns than this style draws


def _finder(x: int, y: int, eye: bool) -> str:
    s = f'<rect x="{x + 0.5}" y="{y + 0.5}" width="6" height="6" rx="1.6" fill="none" stroke="{INK}" stroke-width="1"/>'
    s += f'<rect x="{x + 2}" y="{y + 2}" width="3" height="3" rx="0.9" fill="{BLUE if eye else INK}"/>'
    if eye:  # highlight off the centre row and column, so scanners still find the pattern
        s += f'<circle cx="{x + 4.05:.2f}" cy="{y + 2.95:.2f}" r="0.42" fill="#FFFFFF"/>'
    return s


def sticker_svg(url: str, border: int = 2) -> str:
    code = segno.make_qr(url, error="q")
    version = int(code.version)  # make_qr never makes a Micro QR code, the only kind with a text version
    if version > MAX_VERSION:
        raise ValueError(f"{url} needs QR version {version}; use a shorter address")
    matrix = code.matrix
    n = len(matrix)
    a = n - 7  # centre of the single alignment pattern (versions 2-6)
    has_align = version >= 2

    def in_finder(r: int, c: int) -> bool:
        return (r < 8 and c < 8) or (r < 8 and c >= n - 8) or (r >= n - 8 and c < 8)

    def in_align(r: int, c: int) -> bool:
        return has_align and abs(r - a) <= 2 and abs(c - a) <= 2

    dots = "".join(
        f'<circle cx="{c + 0.5}" cy="{r + 0.5}" r="0.45"/>'
        for r in range(n)
        for c in range(n)
        if matrix[r][c] and not in_finder(r, c) and not in_align(r, c)
    )
    marks = _finder(0, 0, True) + _finder(n - 7, 0, True) + _finder(0, n - 7, False)
    if has_align:
        marks += (
            f'<rect x="{a - 1.5}" y="{a - 1.5}" width="4" height="4" rx="1" '
            f'fill="none" stroke="{INK}" stroke-width="1"/>'
        )
        marks += f'<circle cx="{a + 0.5}" cy="{a + 0.5}" r="0.5" fill="{INK}"/>'
    size = n + 2 * border
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-border} {-border} {size} {size}" '
        f'width="{size * 12}" height="{size * 12}">'
        f'<rect x="{-border}" y="{-border}" width="{size}" height="{size}" fill="#FFFFFF"/>'
        f'<g fill="{INK}">{dots}</g>{marks}</svg>\n'
    )
