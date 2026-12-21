/**
 * CSV helpers.
 * Every cell is wrapped in double quotes and inner quotes are doubled,
 * so Hebrew company names like `בע"מ` and values with commas or line
 * breaks stay in their own column when the file is opened in Excel.
 */
export function csvCell(value: unknown): string {
  const str = value === undefined || value === null ? '' : String(value);
  return `"${str.replace(/"/g, '""')}"`;
}

export function csvLine(cells: unknown[]): string {
  return cells.map(csvCell).join(',');
}

export function buildCsv(rows: unknown[][]): string {
  return '\uFEFF' + rows.map(csvLine).join('\r\n');
}
