/**
 * Each top-level page is a "sheet" in the drawing set; used by the page headers
 * and the footer title block ("SHEET 02 / 06").
 */
export const SHEETS = [
  { path: '/', name: 'Index' },
  { path: '/projects/', name: 'Projects' },
  { path: '/experience/', name: 'Experience' },
  { path: '/about/', name: 'About' },
  { path: '/contact/', name: 'Contact' },
  { path: '/writing/', name: 'Writing' },
];

export function sheetFor(currentPath = '/') {
  const index = SHEETS.reduce(
    (found, sheet, i) => (sheet.path !== '/' && currentPath.startsWith(sheet.path) ? i : found),
    0
  );
  const pad = (n) => String(n).padStart(2, '0');
  return {
    ...SHEETS[index],
    number: pad(index + 1),
    total: pad(SHEETS.length),
  };
}
