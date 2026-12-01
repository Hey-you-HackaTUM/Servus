"""Shapes the speech bubbles of the compliment wall and writes them into
src/features/compliments/lib/wallLayout.ts.

The free space around the headline is split into one organic region per compliment. Each bubble
fills its region with an even gap, so neighbours share the same curve and form around each other.
The outlines are smoothed mathematically (a few waves per bubble), so they have no corners; the
tail grows out of the outline without a kink.

    ../backend/.venv/bin/python scripts/pack-wall.py      (in frontend/, needs Pillow)
"""

import cmath
import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

WALL_LIB = Path(__file__).resolve().parents[1] / "src" / "features" / "compliments" / "lib"

WALL_W, WALL_H = 1920, 960
CENTRE_W, CENTRE_H, CENTRE_ROUND = 956, 412, 160  # kept free for the headline
BUBBLES = 14  # one per compliment on the wall
CELL = 4  # grid resolution in px
GAP = 18  # px between two bubbles
EDGE = 8  # px to the edge of the wall
WARP = 34  # px, how much the borders between bubbles swing
WAVES = 5  # smoothing: fewer waves give a calmer outline
POINTS = 180
SEED = 7
COLORS = ["blue", "yellow", "sky", "blue", "yellow", "mist", "ink"]

COLS, ROWS = WALL_W // CELL, WALL_H // CELL


def in_centre(x: float, y: float) -> bool:
    dx = max(abs(x - WALL_W / 2) - (CENTRE_W / 2 - CENTRE_ROUND), 0)
    dy = max(abs(y - WALL_H / 2) - (CENTRE_H / 2 - CENTRE_ROUND), 0)
    return math.hypot(dx, dy) < CENTRE_ROUND


def free_points():
    for row in range(ROWS):
        for col in range(COLS):
            x, y = (col + 0.5) * CELL, (row + 0.5) * CELL
            if EDGE < x < WALL_W - EDGE and EDGE < y < WALL_H - EDGE and not in_centre(x, y):
                yield col, row, x, y


def regions(rng: random.Random):
    """Evenly sized regions (repeatedly moving each seed to the middle of its area) with swinging borders."""
    points = list(free_points())
    a, b, c, d = (rng.uniform(0, 6.3) for _ in range(4))
    warped = [
        (col, row, x + WARP * math.sin(y / 83 + a) + WARP * 0.5 * math.sin(y / 41 + c),
         y + WARP * math.sin(x / 97 + b) + WARP * 0.5 * math.sin(x / 47 + d))
        for col, row, x, y in points
    ]
    seeds = [(p[2], p[3]) for p in rng.sample(points, BUBBLES)]
    weights = [0.0] * BUBBLES
    for _ in range(40):
        sums = [[0.0, 0.0, 0] for _ in range(BUBBLES)]
        for _, _, x, y in points[::3]:
            best = min(range(BUBBLES), key=lambda i: (x - seeds[i][0]) ** 2 + ((y - seeds[i][1]) * 1.15) ** 2 - weights[i])
            s = sums[best]
            s[0] += x
            s[1] += y
            s[2] += 1
        average = sum(s[2] for s in sums) / BUBBLES
        for i, (sx, sy, n) in enumerate(sums):
            if n:
                seeds[i] = (sx / n, sy / n)
            weights[i] += (average - n) * 9  # small areas grow, large ones shrink
    masks = [Image.new("L", (COLS, ROWS), 0) for _ in range(BUBBLES)]
    pixels = [m.load() for m in masks]
    for col, row, x, y in warped:
        best = min(range(BUBBLES), key=lambda i: (x - seeds[i][0]) ** 2 + ((y - seeds[i][1]) * 1.15) ** 2 - weights[i])
        pixels[best][col, row] = 255
    return masks


def resample(points, n: int = POINTS):
    """`n` points, evenly spaced along the closed outline."""
    lengths = [math.dist(points[i], points[(i + 1) % len(points)]) for i in range(len(points))]
    step = sum(lengths) / n
    out, i, done = [], 0, 0.0
    for k in range(n):
        while done + lengths[i] < k * step:
            done += lengths[i]
            i += 1
        t = (k * step - done) / lengths[i] if lengths[i] else 0
        a, b = points[i], points[(i + 1) % len(points)]
        out.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
    return out


def waves_only(points, waves: int):
    """Keeps only the first few waves of the outline (a Fourier low-pass): smooth everywhere."""
    n = len(points)
    z = [complex(*p) for p in points]
    keep = {k % n: sum(z[i] * cmath.exp(-2j * math.pi * k * i / n) for i in range(n)) / n for k in range(-waves, waves + 1)}
    return [
        (v.real, v.imag)
        for v in (sum(c * cmath.exp(2j * math.pi * k * i / n) for k, c in keep.items()) for i in range(n))
    ]


def outline(mask: Image.Image):
    """One smooth closed outline that fills the region, with an even gap to its neighbours."""
    soft = mask.filter(ImageFilter.GaussianBlur(24 / CELL))
    data = soft.load()
    xs = ys = n = 0
    for y in range(ROWS):
        for x in range(COLS):
            if data[x, y] > 160:
                xs += x
                ys += y
                n += 1
    cx, cy = xs / n, ys / n

    def inside(x: float, y: float, level: int) -> bool:
        gx, gy = int(x / CELL), int(y / CELL)
        return 0 <= gx < COLS and 0 <= gy < ROWS and data[gx, gy] >= level

    def reach(angle: float, level: int) -> float:
        r = 0.0
        while inside(cx * CELL + (r + 2) * math.cos(angle), cy * CELL + (r + 2) * math.sin(angle), level):
            r += 2
        return r

    centre = (cx * CELL, cy * CELL)
    angles = [2 * math.pi * i / POINTS for i in range(POINTS)]
    start = [reach(t, 150) - GAP / 2 for t in angles]
    shape = [(centre[0] + r * math.cos(t), centre[1] + r * math.sin(t)) for t, r in zip(angles, start)]
    shape = waves_only(resample(shape), WAVES)
    # pull back whatever sticks out, then smooth again, until it fits without any corner
    for turn in range(14):
        moved = []
        for x, y in shape:
            dx, dy = x - centre[0], y - centre[1]
            limit = reach(math.atan2(dy, dx), 150) - GAP / 2 + 3
            scale = min(limit / math.hypot(dx, dy), 1)
            moved.append((centre[0] + dx * scale, centre[1] + dy * scale))
        shape = waves_only(resample(moved), WAVES if turn < 10 else WAVES - 1)

    radii = [math.dist(centre, p) for p in shape]
    # spare room outside the outline, towards each of its points: that's where a tail fits
    room = []
    for (x, y), r in zip(shape, radii):
        angle = math.atan2(y - centre[1], x - centre[0])
        room.append(max(reach(angle, 118) - r, 0))
    return centre, shape, room


def cubic(p0, p1, p2, p3, steps: int = 24):
    for s in range(1, steps + 1):
        t = s / steps
        u = 1 - t
        yield tuple(u**3 * p0[a] + 3 * u * u * t * p1[a] + 3 * u * t * t * p2[a] + t**3 * p3[a] for a in (0, 1))


def with_tail(centre, body, room, rng: random.Random):
    """Path segments of the bubble. The tail leaves the body exactly in the body's direction (no
    corner) and only comes to a point at its tip. Returns (start, segments)."""
    n = len(body)

    def tangent(i):
        a, b = body[(i - 1) % n], body[(i + 1) % n]
        return ((b[0] - a[0]) / 2, (b[1] - a[1]) / 2)

    def normal(i):
        tx, ty = tangent(i)
        size = math.hypot(tx, ty)
        return ty / size, -tx / size  # outwards for this direction of travel

    def score(i):
        return min(room[i], 40) + 16 * normal(i)[1] + rng.random() * 5  # roomy, preferably downwards

    best = max(range(n), key=score)
    half = 9
    length = min(max(room[best] + 14, 34), 52)
    nx, ny = normal(best)
    tx, ty = tangent(best)
    size = math.hypot(tx, ty)
    tx, ty = tx / size, ty / size
    curl = rng.choice([-1, 1]) * 16
    tip = (body[best][0] + nx * length + tx * curl, body[best][1] + ny * length + ty * curl)
    tip = (min(max(tip[0], 5), WALL_W - 5), min(max(tip[1], 5), WALL_H - 5))
    left, right = (best - half) % n, (best + half) % n
    span = math.dist(body[left], body[right])

    def along(i, amount):  # a control point continuing the body's direction
        vx, vy = tangent(i)
        size = math.hypot(vx, vy)
        return body[i][0] + vx / size * amount, body[i][1] + vy / size * amount

    def near_tip(i, share):
        return (body[best][0] * (1 - share) + tip[0] * share + (body[i][0] - body[best][0]) * 0.08,
                body[best][1] * (1 - share) + tip[1] * share + (body[i][1] - body[best][1]) * 0.08)

    segments = []
    i = right
    while i != left:  # the body: a smooth curve through its points
        p0, p1, p2, p3 = (body[(i + k - 1) % n] for k in range(4))
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        segments.append((c1, c2, p2))
        i = (i + 1) % n
    segments.append((along(left, span * 0.34), near_tip(left, 0.5), tip))
    segments.append((near_tip(right, 0.5), along(right, -span * 0.34), body[right]))
    return body[right], segments


def polygon_of(start, segments):
    points = [start]
    for c1, c2, end in segments:
        points.extend(cubic(points[-1], c1, c2, end, 8))
    return points


def path_of(start, segments, ox: float, oy: float) -> str:
    fmt = lambda *v: " ".join(f"{a:.1f}".rstrip("0").rstrip(".") for a in v)
    out = [f"M{fmt(start[0] - ox, start[1] - oy)}"]
    for c1, c2, end in segments:
        out.append("C" + fmt(c1[0] - ox, c1[1] - oy, c2[0] - ox, c2[1] - oy, end[0] - ox, end[1] - oy))
    return "".join(out) + "Z"


def tightest_curve(body) -> float:
    """Radius in px of the tightest bend of the body: small values would look like a corner."""
    n, tightest = len(body), 1e9
    for i in range(n):
        a, b, c = body[i - 2], body[i], body[(i + 2) % n]
        area = abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2
        if area > 1e-6:
            tightest = min(tightest, math.dist(a, b) * math.dist(b, c) * math.dist(a, c) / (4 * area))
    return tightest


def text_box(centre, body):
    """The largest wide rectangle inside the body (without the tail), with some padding."""
    image = Image.new("1", (WALL_W // 2, WALL_H // 2), 0)
    ImageDraw.Draw(image).polygon([(x / 2, y / 2) for x, y in body], fill=1)
    inside = image.load()

    def fits(x0, y0, w, h):
        edge = [(x0 + w * k / 12, yy) for k in range(13) for yy in (y0, y0 + h)]
        edge += [(xx, y0 + h * k / 8) for k in range(9) for xx in (x0, x0 + w)]
        return all(0 <= x < WALL_W and 0 <= y < WALL_H and inside[int(x / 2), int(y / 2)] for x, y in edge)

    best = (0, None)
    for dx in range(-40, 41, 10):
        for dy in range(-40, 41, 10):
            for aspect in (1.25, 1.5, 1.8, 2.1):
                w = 80.0
                while fits(centre[0] + dx - (w + 4) / 2, centre[1] + dy - (w + 4) / aspect / 2, w + 4, (w + 4) / aspect):
                    w += 4
                h = w / aspect
                score = w * h - (dx * dx + dy * dy) * 3
                if score > best[0]:
                    best = (score, (centre[0] + dx - w / 2 * 0.9, centre[1] + dy - h / 2 * 0.9, w * 0.9, h * 0.9))
    return best[1]


def raster(points, grow: int = 0) -> Image.Image:
    image = Image.new("1", (WALL_W // 2, WALL_H // 2), 0)
    ImageDraw.Draw(image).polygon([(x / 2, y / 2) for x, y in points], fill=1)
    return image.convert("L").filter(ImageFilter.MaxFilter(2 * grow + 1)) if grow else image.convert("L")


def collisions(shapes):
    """Pairs of bubbles (or bubble and headline) closer than a few px."""
    plain = [raster(s).load() for s in shapes]
    near = [raster(s, 2).load() for s in shapes]  # 4 px
    found = []
    for i in range(len(shapes)):
        cells = [(x, y) for y in range(WALL_H // 2) for x in range(WALL_W // 2) if near[i][x, y]]
        for j in range(len(shapes)):
            if j > i:
                n = sum(1 for x, y in cells if plain[j][x, y])
                if n:
                    found.append((i, j, n * 4))
        n = sum(1 for x, y in cells if plain[i][x, y] and in_centre(x * 2 + 1, y * 2 + 1))
        if n > 60:
            found.append((i, "headline", n * 4))
    return found


def filling_order(centres):
    """Compliment number k takes place k (the first one is number 1). Each new place is as far
    as possible from the ones already taken, so the wall also looks balanced while it fills."""
    top_left = min(range(len(centres)), key=lambda i: sum(centres[i]))
    order = [top_left]
    while len(order) < len(centres):
        rest = [i for i in range(len(centres)) if i not in order]
        order.append(max(rest, key=lambda i: min(math.dist(centres[i], centres[j]) for j in order)))
    return [order[-1], *order[:-1]]  # ids start at 1, so place 0 is filled last


def main() -> None:
    rng = random.Random(SEED)
    parts = [outline(mask) for mask in regions(rng)]
    tails = [with_tail(*part, rng) for part in parts]
    shapes = [polygon_of(*tail) for tail in tails]

    # neighbours: for colours that differ
    grown = [raster(s, 8) for s in shapes]
    near = [set() for _ in shapes]
    for i in range(BUBBLES):
        a = grown[i].load()
        cells = [(x, y) for y in range(0, WALL_H // 2, 3) for x in range(0, WALL_W // 2, 3) if a[x, y]]
        for j in range(BUBBLES):
            if i != j:
                b = grown[j].load()
                if any(b[x, y] for x, y in cells):
                    near[i].add(j)
    colors: list = [None] * BUBBLES
    used = {c: 0 for c in COLORS}
    for i in sorted(range(BUBBLES), key=lambda i: -len(near[i])):
        taken = {colors[j] for j in near[i]}
        options = [c for c in used if c not in taken] or list(used)
        colors[i] = min(options, key=lambda c: used[c] / COLORS.count(c) + rng.random() * 0.1)
        used[colors[i]] += 1

    lines = []
    for i, ((centre, body, _), tail, shape) in enumerate(zip(parts, tails, shapes)):
        x0, y0 = min(p[0] for p in shape), min(p[1] for p in shape)
        x1, y1 = max(p[0] for p in shape), max(p[1] for p in shape)
        tx, ty, tw, th = text_box(centre, body)
        lines.append(
            f"  {{\n    x: {x0:.0f}, y: {y0:.0f}, w: {x1 - x0:.0f}, h: {y1 - y0:.0f}, color: '{colors[i]}', tilt: {rng.uniform(-1.5, 1.5):.1f},\n"
            f"    text: {{ x: {tx - round(x0):.0f}, y: {ty - round(y0):.0f}, w: {tw:.0f}, h: {th:.0f} }},\n"
            f"    path: '{path_of(*tail, round(x0), round(y0))}',\n  }},"
        )
    lines = [lines[i] for i in filling_order([part[0] for part in parts])]

    target = WALL_LIB / "wallLayout.ts"
    source = target.read_text()
    head = source[: source.index("// ---- generated by scripts/pack-wall.py ----")]
    target.write_text(
        head
        + "// ---- generated by scripts/pack-wall.py ----\n\nconst BUBBLES: Bubble[] = [\n"
        + "\n".join(lines)
        + "\n]\n\n/** The wall: every bubble holds one compliment. */\n"
        + "export function wallLayout() {\n  return { bubbles: BUBBLES, slots: BUBBLES.map((_, i) => i) }\n}\n"
    )
    found = collisions(shapes)
    bends = [tightest_curve(body) for _, body, _ in parts]
    print(f"{BUBBLES} bubbles | too close: {found or 'none'} | tightest bend of any body: {min(bends):.0f} px radius")


if __name__ == "__main__":
    main()
