export function money(value: number | string | undefined) {
  return `${new Intl.NumberFormat("vi-VN").format(Number(value || 0))} đ`;
}

export function million(value: number | string | undefined) {
  return `${(Number(value || 0) / 1_000_000).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} tr`;
}

export function shortDate(value: string | undefined) {
  if (!value) return "Chưa đặt";
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
}

export function downloadCsv(filename: string, rows: Array<Array<string | number | undefined>>) {
  const csv = rows.map(row => row.map(value => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
