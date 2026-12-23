/**
 * @file csvExport.js
 * @description Lightweight utility to export arrays of objects as Excel/Google-Sheets-friendly CSV files.
 */

const escapeCsvCell = (value) => {
  if (value === null || value === undefined) return '""';
  const str = String(value).replace(/\r?\n/g, ' ').replace(/"/g, '""');
  return `"${str}"`;
};

export function downloadCsv(filename, columns, rows) {
  if (typeof window === 'undefined' || !Array.isArray(rows) || rows.length === 0) return;

  const header = columns.map((c) => escapeCsvCell(c.label)).join(',');
  const body = rows
    .map((row) =>
      columns
        .map((c) => {
          const val = typeof c.value === 'function' ? c.value(row) : row[c.key];
          return escapeCsvCell(val);
        })
        .join(',')
    )
    .join('\r\n');

  // UTF-8 BOM ensures Excel opens special characters correctly
  const blob = new Blob([`\uFEFF${header}\r\n${body}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
