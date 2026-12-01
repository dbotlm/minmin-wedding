"use client";

import { useState } from "react";
import Link from "next/link";
import { useDemo } from "@/components/app/demo-provider";
import { generateVietQrUrl } from "@/lib/vietqr";
import { shortDate } from "@/lib/format";

export function RsvpView() {
  const { state, submitRsvp, showToast } = useDemo();
  const [name, setName] = useState("");
  const [side, setSide] = useState("Nhà gái");
  const [group, setGroup] = useState("Bạn bè");
  const [status, setStatus] = useState("Sẽ đến");
  const [guestsCount, setGuestsCount] = useState(1);
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [showGiftQr, setShowGiftQr] = useState(false);

  const qrUrl = generateVietQrUrl({
    bankId: state.bankInfo?.bankId || "MB",
    accountNumber: state.bankInfo?.accountNumber || "0987654321",
    accountName: state.bankInfo?.accountName || "NGUYEN VAN NAM",
    addInfo: `Mung cuoi ${state.couple} tu ${name || "ban"}`,
    template: "compact2",
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      showToast("Vui lòng nhập tên của bạn");
      return;
    }

    submitRsvp({
      name: name.trim(),
      side,
      group,
      status,
      guestsCount: Number(guestsCount) || 1,
      phone: phone.trim(),
      note: note.trim(),
    });

    setSubmitted(true);
  }

  return (
    <div style={{ minHeight: "100vh", background: "#fcf8f7", padding: "40px 16px", fontFamily: "var(--font-sans, system-ui, sans-serif)", color: "#2c2420" }}>
      <div style={{ maxWidth: "560px", margin: "0 auto", background: "#ffffff", borderRadius: "16px", boxShadow: "0 10px 30px rgba(121, 35, 56, 0.08)", overflow: "hidden", border: "1px solid #f3e6e2" }}>
        
        {/* Header Cover */}
        <div style={{ background: "linear-gradient(135deg, #792338 0%, #4a1523 100%)", color: "#fff", padding: "40px 24px", textAlign: "center", position: "relative" }}>
          <div style={{ fontSize: "36px", marginBottom: "8px" }}>囍</div>
          <p style={{ letterSpacing: "3px", textTransform: "uppercase", fontSize: "12px", opacity: 0.9, margin: 0 }}>
            THIỆP MỜI BÁO HỶ & THAM DỰ
          </p>
          <h1 style={{ fontFamily: "var(--font-serif, serif)", fontSize: "32px", fontWeight: "400", margin: "16px 0 8px 0" }}>
            {state.couple}
          </h1>
          <p style={{ fontSize: "15px", opacity: 0.95, margin: 0 }}>
            Trân trọng kính mời quý khách tới chung vui cùng gia đình chúng tôi
          </p>
        </div>

        {/* Wedding Event Info */}
        <div style={{ padding: "28px 24px", borderBottom: "1px dashed #e8dcd9", background: "#fdfbfb" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", textAlign: "center" }}>
            <div style={{ padding: "12px", background: "#fff", borderRadius: "8px", border: "1px solid #eedfdc" }}>
              <span style={{ fontSize: "12px", color: "#8b263e", fontWeight: "600", textTransform: "uppercase" }}>Ngày tổ chức</span>
              <div style={{ fontSize: "18px", fontWeight: "700", marginTop: "4px" }}>{shortDate(state.date)}</div>
              <div style={{ fontSize: "12px", color: "#6b7280" }}>{state.venue?.time || "11:30 Trưa"}</div>
            </div>
            <div style={{ padding: "12px", background: "#fff", borderRadius: "8px", border: "1px solid #eedfdc" }}>
              <span style={{ fontSize: "12px", color: "#8b263e", fontWeight: "600", textTransform: "uppercase" }}>Địa điểm</span>
              <div style={{ fontSize: "14px", fontWeight: "600", marginTop: "4px" }}>{state.venue?.name || "Trung tâm Tiệc cưới"}</div>
              <div style={{ fontSize: "12px", color: "#6b7280" }}>{state.venue?.address || "Hà Nội"}</div>
            </div>
          </div>
        </div>

        {/* RSVP Form */}
        <div style={{ padding: "32px 24px" }}>
          {submitted ? (
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <div style={{ fontSize: "48px", marginBottom: "12px" }}>🎉</div>
              <h3 style={{ color: "#792338", fontSize: "22px", margin: "0 0 8px 0" }}>Cảm ơn bạn rất nhiều!</h3>
              <p style={{ color: "#4b5563", fontSize: "15px", lineHeight: "1.6" }}>
                Phản hồi của <strong>{name}</strong> ({status}) đã được chuyển thẳng tới danh sách khách mời của cô dâu chú rể.
              </p>

              <div style={{ marginTop: "24px", display: "flex", flexDirection: "column", gap: "10px" }}>
                <button
                  type="button"
                  className="btn secondary"
                  onClick={() => setShowGiftQr(!showGiftQr)}
                  style={{ width: "100%", justifyContent: "center" }}
                >
                  {showGiftQr ? "Ẩn mã mừng cưới" : "🎁 Gửi quà mừng từ xa qua VietQR"}
                </button>
                <button
                  type="button"
                  className="btn ghost"
                  onClick={() => setSubmitted(false)}
                >
                  Chỉnh sửa lại phản hồi
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <h3 style={{ fontSize: "18px", margin: "0 0 16px 0", color: "#792338", textAlign: "center" }}>
                Xác nhận tham dự (RSVP)
              </h3>

              <div className="field">
                <label htmlFor="rsvp-name">Họ và tên của bạn *</label>
                <input
                  id="rsvp-name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Ví dụ: Hoàng Minh & Bạn gái"
                  required
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div className="field">
                  <label htmlFor="rsvp-side">Bạn là khách của</label>
                  <select id="rsvp-side" value={side} onChange={e => setSide(e.target.value)}>
                    <option value="Nhà trai">Nhà trai / Chú rể</option>
                    <option value="Nhà gái">Nhà gái / Cô dâu</option>
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="rsvp-group">Mối quan hệ</label>
                  <select id="rsvp-group" value={group} onChange={e => setGroup(e.target.value)}>
                    <option value="Bạn bè">Bạn bè</option>
                    <option value="Họ hàng">Họ hàng thân thiết</option>
                    <option value="Đồng nghiệp">Đồng nghiệp cơ quan</option>
                    <option value="Đối tác">Đối tác</option>
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div className="field">
                  <label htmlFor="rsvp-status">Bạn sẽ tham dự chứ?</label>
                  <select id="rsvp-status" value={status} onChange={e => setStatus(e.target.value)}>
                    <option value="Sẽ đến">Chắc chắn sẽ đến ❤️</option>
                    <option value="Chờ phản hồi">Chưa chắc chắn / Sẽ báo lại</option>
                    <option value="Chưa mời">Rất tiếc không thể đến</option>
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="rsvp-count">Số người tham dự</label>
                  <input
                    id="rsvp-count"
                    type="number"
                    min="1"
                    max="10"
                    value={guestsCount}
                    onChange={e => setGuestsCount(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="rsvp-phone">Số điện thoại (để gửi thiệp & nhắc lịch)</label>
                <input
                  id="rsvp-phone"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="09xxxxxxxx"
                />
              </div>

              <div className="field">
                <label htmlFor="rsvp-note">Lời chúc gửi tới cô dâu & chú rể</label>
                <textarea
                  id="rsvp-note"
                  rows={3}
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  placeholder="Chúc hai bạn trăm năm hạnh phúc, đầu bạc răng long!"
                  style={{ width: "100%", padding: "8px 12px", borderRadius: "8px", border: "1px solid #d1d5db" }}
                />
              </div>

              <button
                type="submit"
                className="btn"
                style={{ width: "100%", marginTop: "16px", padding: "12px", fontSize: "16px", justifyContent: "center" }}
              >
                Gửi xác nhận tham dự 💌
              </button>
            </form>
          )}

          {/* VietQR Remote Gift Section */}
          {showGiftQr && (
            <div style={{ marginTop: "24px", padding: "20px", background: "#fcf8f7", borderRadius: "12px", border: "1px dashed #dca59e", textAlign: "center" }}>
              <h4 style={{ color: "#792338", margin: "0 0 6px 0" }}>Mừng Cưới Online (VietQR)</h4>
              <p style={{ fontSize: "13px", color: "#6b7280", margin: "0 0 16px 0" }}>
                Quét mã bên dưới bằng bất kỳ ứng dụng ngân hàng hoặc ví điện tử:
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrUrl}
                alt="VietQR Mừng cưới"
                style={{ width: "220px", height: "auto", borderRadius: "8px", margin: "0 auto", display: "block", boxShadow: "0 4px 12px rgba(0,0,0,0.08)", background: "#fff" }}
              />
              <p style={{ fontSize: "12px", color: "#4b5563", marginTop: "12px" }}>
                STK: <strong>{state.bankInfo?.accountNumber}</strong> ({state.bankInfo?.bankName})<br />
                Chủ TK: <strong>{state.bankInfo?.accountName}</strong>
              </p>
            </div>
          )}

        </div>

        {/* Footer Navigation */}
        <div style={{ padding: "16px 24px", background: "#f9fafb", borderTop: "1px solid #f3f4f6", textAlign: "center", fontSize: "13px" }}>
          <span style={{ color: "#6b7280" }}>Được tạo bởi Min Min · </span>
          <Link href="/app/dashboard" style={{ color: "#792338", fontWeight: "600", textDecoration: "none" }}>
            Vào Không gian Lập kế hoạch cưới →
          </Link>
        </div>

      </div>
    </div>
  );
}
