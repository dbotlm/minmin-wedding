"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDemo } from "@/components/app/demo-provider";
import { PageHeading } from "@/components/app/ui";
import { VIETNAM_BANKS, generateVietQrUrl } from "@/lib/vietqr";

export function SettingsScreen() {
  const { state, updateWedding, updateBankInfo, resetDemo, showToast } = useDemo();
  const router = useRouter();

  function saveSettings(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    updateWedding({ couple: String(values.get("couple")), date: String(values.get("date")), region: String(values.get("region")) });
  }

  function saveBank(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const bankId = String(values.get("bankId"));
    const selected = VIETNAM_BANKS.find(b => b.id === bankId);
    updateBankInfo({
      bankId,
      bankName: selected?.name || bankId,
      accountNumber: String(values.get("accountNumber")),
      accountName: String(values.get("accountName")),
      qrTemplate: "compact2",
    });
  }

  function logout() {
    router.push("/app");
    showToast("Đã rời khỏi bản demo");
  }

  const qrUrl = generateVietQrUrl({
    bankId: state.bankInfo?.bankId || "MB",
    accountNumber: state.bankInfo?.accountNumber || "0987654321",
    accountName: state.bankInfo?.accountName || "NGUYEN VAN NAM",
    addInfo: `Mung cuoi ${state.couple}`,
    template: "compact2",
  });

  return <>
    <PageHeading eyebrow="THÔNG TIN KẾ HOẠCH" title="Cài đặt" description="Cập nhật thông tin ngày cưới, phong tục và tài khoản VietQR nhận tiền mừng." />
    <div className="settings-grid">
      <section className="card card-pad"><div className="card-title"><h2>Thông tin ngày cưới</h2></div>
        <form key={`${state.couple}-${state.date}-${state.region}`} onSubmit={saveSettings}>
          <div className="field"><label htmlFor="couple">Tên hai bạn</label><input id="couple" name="couple" defaultValue={state.couple} required /></div>
          <div className="field"><label htmlFor="wedding-date">Ngày cưới</label><input id="wedding-date" name="date" type="date" defaultValue={state.date} required /></div>
          <div className="field"><label htmlFor="region">Phong tục gia đình</label><select id="region" name="region" defaultValue={state.region}><option>Miền Bắc</option><option>Miền Trung</option><option>Miền Nam</option></select></div>
          <button className="btn" type="submit">Lưu thay đổi</button>
        </form>
      </section>

      <section className="card card-pad"><div className="card-title"><h2>Tài khoản VietQR mừng cưới</h2></div>
        <form key={`${state.bankInfo?.bankId}-${state.bankInfo?.accountNumber}`} onSubmit={saveBank}>
          <div className="field">
            <label htmlFor="bankId">Ngân hàng</label>
            <select id="bankId" name="bankId" defaultValue={state.bankInfo?.bankId || "MB"}>
              {VIETNAM_BANKS.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="accountNumber">Số tài khoản / SĐT</label>
            <input id="accountNumber" name="accountNumber" defaultValue={state.bankInfo?.accountNumber} required />
          </div>
          <div className="field">
            <label htmlFor="accountName">Tên chủ tài khoản (in hoa không dấu)</label>
            <input id="accountName" name="accountName" defaultValue={state.bankInfo?.accountName} required />
          </div>
          <div style={{ display: "flex", gap: "10px", alignItems: "center", marginTop: "12px" }}>
            <button className="btn" type="submit">Lưu thông tin ngân hàng</button>
            <a href={qrUrl} target="_blank" rel="noreferrer" className="btn secondary small-btn">Xem ảnh QR</a>
          </div>
        </form>
      </section>

      <section className="card card-pad"><div className="card-title"><h2>Dữ liệu cục bộ</h2></div>
        <p className="muted small">Bản demo lưu thông tin trong trình duyệt này. Không dữ liệu nào được gửi lên máy chủ.</p>
        <button className="btn secondary" type="button" onClick={resetDemo}>Đặt lại dữ liệu demo</button>
        <div className="settings-spacer" />
        <button className="btn ghost" type="button" onClick={logout}>Đăng xuất khỏi demo</button>
      </section>
    </div>
    <p className="small muted settings-legal">Xem <Link href="/app/privacy">Chính sách riêng tư</Link> và <Link href="/app/terms">Điều khoản sử dụng</Link>.</p>
  </>;
}
