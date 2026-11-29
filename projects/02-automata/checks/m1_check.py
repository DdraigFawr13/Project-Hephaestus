"""Independent check of the M1 P1 dragon (spec docs/specs/p1-dragon.md, J3), per D-01:
run once per milestone and logged, not run in CI. Standard library only; shares no code
with camwright. Run from the repo root, after `npm run p1`:

    python3 projects/02-automata/checks/m1_check.py

It recomputes the three cam outlines from the charter formulas and matches each STL
(pieces/p1/print/cam-*.stl) within 0.001 mm, recomputes the lever angles from the
spec's lever formula and matches pieces/p1/levers.json within 0.01 deg, and checks the
template PDF's page size and 50 mm scale bars.
"""

import json
import math
import re
import struct
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
design = json.loads((ROOT / "designs" / "p1.json").read_text())
levers = {lv["name"]: lv for lv in json.loads((ROOT / "pieces" / "p1" / "levers.json").read_text())["levers"]}
RF = design["tipRadius"]
SHAFT_Z = design["shaftZ"]
THICK = design["plate"]["thickness"]
KEY = design["plate"]["keying"]
CLR = design["plate"]["printClearance"]
# Spec, Design table: max pressure angle per cam (deg), to 0.1.
SPEC_PRESSURE = {"head": 24.2, "wings": 14.1, "tail": 15.3}


def law(name, u, h, beta):
    """s, ds/dθ, d²s/dθ² for a rise of h over beta radians at u = θ/beta (charter section 5)."""
    if name == "simple-harmonic":
        return (h / 2 * (1 - math.cos(math.pi * u)),
                math.pi * h / (2 * beta) * math.sin(math.pi * u),
                math.pi**2 * h / (2 * beta**2) * math.cos(math.pi * u))
    if name == "cycloidal":
        return (h * (u - math.sin(2 * math.pi * u) / (2 * math.pi)),
                h / beta * (1 - math.cos(2 * math.pi * u)),
                2 * math.pi * h / beta**2 * math.sin(2 * math.pi * u))
    if name == "polynomial-345":
        return (h * (10 * u**3 - 15 * u**4 + 6 * u**5),
                h / beta * (30 * u**2 - 60 * u**3 + 30 * u**4),
                h / beta**2 * (60 * u - 180 * u**2 + 120 * u**3))
    raise ValueError(name)


def follower(segments, theta_deg):
    t = theta_deg % 360
    start, level = 0.0, 0.0
    for seg in segments:
        end = start + seg["spanDeg"]
        if t < end or seg is segments[-1]:
            if seg["type"] == "dwell":
                return level, 0.0, 0.0
            u = min(max((t - start) / seg["spanDeg"], 0.0), 1.0)
            s, v, a = law(seg["law"], u, seg["lift"], math.radians(seg["spanDeg"]))
            sign = 1 if seg["type"] == "rise" else -1
            return level + sign * s, sign * v, sign * a
        level += seg.get("lift", 0) * (1 if seg["type"] == "rise" else -1 if seg["type"] == "return" else 0)
        start = end
    raise AssertionError("unreachable")


def profile_point(cam, theta_deg):
    """Cam surface point: follower on +y, cam turning anticlockwise, tip offset along the normal, then turned by -phase."""
    s, v, _ = follower(cam["diagram"]["segments"], theta_deg)
    R = cam["baseRadius"] + RF + s
    psi = math.pi / 2 - math.radians(theta_deg)
    px, py = R * math.cos(psi), R * math.sin(psi)
    dx = v * math.cos(psi) + R * math.sin(psi)
    dy = v * math.sin(psi) - R * math.cos(psi)
    n = math.hypot(dx, dy)
    nx, ny = dy / n, -dx / n
    if nx * px + ny * py < 0:
        nx, ny = -nx, -ny
    x, y = px - RF * nx, py - RF * ny
    p = math.radians(-cam["phaseDeg"])
    return x * math.cos(p) - y * math.sin(p), x * math.sin(p) + y * math.cos(p)


def read_stl(path):
    data = path.read_bytes()
    (n,) = struct.unpack_from("<I", data, 80)
    assert len(data) == 84 + 50 * n, "STL size does not match its facet count"
    return [tuple(struct.unpack_from("<12f", data, 84 + 50 * i)[3 + 3 * k: 6 + 3 * k] for k in range(3)) for i in range(n)]


results = []


def report(name, got, want, tol, unit):
    ok = abs(got - want) <= tol
    results.append(ok)
    print(f"{'PASS' if ok else 'FAIL'}  {name}: {got:.4f} {unit} vs {want:.4f} {unit} (tolerance {tol} {unit})")


for cam in design["cams"]:
    name, rb = cam["name"], cam["baseRadius"]
    segs = cam["diagram"]["segments"]
    print(f"\n{name} cam: base {rb} mm, phase {cam['phaseDeg']} deg")
    # 1. Pressure angle on a fine grid (0.01 deg) against the spec table.
    pa = max(abs(math.degrees(math.atan2(follower(segs, i / 100)[1], rb + RF + follower(segs, i / 100)[0]))) for i in range(36000))
    report(f"{name} max pressure angle", pa, SPEC_PRESSURE[name], 0.05, "deg")
    # 2. The STL: closed, 6 mm thick, outline on the computed profile.
    facets = read_stl(ROOT / "pieces" / "p1" / "print" / f"cam-{name}.stl")
    edges = {}
    for f in facets:
        for k in range(3):
            e = (f[k], f[(k + 1) % 3])
            edges[e] = edges.get(e, 0) + 1
    closed = all(c == 1 and edges.get((b, a)) == 1 for (a, b), c in edges.items())
    results.append(closed)
    print(f"{'PASS' if closed else 'FAIL'}  {name} STL closed and consistently wound: {len(facets)} facets")
    zs = [v[2] for f in facets for v in f]
    report(f"{name} STL thickness", max(zs) - min(zs), THICK, 1e-6, "mm")
    top = {(round(v[0], 4), round(v[1], 4)) for f in facets for v in f if v[2] > THICK - 1e-6}
    outer = [p for p in top if math.hypot(*p) > rb - 1]
    worst = 0.0
    for i in range(720):
        px, py = profile_point(cam, i * 0.5)
        worst = max(worst, min(math.hypot(px - x, py - y) for x, y in outer))
    report(f"{name} largest gap, computed profile point to nearest STL outline vertex", worst, 0.0, 0.001, "mm")
    lift = max(follower(segs, i / 10)[0] for i in range(3600))
    radii = [math.hypot(*p) for p in outer]
    report(f"{name} smallest outline radius (base circle)", min(radii), rb, 0.001, "mm")
    report(f"{name} largest outline radius (base + lift)", max(radii), rb + lift, 0.001, "mm")
    bore = [p for p in top if math.hypot(*p) < 5]
    report(f"{name} bore round radius", max(math.hypot(*p) for p in bore), KEY["diameter"] / 2 + CLR, 0.0005, "mm")
    report(f"{name} bore flat distance from centre", -min(p[1] for p in bore), KEY["diameter"] / 2 - KEY["flatDepth"] + CLR, 0.0005, "mm")
    # 3. Lever angles: phi = acos(-k / sqrt(a^2 + w^2)) - atan2(a, w), w = C.z - pivot z.
    lv = levers[name]
    a, k = lv["a"], lv["faceOffset"] + lv["topRadius"]
    worst = 0.0
    for row in lv["angleDegByShaft"]:
        s = follower(segs, row["shaftDeg"] - cam["phaseDeg"])[0]
        w = SHAFT_Z + rb + RF + s + lv["rodLength"] - lv["pivotZ"]
        phi = math.degrees(math.acos(-k / math.hypot(a, w)) - math.atan2(a, w))
        worst = max(worst, abs(phi - row["angleDeg"]))
    report(f"{name} largest lever-angle difference over {len(lv['angleDegByShaft'])} rows of levers.json", worst, 0.0, 0.01, "deg")

# 4. Template PDF: Letter pages, one 50 mm scale bar (the 0.4 mm stroke) on each.
pdf = (ROOT / "pieces" / "p1" / "template" / "p1-template.pdf").read_bytes().decode("latin-1")
bars = re.findall(r"1\.134 w \[\] 0 d\n([\d.]+) ([\d.]+) m ([\d.]+) ([\d.]+) l S", pdf)
pts_per_mm = 72 / 25.4
pages = len(re.findall(r"/Type /Page ", pdf))
print()
for x0, y0, x1, y1 in bars:
    report("template scale bar", math.hypot(float(x1) - float(x0), float(y1) - float(y0)) / pts_per_mm, 50, 0.001, "mm")
ok = len(bars) == pages and pages > 0
results.append(ok)
print(f"{'PASS' if ok else 'FAIL'}  one scale bar on each of {pages} pages")
media = re.findall(r"/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]", pdf)
ok = all(abs(float(w) / pts_per_mm - 215.9) < 0.01 and abs(float(h) / pts_per_mm - 279.4) < 0.01 for w, h in media)
results.append(ok)
print(f"{'PASS' if ok else 'FAIL'}  every page is US Letter (215.9 x 279.4 mm)")

print(f"\n{sum(results)} of {len(results)} checks pass")
sys.exit(0 if all(results) else 1)
