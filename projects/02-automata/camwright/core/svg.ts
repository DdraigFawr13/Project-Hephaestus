// Minimal 1:1 SVG of a cam outline in millimetres. The full export with bore, key,
// zero mark and label is AUT-FR-020 and AUT-FR-021 (milestone M2).

import type { CamProfile } from './profile.ts';

const f = (n: number) => n.toFixed(3);

export function profileToSvg(profile: CamProfile, label = 'cam'): string {
  const pts = profile.samples.map((p) => p.profile);
  const r = Math.max(...profile.samples.map((p) => Math.hypot(p.profile.x, p.profile.y))) + 5;
  const size = 2 * r;
  // SVG y grows downward, so y is negated to keep +y (the zero mark) at the top.
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${f(p.x)} ${f(-p.y)}`).join(' ') + ' Z';
  const rb = profile.params.baseRadius;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${f(size)}mm" height="${f(size)}mm" viewBox="${f(-r)} ${f(-r)} ${f(size)} ${f(size)}">`,
    `  <title>${label}</title>`,
    `  <path d="${d}" fill="none" stroke="#000" stroke-width="0.2"/>`,
    `  <circle cx="0" cy="0" r="${f(rb)}" fill="none" stroke="#888" stroke-width="0.1" stroke-dasharray="1 1"/>`,
    `  <path d="M-2 0 H2 M0 -2 V2" stroke="#000" stroke-width="0.1"/>`,
    `  <path d="M0 ${f(-rb + 2)} V${f(-rb + 6)}" stroke="#000" stroke-width="0.2"/>`,
    `</svg>`,
    '',
  ].join('\n');
}
