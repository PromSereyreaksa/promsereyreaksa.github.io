/**
 * The "PS" pixel monogram, as non-overlapping blocks on a letter grid.
 * u = column (left → right), v = row (top → bottom), w/d = size along u/v.
 * Shared by the isometric hero illustration and the flat header mark.
 */
export const MONOGRAM_BLOCKS = [
  // P
  { u: 0, v: 0, w: 1, d: 5 },
  { u: 1, v: 0, w: 2, d: 1 },
  { u: 2, v: 1, w: 1, d: 1 },
  { u: 1, v: 2, w: 2, d: 1 },
  // S
  { u: 4, v: 0, w: 3, d: 1 },
  { u: 4, v: 1, w: 1, d: 1 },
  { u: 4, v: 2, w: 3, d: 1 },
  { u: 6, v: 3, w: 1, d: 1 },
  { u: 4, v: 4, w: 3, d: 1 },
];

export const MONOGRAM_SIZE = { cols: 7, rows: 5 };
