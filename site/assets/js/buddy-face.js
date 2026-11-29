// Stage 1K — Buddy's face as integer pixel segments traced from references/master-reference.png (7x zoom).
// Coordinates are 1024x576 master pixels; the SVG viewBox below places them exactly where the
// original face sits on the CRT. Every expression shares the same head outline and coordinate system.
export const FACE_VIEWBOX = { x: 440, y: 168, w: 148, h: 100 };

// [x, y, w, h] rects. Stepped outline: top / right / bottom / left runs and the corner steps between them.
export const HEAD = [
  [481, 192, 21, 2], [490, 189, 79, 3], [553, 192, 24, 2], [569, 194, 9, 3], [577, 196, 4, 5],
  [579, 197, 3, 13], [582, 205, 3, 42], [580, 242, 3, 13], [576, 254, 4, 6], [568, 256, 9, 5],
  [552, 259, 25, 3], [495, 261, 65, 3], [480, 258, 20, 3], [475, 254, 5, 6],
  [473, 242, 4, 13], [471, 210, 3, 37], [474, 196, 3, 14], [477, 194, 8, 3],
];
// three upper-left sparkle strokes (stepped diagonals + the stepped horizontal pair)
const SPARKLES = [
  [[464, 172, 3, 3], [466, 175, 3, 3], [467, 178, 3, 3], [469, 181, 3, 3]],
  [[448, 180, 3, 3], [451, 182, 3, 3], [454, 184, 3, 3], [457, 186, 3, 3], [460, 188, 3, 3]],
  [[443, 197, 11, 2], [447, 199, 12, 2]],
];
const EYES_OPEN = [[501, 212, 5, 20], [552, 212, 5, 21]];
const SMILE = [[512, 241, 5, 2], [516, 243, 5, 2], [518, 245, 23, 2], [522, 247, 14, 2], [536, 243, 5, 2], [540, 240, 5, 2]];

// per-expression features (eyes, mouth, optional sparkles/brows); head is shared
export const EXPRESSION_FEATURES = Object.freeze({
  asleep: { eyes: [[497, 224, 11, 2], [548, 224, 11, 2]], mouth: [[524, 246, 10, 2]] },
  waking: { eyes: [[501, 220, 5, 9], [552, 220, 5, 9]], mouth: [[522, 245, 13, 2]] },
  neutral: { eyes: EYES_OPEN, mouth: [[519, 245, 19, 2]] },
  curious: { eyes: [[501, 212, 5, 20], [552, 208, 5, 15]], mouth: [[526, 241, 6, 2], [524, 243, 2, 4], [532, 243, 2, 4], [526, 247, 6, 2]], sparkles: [SPARKLES[0]] },
  happy: { eyes: EYES_OPEN, mouth: SMILE, sparkles: SPARKLES },
  worried: {
    eyes: [[501, 215, 5, 17], [552, 215, 5, 17]],
    brows: [[496, 209, 5, 2], [501, 207, 5, 2], [552, 207, 5, 2], [557, 209, 5, 2]],
    mouth: [[512, 248, 5, 2], [516, 246, 5, 2], [519, 244, 18, 2], [536, 246, 5, 2], [540, 248, 5, 2]],
  },
  corrupted: {
    // same features, a few segments displaced; still recognisably Buddy
    eyes: [[501, 212, 5, 9], [503, 223, 5, 9], [554, 214, 5, 20]],
    mouth: [[512, 242, 5, 2], [517, 243, 5, 2], [522, 246, 8, 2], [533, 244, 7, 2], [541, 240, 4, 2]],
    glitch: [[486, 189, 9, 3], [585, 222, 3, 8], [566, 262, 6, 2], [462, 210, 4, 2]],
    headShift: { index: 1, dx: 4 }, // main top run slides 4 px right
  },
  relieved: {
    eyes: [[497, 223, 3, 2], [500, 220, 6, 2], [506, 223, 3, 2], [548, 223, 3, 2], [551, 220, 6, 2], [557, 223, 3, 2]],
    mouth: [[515, 242, 5, 2], [519, 244, 18, 2], [537, 242, 5, 2]],
  },
});

const NS = 'http://www.w3.org/2000/svg';
const group = (cls, rects) => {
  const g = document.createElementNS(NS, 'g');
  g.setAttribute('class', cls);
  for (const [x, y, w, h] of rects) {
    const r = document.createElementNS(NS, 'rect');
    r.setAttribute('x', x); r.setAttribute('y', y); r.setAttribute('width', w); r.setAttribute('height', h);
    g.append(r);
  }
  return g;
};

/**
 * Build Buddy's face SVG: shared head + one <g class="expr expr-NAME"> per expression.
 * CSS (buddy-display.css) shows the group matching [data-expression]. Decorative (aria-hidden).
 */
export function createBuddyFace({ id = 'buddy-face', expression = 'happy' } = {}) {
  const { x, y, w, h } = FACE_VIEWBOX;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('id', id);
  svg.setAttribute('class', 'buddy-face');
  svg.setAttribute('viewBox', `${x} ${y} ${w} ${h}`);
  svg.setAttribute('shape-rendering', 'crispEdges');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.setAttribute('data-buddy-face', '');
  svg.setAttribute('data-expression', expression);
  for (const [name, f] of Object.entries(EXPRESSION_FEATURES)) {
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', `expr expr-${name}`);
    const head = HEAD.map((r, i) => (f.headShift && f.headShift.index === i ? [r[0] + f.headShift.dx, r[1], r[2], r[3]] : r));
    g.append(group('head', head), group('eyes', f.eyes), group('mouth', f.mouth));
    if (f.brows) g.append(group('brows', f.brows));
    if (f.sparkles) g.append(group('sparkles', f.sparkles.flat()));
    if (f.glitch) g.append(group('glitch', f.glitch));
    svg.append(g);
  }
  return svg;
}
