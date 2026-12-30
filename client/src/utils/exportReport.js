/**
 * Pure client-side CSV / Excel export helpers.
 * Never sends data to any external service.
 */

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportToCsv(filename, columns, rows) {
  const header = columns.map((c) => escapeCsvCell(c.label)).join(',');
  const body = rows.map((row) =>
    columns.map((c) => escapeCsvCell(row[c.key])).join(',')
  );
  const csvContent = [header, ...body].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, filename.endsWith('.csv') ? filename : `${filename}.csv`);
}

export function exportToExcel(filename, columns, rows) {
  // Spreadsheet-compatible HTML table saved with .xls extension (no external deps)
  const ths = columns.map((c) => `<th>${String(c.label)}</th>`).join('');
  const trs = rows
    .map(
      (row) =>
        `<tr>${columns
          .map((c) => `<td>${String(row[c.key] ?? '')}</td>`)
          .join('')}</tr>`
    )
    .join('');
  const html = `<html><head><meta charset="UTF-8" /></head><body><table border="1"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></body></html>`;
  const blob = new Blob([html], { type: 'application/vnd.ms-excel' });
  triggerDownload(blob, filename.endsWith('.xls') ? filename : `${filename}.xls`);
}
