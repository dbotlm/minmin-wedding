"use client";

import Link from "next/link";
import { useDemo } from "@/components/app/demo-provider";
import { PageHeading } from "@/components/app/ui";

export function FamilyScreen() {
  const { state, createInvite, showToast } = useDemo();
  const inviteCode = state.inviteCode || "K7Q2MX";

  async function copyInvite() {
    try {
      await navigator.clipboard.writeText(inviteCode);
      showToast(`Đã sao chép mã mời ${inviteCode}`);
    } catch {
      showToast(`Mã mời của bạn là ${inviteCode}`);
    }
  }

  return <>
    <PageHeading eyebrow="CẢ NHÀ CÙNG MỘT KẾ HOẠCH" title="Thành viên" description="Mời người thân cùng xem và đánh dấu việc cần làm."
      action={<button className="btn" type="button" onClick={createInvite}>Tạo mã mời</button>} />
    <section className="card card-pad invite-card">
      <div><span className="eyebrow">MÃ MỜI CHO MẸ CÔ DÂU</span>
        <div className="invite-code">{inviteCode} <button className="icon-btn" type="button" aria-label="Sao chép mã mời" onClick={copyInvite}>⧉</button></div>
        <p className="muted small">Dùng được 1 lần · hết hạn sau 7 ngày</p>
        <p>Gửi mã qua Zalo hay Messenger. Người nhận nhập mã là cùng xem, cùng sửa một kế hoạch.</p>
        <button className="btn secondary" type="button" onClick={copyInvite}>Sao chép mã</button>
      </div>
      <div className="invite-people">{[["N", "Nam", "Chú rể · người tạo"], ["A", "An", "Cô dâu"], ["H", "Hương", "Mẹ chú rể"]].map(([initial, name, role]) => <div className="person" key={name}><span className="avatar">{initial}</span><div className="person-details"><strong>{name}</strong><small>{role}</small></div><span className="badge ok">đang xem</span></div>)}</div>
    </section>
    <section className="card card-pad family-access"><div className="card-title"><h2>Quyền truy cập</h2></div>
      <p className="muted small">Thành viên được mời có thể xem và chỉnh sửa công việc, chi phí, khách mời và sổ tiền mừng trong kế hoạch chung.</p>
      <Link className="btn ghost small-btn" href="/app/settings">Quản lý kế hoạch</Link>
    </section>
  </>;
}
