"use client";

import { useState } from "react";
import { useDemo } from "@/components/app/demo-provider";
import { VIETNAM_BANKS, generateVietQrUrl } from "@/lib/vietqr";

export function VietQrModal({ onClose }: { onClose: () => void }) {
  const { state, updateBankInfo, showToast } = useDemo();
  const [bankId, setBankId] = useState(state.bankInfo?.bankId || "MB");
  const [accountNumber, setAccountNumber] = useState(state.bankInfo?.accountNumber || "0987654321");
  const [accountName, setAccountName] = useState(state.bankInfo?.accountName || "NGUYEN VAN NAM");
  const [suggestedAmount, setSuggestedAmount] = useState<number | undefined>(undefined);
  const [memo, setMemo] = useState(`Mung cuoi ${state.couple}`);

  const qrUrl = generateVietQrUrl({
    bankId,
    accountNumber,
    accountName,
    amount: suggestedAmount,
    addInfo: memo,
    template: "compact2",
  });

  function saveConfig() {
    const selected = VIETNAM_BANKS.find(b => b.id === bankId);
    updateBankInfo({
      bankId,
      bankName: selected?.name || bankId,
      accountNumber,
      accountName,
      qrTemplate: "compact2",
    });
    showToast("Đã lưu thông tin tài khoản nhận tiền mừng!");
    onClose();
  }

  function copyQrLink() {
    if (qrUrl) {
      navigator.clipboard.writeText(qrUrl);
      showToast("Đã sao chép link ảnh mã QR!");
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <section className="modal-card vietqr-modal" role="dialog" aria-modal="true" style={{ maxWidth: "680px", width: "95%" }}>
        <h2>Mã VietQR Mừng Cưới Thông Minh</h2>
        <p className="small muted">
          Khách có thể quét mã qua mọi ứng dụng ngân hàng (Vietcombank, MB, Techcombank, Momo...) để chuyển khoản mừng cưới.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginTop: "16px" }}>
          <div>
            <div className="field">
              <label htmlFor="bank-select">Ngân hàng thụ hưởng</label>
              <select
                id="bank-select"
                value={bankId}
                onChange={e => setBankId(e.target.value)}
              >
                {VIETNAM_BANKS.map(bank => (
                  <option key={bank.id} value={bank.id}>
                    {bank.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="acc-num">Số tài khoản / Số điện thoại</label>
              <input
                id="acc-num"
                value={accountNumber}
                onChange={e => setAccountNumber(e.target.value)}
                placeholder="Nhập số tài khoản"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="acc-name">Tên chủ tài khoản (không dấu)</label>
              <input
                id="acc-name"
                value={accountName}
                onChange={e => setAccountName(e.target.value.toUpperCase())}
                placeholder="NGUYEN VAN A"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="memo">Nội dung chuyển khoản mặc định</label>
              <input
                id="memo"
                value={memo}
                onChange={e => setMemo(e.target.value)}
                placeholder="Mung cuoi Nam An"
              />
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#fcf8f7", padding: "16px", borderRadius: "12px", border: "1px dashed #e2c0b8" }}>
            <span style={{ fontSize: "12px", fontWeight: "600", color: "#8b263e", marginBottom: "8px" }}>
              MÃ VIETQR TIÊU CHUẨN NAPAS 247
            </span>
            {qrUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={qrUrl}
                alt="VietQR Mừng cưới"
                style={{ width: "240px", height: "auto", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", background: "#fff" }}
              />
            ) : (
              <div style={{ padding: "40px 20px", textAlign: "center", color: "#9ca3af" }}>
                Vui lòng điền đủ STK và Ngân hàng để tạo mã
              </div>
            )}
            <div style={{ marginTop: "12px", display: "flex", gap: "8px" }}>
              <button type="button" className="btn secondary small-btn" onClick={copyQrLink}>
                📋 Sao chép link QR
              </button>
            </div>
          </div>
        </div>

        <div className="modal-actions" style={{ marginTop: "20px" }}>
          <button className="btn secondary" type="button" onClick={onClose}>
            Đóng
          </button>
          <button className="btn" type="button" onClick={saveConfig}>
            Lưu cài đặt VietQR
          </button>
        </div>
      </section>
    </div>
  );
}
