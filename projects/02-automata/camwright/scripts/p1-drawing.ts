// P1 dragon assembly drawing (SVG, mm): a side view and a front view at each shaft angle,
// for the build notes and to check clearances by eye. Not a manufacturing file.

import { rect } from '../core/index.ts';
import * as P from './p1-parts.ts';

type Pt = { x: number; y: number };

export function assemblySvg(design: P.Design, motions: P.Motion[], anglesDeg: number[]): string {
  const z0 = design.shaftZ;
  const by = (n: P.CamSpec['name']) => motions.find((m) => m.spec.name === n) as P.Motion;
  const head = by('head');
  const wings = by('wings');
  const tail = by('tail');
  const piv = P.pivots(design);
  const sideW = 200;
  const frontW = 180;
  const rowH = 212;
  const top = 185; // z at the top of each panel
  const W = sideW + frontW;
  const H = rowH * anglesDeg.length;
  const out: string[] = [];
  const style = {
    frame: 'fill="#d8c9a8" fill-opacity="0.5" stroke="#777" stroke-width="0.3"',
    base: 'fill="#c9b48a" stroke="#222" stroke-width="0.4"',
    guide: 'fill="#9fbf8f" stroke="#222" stroke-width="0.4"',
    cam: 'fill="#e8a33d" fill-opacity="0.9" stroke="#222" stroke-width="0.4"',
    rod: 'fill="#5b8bd9" stroke="#222" stroke-width="0.4"',
    body: 'fill="#6f9e6a" fill-opacity="0.55" stroke="#222" stroke-width="0.4"',
    lever: 'fill="#b5524a" fill-opacity="0.9" stroke="#222" stroke-width="0.4"',
    wing: 'fill="#c77dba" fill-opacity="0.75" stroke="#222" stroke-width="0.4"',
    small: 'fill="#888" stroke="#222" stroke-width="0.3"',
    hole: 'fill="#fff" stroke="#222" stroke-width="0.3"',
  };
  const draw = (pts: Pt[], ox: number, oy: number, s: string) =>
    `<path d="${pts.map((p, i) => `${i ? 'L' : 'M'}${(ox + p.x).toFixed(2)} ${(oy + top - p.y).toFixed(2)}`).join(' ')} Z" ${s}/>`;
  const box = (a0: number, b0: number, a1: number, b1: number, ox: number, oy: number, s: string) => draw(rect(a0, b0, a1, b1), ox, oy, s);
  const text = (x: number, y: number, t: string, size = 5.5) =>
    `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-family="Helvetica, Arial, sans-serif" font-size="${size}" text-anchor="middle">${t}</text>`;
  const zRange = (pts: Pt[]) => [Math.min(...pts.map((p) => p.y)), Math.max(...pts.map((p) => p.y))];
  const camShapes = motions.map((m) => P.cam(m, design.plate.keying, 0));
  const lift = (m: P.Motion, a: number) => m.profile.samples[P.sampleAt(m, a)].s;

  anglesDeg.forEach((a, row) => {
    const oy = row * rowH + 8;
    // ---- side view: looking from +x, y to the right, z up.
    const ox = 88;
    out.push(box(-P.BASE.y, -P.T, P.BASE.y, 0, ox, oy, style.base));
    for (const s of [1, -1]) out.push(box(s * P.UPRIGHT_IN, -P.T, s * (P.UPRIGHT_IN + P.T), P.UPRIGHT_TOP, ox, oy, style.frame));
    out.push(box(-P.SHAFT_LENGTH / 2, z0 - 3, P.SHAFT_LENGTH / 2, z0 + 3, ox, oy, style.small));
    out.push(box(-72.5, z0 - 8, -66.5, z0 + 8, ox, oy, style.cam));
    const handle = { x: P.CRANK_THROW * Math.sin((a * Math.PI) / 180), z: z0 + P.CRANK_THROW * Math.cos((a * Math.PI) / 180) };
    out.push(box(66.5, Math.min(z0, handle.z) - 7, 72.5, Math.max(z0, handle.z) + 7, ox, oy, style.cam));
    out.push(box(72.5, handle.z - 3, 72.5 + P.HANDLE.length - P.T, handle.z + 3, ox, oy, style.small));
    for (const [y0, y1] of [
      [-60, -43],
      [-37, -3],
      [3, 37],
      [43, 60],
    ]) out.push(box(y0, z0 - 6, y1, z0 + 6, ox, oy, style.small));
    motions.forEach((m, i) => {
      const [lo, hi] = zRange(P.placeCam(camShapes[i].outer, z0, a));
      out.push(box(m.spec.y - 3, lo, m.spec.y + 3, hi, ox, oy, style.cam));
    });
    for (const z of [P.LOWER_GUIDE_Z, P.UPPER_GUIDE_Z]) out.push(box(-P.UPRIGHT_IN - P.T, z, P.UPRIGHT_IN + P.T, z + P.T, ox, oy, style.guide));
    // Rods: head and tail with a round top; the wing rod with its cap seen end on.
    for (const m of [head, tail]) {
      const tz = P.tipZ(m, z0, a);
      const cz = tz + m.rodLength;
      const y = m.spec.y;
      out.push(draw([{ x: y - 3, y: tz - 3 }, { x: y + 3, y: tz - 3 }, ...arcPts(y, cz, 3)], ox, oy, style.rod));
    }
    const wt = P.tipZ(wings, z0, a);
    const wc = wt + wings.rodLength;
    out.push(box(-3, wt - 3, 3, wc + 3, ox, oy, style.rod));
    // Body side (the far one), spacers, levers, brackets, knuckles and wings.
    out.push(draw(P.bodyOutline(), ox, oy, style.body));
    for (const s of [1, -1]) out.push(box(s * 20 - 5, P.BODY_SPACER.z0, s * 20 + 5, P.BODY_SPACER.z0 + 10, ox, oy, style.small));
    for (const [name, m] of [
      ['head', head],
      ['tail', tail],
    ] as const) {
      const shape = P.lever(design, name);
      out.push(draw(P.placeLever(shape.outer, { x: piv[name].y, y: piv[name].z }, m, a), ox, oy, style.lever));
      for (const h of shape.holes) out.push(draw(P.placeLever(h, { x: piv[name].y, y: piv[name].z }, m, a), ox, oy, style.hole));
    }
    const [wlo, whi] = zRange(P.placeWing(rect(P.WING_INNER_X, P.HINGE_Z - 3, 78, P.HINGE_Z + 1), wings, a, 1));
    out.push(box(-26, wlo, 22, whi, ox, oy, 'fill="#c77dba" fill-opacity="0.2" stroke="#c77dba" stroke-width="0.4" stroke-dasharray="2 1"'));
    for (const s of [1, -1]) {
      out.push(box(s * P.BRACKET_Y[0], P.BODY_TOP, s * P.BRACKET_Y[1], P.HINGE_Z + 3, ox, oy, style.small));
      const [klo, khi] = zRange(P.placeWing(P.knuckle().outer, wings, a, 1));
      out.push(box(s * P.KNUCKLE_Y[0], klo, s * P.KNUCKLE_Y[1], khi, ox, oy, style.wing));
    }
    out.push(text(ox + 10, oy + rowH - 6, `Side, shaft at ${a}°: head lift ${lift(head, a).toFixed(1)} mm, ${P.leverAngle(head, a).toFixed(1)}°; tail lift ${lift(tail, a).toFixed(1)} mm, ${P.leverAngle(tail, a).toFixed(1)}°`));

    // ---- front view: looking from the head end (−y), x to the right, z up.
    const fx = sideW + frontW / 2;
    out.push(box(-P.BASE.x, -P.T, P.BASE.x, 0, fx, oy, style.base));
    out.push(box(-P.UPRIGHT_HALF_W, -P.T, P.UPRIGHT_HALF_W, P.UPRIGHT_TOP, fx, oy, style.frame));
    const wingCam = camShapes[motions.indexOf(wings)];
    out.push(draw(P.placeCam(wingCam.outer, z0, a), fx, oy, style.cam));
    for (const h of wingCam.holes) out.push(draw(P.placeCam(h, z0, a), fx, oy, style.hole));
    for (const z of [P.LOWER_GUIDE_Z, P.UPPER_GUIDE_Z]) {
      out.push(box(-P.GUIDE_HALF_W, z, -3.2, z + P.T, fx, oy, style.guide));
      out.push(box(3.2, z, P.GUIDE_HALF_W, z + P.T, fx, oy, style.guide));
    }
    out.push(draw(P.wingRod(wings.rodLength).outer.map((p) => ({ x: p.x, y: p.y + wt })), fx, oy, style.rod));
    for (const s of [1, -1]) {
      out.push(box(s * P.BODY_IN, 128, s * (P.BODY_IN + P.T), P.NOTCH_Z, fx, oy, style.body));
      out.push(draw(P.bracket(0).outer.map((p) => ({ x: s * p.x, y: p.y })), fx, oy, style.small));
      out.push(draw(P.placeWing(P.wingSection(), wings, a, s as 1 | -1), fx, oy, style.wing));
      out.push(draw(P.placeWing(P.knuckle().outer, wings, a, s as 1 | -1), fx, oy, style.wing));
    }
    out.push(text(fx, oy + rowH - 6, `Front, shaft at ${a}°: wing rod lift ${lift(wings, a).toFixed(1)} mm, wings ${P.leverAngle(wings, a).toFixed(1)}°`));
  });
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}">`,
    `<rect width="${W}" height="${H}" fill="#fff"/>`,
    ...out,
    '</svg>',
    '',
  ].join('\n');
}

/** Upper half-circle points from angle 0 to π, for a round rod top. */
function arcPts(cx: number, cz: number, r: number): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = (Math.PI * i) / 24;
    pts.push({ x: cx + r * Math.cos(t), y: cz + r * Math.sin(t) });
  }
  return pts;
}
