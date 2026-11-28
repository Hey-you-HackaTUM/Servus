"""Arranges the speech bubbles of the compliment wall and writes the result into wallLayout.ts.

The bubbles are packed with their real outlines (not as ellipses), so they nestle into each
other and tails slip into the gaps. Run again after changing the shapes or sizes:

    ../backend/.venv/bin/python scripts/pack-wall.py      (in frontend/, needs Pillow)
"""

import random
import re
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

SCREEN = Path(__file__).resolve().parents[1] / "src" / "components" / "screen"

WALL_W, WALL_H = 1920, 960
CENTRE = (900, 392)  # kept free for the headline
CELL = 4  # grid resolution in px
GAP = 2  # cells between two bubbles
TEXT_GAP = 3  # a little more for bubbles with text, which are tilted slightly
STEP = 3  # cells between tried positions
SEED = 20261128

# radius = half the height; the bubble's box is 2.3 r wide and 2 r high
TEXT_SIZES = [142, 138, 134, 130, 128, 126, 124, 122, 120, 118, 116, 114, 112, 110]  # these carry compliments
FILL_SIZES = [128, 116, 106, 96, 88, 80, 72, 64, 56]  # empty ones, biggest that fits first
SMALL_SIZES = [46, 38, 31]
MAX_SMALL = 9
ROOMY = 6  # the first shapes in ComplimentWall.tsx have room for text, a heart or dots
COLORS = ["blue"] * 3 + ["yellow"] * 3 + ["sky"] * 2 + ["mist"] * 2 + ["ink"]
TAILS = ["bl", "br", "tl", "tr"]


def read_shapes() -> list[list[tuple[float, float]]]:
    source = (SCREEN / "ComplimentWall.tsx").read_text()
    paths = re.findall(r"^\s*'(M[^']+Z)',", source, re.M)
    outlines = []
    for path in paths:
        numbers = [float(n) for n in re.findall(r"-?\d+(?:\.\d+)?", path)]
        points = [(numbers[0], numbers[1])]
        for i in range(2, len(numbers), 6):  # cubic segments
            p0 = points[-1]
            c1, c2, p3 = ((numbers[i + k], numbers[i + k + 1]) for k in (0, 2, 4))
            for s in range(1, 13):
                t = s / 12
                u = 1 - t
                points.append(tuple(u**3 * p0[a] + 3 * u * u * t * c1[a] + 3 * u * t * t * c2[a] + t**3 * p3[a] for a in (0, 1)))
        outlines.append(points)
    return outlines


SHAPES = read_shapes()
MASKS: dict = {}


def mask(shape: int, tail: str, r: int, gap: int):
    """The bubble as rows of bits, grown by `gap` cells. Returns (rows, dx, dy) relative to the box."""
    found = MASKS.get((shape, tail, r, gap))
    if found:
        return found
    points = []
    for x, y in SHAPES[shape]:
        if tail in ("br", "tr"):
            x = 230 - x
        if tail in ("tl", "tr"):
            y = 200 - y
        points.append((x * 2.3 * r / 230 / CELL, y * 2 * r / 200 / CELL))
    pad = gap + 2
    min_x = int(min(p[0] for p in points)) - pad
    min_y = int(min(p[1] for p in points)) - pad
    size = (int(max(p[0] for p in points)) - min_x + pad + 1, int(max(p[1] for p in points)) - min_y + pad + 1)
    image = Image.new("1", size, 0)
    ImageDraw.Draw(image).polygon([(x - min_x, y - min_y) for x, y in points], fill=1, outline=1)

    def rows(grown: int):
        picture = image if grown == 0 else image.convert("L").filter(ImageFilter.MaxFilter(2 * grown + 1))
        data = picture.load()
        return [sum(1 << x for x in range(size[0]) if data[x, y]) for y in range(size[1])]

    result = MASKS[(shape, tail, r, gap)] = (rows(0), rows(gap), rows(gap + 2), min_x, min_y, size)
    return result


COLS, ROWS = WALL_W // CELL, WALL_H // CELL


def empty_grid() -> list[int]:
    grid = [0] * ROWS
    cw, ch = CENTRE[0] // CELL, CENTRE[1] // CELL
    x0, y0 = (COLS - cw) // 2, (ROWS - ch) // 2
    radius = 24
    for row in range(ch):  # rounded corners let bubbles move in closer
        edge = min(row, ch - 1 - row)
        cut = int(radius - (radius**2 - (radius - edge) ** 2) ** 0.5) if edge < radius else 0
        grid[y0 + row] |= ((1 << (cw - 2 * cut)) - 1) << (x0 + cut)
    return grid


def best_spot(grid, candidate, rng):
    """The free position where the bubble touches the most (others or the edge): that packs tightly."""
    raw, grown, ring, min_x, min_y, (w, h) = candidate
    filled = [y for y, bits in enumerate(raw) if bits]
    left = min((bits & -bits).bit_length() - 1 for bits in raw if bits)
    right = max(bits.bit_length() - 1 for bits in raw if bits)
    best = None
    for y in range(-filled[0] + 1, ROWS - filled[-1] - 1, STEP):
        for x in range(-left + 1, COLS - right - 1, STEP):
            free = True
            for dy, bits in enumerate(grown):
                row = y + dy
                if 0 <= row < ROWS and grid[row] & (bits << x if x >= 0 else bits >> -x):
                    free = False
                    break
            if not free:
                continue
            touch = 0
            for dy, bits in enumerate(ring):
                row = y + dy
                moved = bits << x if x >= 0 else bits >> -x
                if 0 <= row < ROWS:
                    touch += (grid[row] & moved).bit_count()
                    touch += (moved >> COLS).bit_count()  # right edge
                    if x < 0:
                        touch += (bits & ((1 << -x) - 1)).bit_count()  # left edge
                else:
                    touch += bits.bit_count()  # top or bottom edge
            score = touch / max(sum(b.bit_count() for b in ring) ** 0.5, 1) + rng.random() * 0.4
            if best is None or score > best[0]:
                best = (score, x, y)
    return best


def pack(seed: int):
    rng = random.Random(seed)
    grid = empty_grid()
    bubbles: list[dict] = []
    usage = [0] * len(SHAPES)

    def place(r: int, text: bool, small: bool) -> bool:
        shapes = range(ROOMY) if not small else range(len(SHAPES))
        # the least used shapes first, so the wall stays varied
        options = sorted(shapes, key=lambda s: usage[s] + rng.random())[: 3 if not small else 4]
        found = None
        for shape in options:
            for tail in rng.sample(TAILS, 2):
                candidate = mask(shape, tail, r, TEXT_GAP if text else GAP)
                spot = best_spot(grid, candidate, rng)
                if spot and (found is None or spot[0] > found[0]):
                    found = (spot[0], spot[1], spot[2], shape, tail, candidate)
        if found is None:
            return False
        _, x, y, shape, tail, (raw, _, ring, min_x, min_y, _) = found
        near = set()
        for other in bubbles:
            if any(0 <= y + dy < ROWS and other["rows"].get(y + dy, 0) & (b << x if x >= 0 else b >> -x) for dy, b in enumerate(ring)):
                near.add(other["color"])
        color = rng.choice([c for c in COLORS if c not in near] or COLORS)
        rows = {}
        for dy, bits in enumerate(raw):
            if 0 <= y + dy < ROWS:
                rows[y + dy] = bits << x if x >= 0 else bits >> -x
                grid[y + dy] |= rows[y + dy]
        usage[shape] += 1
        bubbles.append(
            {
                "x": round((x - min_x) * CELL + 1.15 * r), "y": round((y - min_y) * CELL + r), "r": r,
                "shape": shape, "tail": tail, "color": color, "text": text,
                "tilt": round((rng.random() - 0.5) * 6, 1), "deco": None, "rows": rows,
            }
        )
        return True

    for r in TEXT_SIZES:
        while not place(r, True, False):
            r -= 4
            if r < 96:
                return None
    sizes = list(FILL_SIZES)
    while sizes:
        if not place(sizes[0], False, False):
            sizes.pop(0)
    small, sizes = 0, list(SMALL_SIZES)
    while sizes and small < MAX_SMALL:
        if place(sizes[0], False, True):
            small += 1
        else:
            sizes.pop(0)
    for number, bubble in enumerate(b for b in bubbles if b["r"] <= SMALL_SIZES[0]):
        bubble["deco"] = ["heart", "dots", None][number % 3] if bubble["shape"] < ROOMY else None
    covered = sum(row.bit_count() for row in grid) / (COLS * ROWS)
    return bubbles, covered


def main() -> None:
    results = [r for r in (pack(SEED + n) for n in range(4)) if r]
    bubbles, covered = max(results, key=lambda r: r[1])
    lines = []
    for b in bubbles:
        deco = f"'{b['deco']}'" if b["deco"] else "null"
        lines.append(
            f"  {{ x: {b['x']}, y: {b['y']}, r: {b['r']}, shape: {b['shape']}, tail: '{b['tail']}', color: '{b['color']}', "
            f"tilt: {b['tilt']}, deco: {deco} }},"
        )
    slots = [i for i, b in enumerate(bubbles) if b["text"]]
    target = SCREEN / "wallLayout.ts"
    source = target.read_text()
    head = source[: source.index("// ---- generated by scripts/pack-wall.py ----")]
    target.write_text(
        head
        + "// ---- generated by scripts/pack-wall.py ----\n\nconst BUBBLES: Bubble[] = [\n"
        + "\n".join(lines)
        + f"\n]\n\n// the bubbles that carry compliments\nconst SLOTS = {slots}\n\n"
        + "/** The wall: where each bubble sits, and which ones carry compliments. */\n"
        + "export function wallLayout() {\n  return { bubbles: BUBBLES, slots: SLOTS }\n}\n"
    )
    small = sum(b["r"] <= SMALL_SIZES[0] for b in bubbles)
    print(f"{len(bubbles)} bubbles, {len(slots)} with room for text, {small} small, {covered:.0%} of the wall covered")


if __name__ == "__main__":
    main()
