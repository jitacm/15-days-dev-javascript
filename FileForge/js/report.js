/** Convert file metadata to an Excel-friendly CSV document.
 * Prefix formula-like text cells to prevent spreadsheet formula execution.
 */
export function toCSV(files) {
  const headers = ["Original name", "Proposed name", "Size (bytes)", "Type", "Category", "Status", "SHA-256"];
  const cell = (value) => {
    let text = String(value ?? "");
    if (typeof value === "string" && /^[\u0000-\u0020]*[=+\-@]/.test(text)) text = "'" + text;
    return '"' + text.replace(/"/g, '""') + '"';
  };
  const rows = files.map((f) => [f.original, f.proposed, f.size, f.type, f.category, f.status, f.hash || ""]);
  return [headers, ...rows].map((row) => row.map(cell).join(",")).join("\r\n");
}
