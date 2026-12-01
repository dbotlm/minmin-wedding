"use client";

import { useState } from "react";
import { useDemo, NewGuest } from "@/components/app/demo-provider";
import { downloadCsv } from "@/lib/format";

export function ImportGuestsModal({ onClose }: { onClose: () => void }) {
  const { importGuests } = useDemo();
  const [pasteText, setPasteText] = useState("");
  const [preview, setPreview] = useState<NewGuest[]>([]);
  const [error, setError] = useState("");

  function downloadSample() {
    downloadCsv("mau-danh-sach-khach-moi.csv", [
      ["Tên khách", "Khách của", "Nhóm", "Trạng thái", "Số mâm", "Số điện thoại", "Ghi chú"],
      ["Nguyễn Văn An", "Nhà trai", "Họ hàng", "Sẽ đến", 1, "0912345678", "Bác ruột chú rể"],
      ["Trần Thị Bình", "Nhà gái", "Bạn bè", "Chờ phản hồi", 0, "0987654321", "Bạn đại học cô dâu"],
      ["Lê Hoàng Long", "Nhà trai", "Đồng nghiệp", "Chưa mời", 0, "0905123456", "Phòng Kế toán"],
    ]);
  }

  function parseContent(raw: string) {
    setError("");
    const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    if (lines.length === 0) {
      setPreview([]);
      return;
    }

    const parsed: NewGuest[] = [];
    // Check if first line is header
    const firstLineLower = lines[0].toLowerCase();
    const hasHeader = firstLineLower.includes("tên") || firstLineLower.includes("name") || firstLineLower.includes("khách");
    const dataLines = hasHeader ? lines.slice(1) : lines;

    for (const line of dataLines) {
      // Split by tab (Excel copy) or comma (CSV) or semicolon
      const separator = line.includes("\t") ? "\t" : line.includes(";") ? ";" : ",";
      const parts = line.split(separator).map(p => p.trim().replace(/^["']|["']$/g, ""));

      if (parts[0]) {
        parsed.push({
          name: parts[0],
          side: parts[1] || "Nhà trai",
          group: parts[2] || "Họ hàng",
          status: parts[3] || "Chưa mời",
          tables: parts[4] ? Number(parts[4]) || 0 : 0,
          phone: parts[5] || "",
          note: parts[6] || "",
        });
      }
    }

    setPreview(parsed);
  }

  function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = String(e.target?.result || "");
      setPasteText(text);
      parseContent(text);
    };
    reader.onerror = () => {
      setError("Không thể đọc tệp tin. Vui lòng thử sao chép & dán nội dung.");
    };
    reader.readAsText(file, "UTF-8");
  }

  function handleImport() {
    if (preview.length === 0) {
      setError("Chưa có khách nào được nhận diện để nhập.");
      return;
    }
    importGuests(preview);
    onClose();
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <section className="modal-card import-modal" role="dialog" aria-modal="true" style={{ maxWidth: "680px", width: "95%" }}>
        <h2>Nhập danh sách khách từ Excel / CSV</h2>
        <p className="small muted">
          Bạn có thể dán trực tiếp các dòng sao chép từ Excel hoặc tải lên tệp <code>.csv</code>.
        </p>

        <div style={{ display: "flex", gap: "8px", margin: "12px 0 16px 0", flexWrap: "wrap" }}>
          <button type="button" className="btn secondary small-btn" onClick={downloadSample}>
            📥 Tải file mẫu Excel (.csv)
          </button>
          <label className="btn secondary small-btn" style={{ cursor: "pointer" }}>
            📂 Chọn tệp tin từ máy tính
            <input type="file" accept=".csv,.txt" style={{ display: "none" }} onChange={handleFileUpload} />
          </label>
        </div>

        <div className="field">
          <label htmlFor="paste-area">Hoặc dán trực tiếp dữ liệu từ Excel (mỗi dòng một người):</label>
          <textarea
            id="paste-area"
            rows={5}
            placeholder={`Nguyễn Văn A\tNhà trai\tHọ hàng\tSẽ đến\t1\t0912345678\tBác ruột\nTrần Thị B\tNhà gái\tBạn bè\tChờ phản hồi\t0\t0987654321\tBạn cô dâu`}
            value={pasteText}
            onChange={e => {
              setPasteText(e.target.value);
              parseContent(e.target.value);
            }}
            style={{ width: "100%", fontFamily: "monospace", fontSize: "13px", padding: "10px", borderRadius: "8px", border: "1px solid #d1d5db" }}
          />
        </div>

        {error && <p style={{ color: "#dc2626", fontSize: "13px", marginTop: "8px" }}>{error}</p>}

        {preview.length > 0 && (
          <div style={{ marginTop: "16px" }}>
            <h4 style={{ margin: "0 0 8px 0", fontSize: "14px" }}>
              Xem trước: Nhận diện được <strong>{preview.length}</strong> khách mời
            </h4>
            <div style={{ maxHeight: "180px", overflowY: "auto", border: "1px solid #e5e7eb", borderRadius: "8px" }}>
              <table style={{ width: "100%", fontSize: "12px", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f9fafb", textAlign: "left", borderBottom: "1px solid #e5e7eb" }}>
                    <th style={{ padding: "6px 10px" }}>Tên khách</th>
                    <th style={{ padding: "6px 10px" }}>Bên</th>
                    <th style={{ padding: "6px 10px" }}>Nhóm</th>
                    <th style={{ padding: "6px 10px" }}>Trạng thái</th>
                    <th style={{ padding: "6px 10px" }}>SĐT</th>
                  </tr>
                </thead>
                <tbody>
                  {preview.slice(0, 10).map((g, i) => (
                    <tr key={i} style={{ borderBottom: "1px solid #f3f4f6" }}>
                      <td style={{ padding: "6px 10px", fontWeight: "600" }}>{g.name}</td>
                      <td style={{ padding: "6px 10px" }}>{g.side}</td>
                      <td style={{ padding: "6px 10px" }}>{g.group}</td>
                      <td style={{ padding: "6px 10px" }}>{g.status}</td>
                      <td style={{ padding: "6px 10px" }}>{g.phone || "—"}</td>
                    </tr>
                  ))}
                  {preview.length > 10 && (
                    <tr>
                      <td colSpan={5} style={{ padding: "6px 10px", textAlign: "center", color: "#6b7280" }}>
                        ... và {preview.length - 10} khách nữa
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="modal-actions" style={{ marginTop: "20px" }}>
          <button className="btn secondary" type="button" onClick={onClose}>
            Huỷ bỏ
          </button>
          <button
            className="btn"
            type="button"
            disabled={preview.length === 0}
            onClick={handleImport}
            style={{ opacity: preview.length === 0 ? 0.6 : 1 }}
          >
            Nhập {preview.length > 0 ? `(${preview.length} khách)` : ""}
          </button>
        </div>
      </section>
    </div>
  );
}
