"""Fetch City of Munich open data used by Hey you and store it as compact static files.

Sources (all from opendata.muenchen.de / geoportal.muenchen.de, licence dl-de/by-2.0,
attribution: "Landeshauptstadt München"):
- District boundaries (Stadtbezirke), WFS layer gsm_wfs:vablock_stadtbezirk
- Drinking fountains (Trinkbrunnen), WFS layer baug_wfs:trinkwasserbrunnen
- Ratschbankerl (chat benches), CSV from the "ratschbankerl-in-muenchen" dataset

Usage (from backend/):  python scripts/fetch_open_data.py [output_dir]
Default output: ../frontend/public/data
"""

from __future__ import annotations

import csv
import io
import json
import sys
import urllib.request
from pathlib import Path
from typing import Any

WFS = "https://geoportal.muenchen.de/geoserver/{ws}/ows?service=WFS&version=1.0.0&request=GetFeature&typeName={ws}:{layer}&outputFormat=application/json&srsName=EPSG:4326"
DISTRICTS_URL = WFS.format(ws="gsm_wfs", layer="vablock_stadtbezirk")
FOUNTAINS_URL = WFS.format(ws="baug_wfs", layer="trinkwasserbrunnen")
CKAN_PACKAGE = "https://opendata.muenchen.de/api/3/action/package_show?id=ratschbankerl-in-muenchen"

ATTRIBUTION = "Landeshauptstadt München, opendata.muenchen.de (dl-de/by-2.0)"


def fetch(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": "hey-you-hackathon"})
    with urllib.request.urlopen(req, timeout=60) as res:
        data: bytes = res.read()
    return data


def simplify(points: list[list[float]], tolerance: float) -> list[list[float]]:
    """Douglas-Peucker line simplification (iterative)."""
    if len(points) < 3:
        return points
    keep = [False] * len(points)
    keep[0] = keep[-1] = True
    stack = [(0, len(points) - 1)]
    while stack:
        start, end = stack.pop()
        (x1, y1), (x2, y2) = points[start][:2], points[end][:2]
        dx, dy = x2 - x1, y2 - y1
        norm = (dx * dx + dy * dy) ** 0.5 or 1e-12
        max_dist, index = 0.0, start
        for i in range(start + 1, end):
            px, py = points[i][:2]
            dist = abs(dy * px - dx * py + x2 * y1 - y2 * x1) / norm
            if dist > max_dist:
                max_dist, index = dist, i
        if max_dist > tolerance:
            keep[index] = True
            stack += [(start, index), (index, end)]
    return [p for p, k in zip(points, keep, strict=True) if k]


def simplify_ring(ring: list[list[float]], tolerance: float) -> list[list[float]]:
    """Simplify a closed ring: split it at the point farthest from the start,
    because Douglas-Peucker needs distinct endpoints."""
    if len(ring) < 4:
        return ring
    x0, y0 = ring[0][:2]
    far = max(range(len(ring)), key=lambda i: (ring[i][0] - x0) ** 2 + (ring[i][1] - y0) ** 2)
    first = simplify(ring[: far + 1], tolerance)
    second = simplify(ring[far:], tolerance)
    return first + second[1:]


def round_coords(points: list[list[float]]) -> list[list[float]]:
    return [[round(p[0], 5), round(p[1], 5)] for p in points]


def districts() -> dict[str, Any]:
    raw = json.loads(fetch(DISTRICTS_URL))
    merged: dict[str, dict[str, Any]] = {}
    for feature in raw["features"]:
        props = feature["properties"]
        number = props["sb_nummer"]
        rings = [round_coords(simplify_ring(ring, 0.00008)) for ring in feature["geometry"]["coordinates"]]
        entry = merged.setdefault(
            number,
            {
                "type": "Feature",
                "properties": {"id": number, "name": props["sb_name"]},
                "geometry": {"type": "MultiPolygon", "coordinates": []},
            },
        )
        entry["geometry"]["coordinates"].append(rings)
    features = sorted(merged.values(), key=lambda f: f["properties"]["id"])
    return {"type": "FeatureCollection", "attribution": ATTRIBUTION, "features": features}


def fountains() -> dict[str, Any]:
    raw = json.loads(fetch(FOUNTAINS_URL))
    points = []
    for feature in raw["features"]:
        lon, lat = feature["geometry"]["coordinates"][:2]
        name = (feature["properties"].get("bezeichnung") or "Trinkbrunnen").strip()
        points.append({"name": name, "lat": round(lat, 5), "lng": round(lon, 5)})
    return {"attribution": ATTRIBUTION, "points": points}


def ratschbankerl() -> dict[str, Any]:
    meta = json.loads(fetch(CKAN_PACKAGE))
    csv_url = next(r["url"] for r in meta["result"]["resources"] if r.get("format", "").upper() == "CSV")
    text = fetch(csv_url).decode("utf-8-sig")
    points = []
    for row in csv.DictReader(io.StringIO(text)):
        points.append(
            {
                "name": row["standort"].strip(),
                "district": row["sozialregion"].strip(),
                "lat": round(float(row["latitude"]), 5),
                "lng": round(float(row["longitude"]), 5),
            }
        )
    return {"attribution": ATTRIBUTION, "points": points}


def main() -> None:
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[2] / "frontend/public/data"
    out.mkdir(parents=True, exist_ok=True)
    for name, build in [
        ("stadtbezirke.geojson", districts),
        ("trinkbrunnen.json", fountains),
        ("ratschbankerl.json", ratschbankerl),
    ]:
        data = build()
        path = out / name
        path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        print(f"{name}: {path.stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    main()
