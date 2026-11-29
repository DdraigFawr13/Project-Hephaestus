// Printable paper template for hand cutting (AUT-FR-023): parts at 1:1 on US Letter,
// each page with a 50 mm scale-check bar. One page model renders to SVG and to PDF,
// so both outputs carry the same geometry.

import type { Point } from './profile.ts';
import { bounds, type Loop, type Shape, translate } from './shape.ts';

export const LETTER_MM = { width: 215.9, height: 279.4 };
export const SCALE_BAR_MM = 50;
const MARGIN = 12;
const HEADER = 16;
const FOOTER = 22;
const GAP = 8;
const LABEL = 5;

export type Mark =
  | { kind: 'line'; points: Point[]; closed?: boolean; width: number; dash?: boolean }
  | { kind: 'text'; at: Point; size: number; text: string };

/** One page in millimetres, origin top-left, y down. */
export interface Page {
  marks: Mark[];
}

export interface TemplatePart {
  label: string;
  /** Part outline in its own frame, millimetres, y up. */
  shape: Shape;
  /** Extra drawing in the part's frame (y up): centre crosses, dial ticks, notes. */
  extras?: Mark[];
  /** How many to cut; drawn once with "cut N" in the label. */
  count?: number;
}

export interface TemplateOptions {
  title: string;
  /** Short lines printed under the title on every page. */
  notes?: string[];
}

function cross(c: Point, size: number): Mark[] {
  return [
    { kind: 'line', points: [{ x: c.x - size, y: c.y }, { x: c.x + size, y: c.y }], width: 0.15 },
    { kind: 'line', points: [{ x: c.x, y: c.y - size }, { x: c.x, y: c.y + size }], width: 0.15 },
  ];
}

function centroid(loop: Loop): Point {
  const b = bounds(loop);
  return { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2 };
}

function scaleBar(x: number, y: number): Mark[] {
  const marks: Mark[] = [
    { kind: 'line', points: [{ x, y }, { x: x + SCALE_BAR_MM, y }], width: 0.4 },
  ];
  for (let i = 0; i <= SCALE_BAR_MM; i += 10) {
    marks.push({ kind: 'line', points: [{ x: x + i, y: y - (i % 50 === 0 ? 4 : 2.5) }, { x: x + i, y }], width: 0.3 });
  }
  marks.push({ kind: 'text', at: { x: x + SCALE_BAR_MM + 4, y: y - 0.5 }, size: 3, text: 'Scale check: this bar must measure 50 mm.' });
  marks.push({ kind: 'text', at: { x: x + SCALE_BAR_MM + 4, y: y + 4 }, size: 3, text: 'If not, reprint at 100% (Actual size), no "fit to page".' });
  return marks;
}

/** Places parts left to right in rows, starting a new page when one is full. */
export function layoutTemplate(parts: TemplatePart[], options: TemplateOptions): Page[] {
  const usableW = LETTER_MM.width - 2 * MARGIN;
  const top = MARGIN + HEADER;
  const bottom = LETTER_MM.height - MARGIN - FOOTER;
  const pages: Page[] = [];
  let marks: Mark[] = [];
  let x = MARGIN;
  let y = top;
  let rowH = 0;

  const finish = () => {
    if (marks.length === 0) return;
    const n = pages.length + 1;
    const head: Mark[] = [
      { kind: 'text', at: { x: MARGIN, y: MARGIN + 4 }, size: 5, text: `${options.title} (page ${n})` },
      ...(options.notes ?? []).map(
        (t, i): Mark => ({ kind: 'text', at: { x: MARGIN, y: MARGIN + 9 + 4 * i }, size: 3, text: t }),
      ),
    ];
    pages.push({ marks: [...head, ...marks, ...scaleBar(MARGIN, LETTER_MM.height - MARGIN - 10)] });
    marks = [];
  };

  const sorted = parts.slice().sort((a, b) => {
    const ha = bounds(a.shape.outer);
    const hb = bounds(b.shape.outer);
    return hb.y1 - hb.y0 - (ha.y1 - ha.y0);
  });
  for (const part of sorted) {
    const b = bounds(part.shape.outer);
    const w = b.x1 - b.x0;
    const h = b.y1 - b.y0 + LABEL;
    if (w > usableW || h > bottom - top) {
      throw new RangeError(`Part "${part.label}" is ${w.toFixed(1)} x ${h.toFixed(1)} mm and does not fit on US Letter.`);
    }
    if (x + w > MARGIN + usableW) {
      x = MARGIN;
      y += rowH + GAP;
      rowH = 0;
    }
    if (y + h > bottom) {
      finish();
      x = MARGIN;
      y = top;
      rowH = 0;
    }
    // Part frame is y up; the page is y down. Flip, then move the box to (x, y + LABEL).
    const toPage = (l: Loop) => translate(l.map((p) => ({ x: p.x - b.x0, y: b.y1 - p.y })), x, y + LABEL);
    const label = part.count && part.count > 1 ? `${part.label} (cut ${part.count})` : part.label;
    marks.push({ kind: 'text', at: { x, y: y + 3.5 }, size: 3.2, text: label });
    marks.push({ kind: 'line', points: toPage(part.shape.outer), closed: true, width: 0.3 });
    for (const hole of part.shape.holes) {
      marks.push({ kind: 'line', points: toPage(hole), closed: true, width: 0.3 });
      const c = toPage([centroid(hole)])[0];
      marks.push(...cross(c, 1.5));
    }
    for (const e of part.extras ?? []) {
      if (e.kind === 'line') marks.push({ ...e, points: toPage(e.points) });
      else marks.push({ ...e, at: toPage([e.at])[0] });
    }
    x += w + GAP;
    rowH = Math.max(rowH, h);
  }
  finish();
  return pages;
}

const f = (n: number) => n.toFixed(3);
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function pageToSvg(page: Page): string {
  const { width: W, height: H } = LETTER_MM;
  const body = page.marks.map((m) => {
    if (m.kind === 'text') {
      return `  <text x="${f(m.at.x)}" y="${f(m.at.y)}" font-family="Helvetica, Arial, sans-serif" font-size="${m.size}" fill="#000">${esc(m.text)}</text>`;
    }
    const d = m.points.map((p, i) => `${i ? 'L' : 'M'}${f(p.x)} ${f(p.y)}`).join(' ') + (m.closed ? ' Z' : '');
    const dash = m.dash ? ' stroke-dasharray="1 1"' : '';
    return `  <path d="${d}" fill="none" stroke="#000" stroke-width="${m.width}"${dash}/>`;
  });
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}">`,
    `  <rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>`,
    ...body,
    '</svg>',
    '',
  ].join('\n');
}

const PT = 72 / 25.4;

function pdfText(s: string): string {
  // Helvetica with WinAnsi covers ASCII; anything else becomes '?'.
  return s.replace(/[^\x20-\x7e]/g, '?').replace(/([\\()])/g, '\\$1');
}

/** A minimal PDF 1.4: one page per template page, vector strokes and Helvetica text. */
export function pagesToPdf(pages: Page[]): Uint8Array {
  const { width: W, height: H } = LETTER_MM;
  const pw = (W * PT).toFixed(2);
  const ph = (H * PT).toFixed(2);
  const objects: string[] = [];
  // 1 catalog, 2 pages, 3 font, then a page and a content stream per page.
  const kids = pages.map((_, i) => `${4 + 2 * i} 0 R`).join(' ');
  objects.push('<< /Type /Catalog /Pages 2 0 R >>');
  objects.push(`<< /Type /Pages /Kids [${kids}] /Count ${pages.length} >>`);
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  const X = (x: number) => (x * PT).toFixed(3);
  const Y = (y: number) => ((H - y) * PT).toFixed(3);
  for (const [i, page] of pages.entries()) {
    const ops: string[] = ['1 J 1 j 0 G 0 g'];
    for (const m of page.marks) {
      if (m.kind === 'text') {
        ops.push(`BT /F1 ${(m.size * PT).toFixed(2)} Tf ${X(m.at.x)} ${Y(m.at.y)} Td (${pdfText(m.text)}) Tj ET`);
      } else {
        ops.push(`${(m.width * PT).toFixed(3)} w ${m.dash ? `[${PT.toFixed(3)} ${PT.toFixed(3)}] 0 d` : '[] 0 d'}`);
        ops.push(m.points.map((p, k) => `${X(p.x)} ${Y(p.y)} ${k ? 'l' : 'm'}`).join(' ') + (m.closed ? ' h S' : ' S'));
      }
    }
    const stream = ops.join('\n');
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + 2 * i} 0 R >>`,
    );
    objects.push(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
  }
  let out = '%PDF-1.4\n';
  const offsets: number[] = [];
  objects.forEach((body, i) => {
    offsets.push(out.length);
    out += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xref = out.length;
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const o of offsets) out += `${String(o).padStart(10, '0')} 00000 n \n`;
  out += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new TextEncoder().encode(out);
}

/** Angle dial for measuring: ticks every 10°, numbers every 30°, increasing anticlockwise from 0 at the top. */
export function angleDial(radius: number): TemplatePart {
  const extras: Mark[] = [];
  for (let d = 0; d < 360; d += 10) {
    const t = ((90 + d) * Math.PI) / 180;
    const r0 = d % 30 === 0 ? radius - 6 : radius - 3;
    extras.push({
      kind: 'line',
      points: [
        { x: r0 * Math.cos(t), y: r0 * Math.sin(t) },
        { x: radius * Math.cos(t), y: radius * Math.sin(t) },
      ],
      width: 0.25,
    });
    if (d % 30 === 0) {
      const rt = radius - 11;
      extras.push({ kind: 'text', at: { x: rt * Math.cos(t) - 2.5, y: rt * Math.sin(t) - 1 }, size: 3, text: String(d) });
    }
  }
  const outer: Loop = [];
  for (let i = 0; i < 180; i++) outer.push({ x: radius * Math.cos((2 * Math.PI * i) / 180), y: radius * Math.sin((2 * Math.PI * i) / 180) });
  const hole: Loop = [];
  for (let i = 0; i < 36; i++) hole.push({ x: 4 * Math.cos((-2 * Math.PI * i) / 36), y: 4 * Math.sin((-2 * Math.PI * i) / 36) });
  return { label: 'Angle dial (paper, glue behind the crank)', shape: { outer, holes: [hole] }, extras };
}
