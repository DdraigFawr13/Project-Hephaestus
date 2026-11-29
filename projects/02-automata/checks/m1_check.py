"""Independent check of the M1 worked example (P1 cam), per D-01: run once per
milestone and logged, not run in CI. Standard library only; shares no code with
camwright. Run from the repo root:

    python3 projects/02-automata/checks/m1_check.py

It recomputes the P1 cam from the charter formulas and compares it with the files
camwright wrote: pieces/p1/print/cam.stl and pieces/p1/template/p1-template.pdf.
"""

import json
import math
import re
import struct
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
design = json.loads((ROOT / "designs" / "p1.json").read_text())
RB, RF = design["baseRadius"], design["tipRadius"]
THICK = design["plate"]["thickness"]
KEY = design["plate"]["keying"]
CLR = design["plate"]["printClearance"]


def follower(theta_deg):
    """s, ds/dθ, d²s/dθ² from the charter's cycloidal formula, for this design only."""
    t = theta_deg % 360
    b = math.radians(120)
    h = 20.0
    if t < 120:
        u, sign, base = t / 120, 1, 0.0
    elif t < 180:
        return h, 0.0, 0.0
    elif t < 300:
        u, sign, base = (t - 180) / 120, -1, h
    else:
        return 0.0, 0.0, 0.0
    s = h * (u - math.sin(2 * math.pi * u) / (2 * math.pi))
    v = h / b * (1 - math.cos(2 * math.pi * u))
    a = 2 * math.pi * h / b**2 * math.sin(2 * math.pi * u)
    return base + sign * s, sign * v, sign * a


def profile_point(theta_deg):
    """Cam surface point: follower on +y, cam turning anticlockwise, tip offset along the normal."""
    s, v, _ = follower(theta_deg)
    R = RB + RF + s
    psi = math.pi / 2 - math.radians(theta_deg)
    # Pitch point and its derivative with respect to θ.
    px, py = R * math.cos(psi), R * math.sin(psi)
    dx = v * math.cos(psi) + R * math.sin(psi)
    dy = v * math.sin(psi) - R * math.cos(psi)
    n = math.hypot(dx, dy)
    nx, ny = dy / n, -dx / n  # one normal; flip it to point away from the centre
    if nx * px + ny * py < 0:
        nx, ny = -nx, -ny
    return px - RF * nx, py - RF * ny


def shoelace(pts):
    return abs(sum(p[0] * q[1] - q[0] * p[1] for p, q in zip(pts, pts[1:] + pts[:1]))) / 2


def read_stl(path):
    data = path.read_bytes()
    (n,) = struct.unpack_from("<I", data, 80)
    assert len(data) == 84 + 50 * n, "STL size does not match its facet count"
    facets = []
    for i in range(n):
        vals = struct.unpack_from("<12f", data, 84 + 50 * i)
        facets.append((vals[3:6], vals[6:9], vals[9:12]))
    return facets


results = []


def report(name, got, want, tol, unit):
    ok = abs(got - want) <= tol
    results.append(ok)
    print(f"{'PASS' if ok else 'FAIL'}  {name}: {got:.4f} {unit} vs {want:.4f} {unit} (tolerance {tol} {unit})")


# 1. Design checks on a fine grid (0.001°), as in M0.
pa, rho_min = 0.0, math.inf
for i in range(360000):
    th = i / 1000
    s, v, a = follower(th)
    R = RB + RF + s
    pa = max(pa, abs(math.degrees(math.atan2(v, R))))
    den = R * R + 2 * v * v - R * a
    if den > 0:
        rho_min = min(rho_min, (R * R + v * v) ** 1.5 / den)
# Camwright's values on its 0.5° grid (npm run p1); O-1 allows 0.01 mm.
report("max pressure angle", pa, 20.086, 0.01, "deg")
report("min convex pitch radius", rho_min, 41.505, 0.01, "mm")

# 2. The STL: closed, 6 mm thick, and its outline on the computed profile.
facets = read_stl(ROOT / "pieces" / "p1" / "print" / "cam.stl")
edges = {}
for f in facets:
    for k in range(3):
        e = (f[k], f[(k + 1) % 3])
        edges[e] = edges.get(e, 0) + 1
closed = all(c == 1 and edges.get((b, a)) == 1 for (a, b), c in edges.items())
results.append(closed)
print(f"{'PASS' if closed else 'FAIL'}  STL closed and consistently wound: {len(facets)} facets")
zs = [v[2] for f in facets for v in f]
report("STL thickness", max(zs) - min(zs), THICK, 1e-6, "mm")
volume = sum(
    (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6
    for a, b, c in facets
)

top = {(round(v[0], 4), round(v[1], 4)) for f in facets for v in f if v[2] > THICK - 1e-6}
outer_top = [p for p in top if math.hypot(*p) > RB - 1]
worst = 0.0
for i in range(720):
    px, py = profile_point(i * 0.5)
    worst = max(worst, min(math.hypot(px - x, py - y) for x, y in outer_top))
report("largest gap, computed profile point to nearest STL outline vertex", worst, 0.0, 0.001, "mm")
radii = [math.hypot(*p) for p in outer_top]
report("smallest outline radius (base circle)", min(radii), RB, 0.001, "mm")
report("largest outline radius (base + lift)", max(radii), RB + 20, 0.001, "mm")

# Bore: a D of radius d/2 + clearance with the flat at d/2 − depth + clearance.
r_bore = KEY["diameter"] / 2 + CLR
f_bore = KEY["diameter"] / 2 - KEY["flatDepth"] + CLR
bore_pts = [p for p in top if math.hypot(*p) < 5]
report("bore round radius", max(math.hypot(*p) for p in bore_pts), r_bore, 0.0005, "mm")
report("bore flat distance from centre", -min(p[1] for p in bore_pts), f_bore, 0.0005, "mm")

# 3. Volume against an independent area: fine profile, exact D-bore and mark circles.
fine = [profile_point(i * 0.01) for i in range(36000)]
half = math.acos(f_bore / r_bore)
d_area = r_bore**2 * (math.pi - half) + f_bore * r_bore * math.sin(half)
marks = sum(math.pi * (m["diameter"] / 2) ** 2 for m in design["plate"]["marks"])
area = shoelace(fine) - d_area - marks
report("STL volume / thickness vs independent area", volume / THICK, area, 0.5, "mm²")

# 4. Template PDF: the scale bar (the 0.4 mm stroke) is 50 mm long.
pdf = (ROOT / "pieces" / "p1" / "template" / "p1-template.pdf").read_bytes().decode("latin-1")
bars = re.findall(r"1\.134 w \[\] 0 d\n([\d.]+) ([\d.]+) m ([\d.]+) ([\d.]+) l S", pdf)
pts_per_mm = 72 / 25.4
pages = len(re.findall(r"/Type /Page ", pdf))
for x0, y0, x1, y1 in bars:
    report("template scale bar", math.hypot(float(x1) - float(x0), float(y1) - float(y0)) / pts_per_mm, 50, 0.001, "mm")
ok = len(bars) == pages and pages > 0
results.append(ok)
print(f"{'PASS' if ok else 'FAIL'}  one scale bar on each of {pages} pages")
media = re.findall(r"/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]", pdf)
ok = all(abs(float(w) / pts_per_mm - 215.9) < 0.01 and abs(float(h) / pts_per_mm - 279.4) < 0.01 for w, h in media)
results.append(ok)
print(f"{'PASS' if ok else 'FAIL'}  every page is US Letter (215.9 x 279.4 mm)")

# 5. Designed lift at the dial marks, for the measurement log.
print("Designed lift, mm: " + ", ".join(f"{a}°={follower(a)[0]:.2f}" for a in range(0, 360, 30)))

print(f"\n{sum(results)} of {len(results)} checks pass")
sys.exit(0 if all(results) else 1)
