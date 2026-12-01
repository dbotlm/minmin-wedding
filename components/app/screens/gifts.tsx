"use client";

import { useMemo, useState } from "react";
import { useDemo } from "@/components/app/demo-provider";
import { CardTitle, PageHeading, StatCard } from "@/components/app/ui";
import { downloadCsv, million, money } from "@/lib/format";
import { VietQrModal } from "@/components/app/modals/vietqr-modal";

const eventFilters = ["Tất cả", "Tiệc nhà trai", "Tiệc nhà gái"] as const;
type EventFilter = (typeof eventFilters)[number];

export function GiftsScreen() {
  const { state, openModal, deleteGift, openUpgradeModal } = useDemo();
  const isPro = state.plan === "pro";
  const [showQrModal, setShowQrModal] = useState(false);
  const [filter, setFilter] = useState<EventFilter>("Tất cả");

  const filteredGifts = useMemo(() => {
    if (filter === "Tất cả") return state.gifts;
    return state.gifts.filter(g => g.event.toLowerCase().includes(filter.toLowerCase()));
  }, [filter, state.gifts]);

  const totalCash = state.gifts.reduce((sum, gift) => sum + Number(gift.amount || 0), 0);
  const goldCount = state.gifts.filter(g => g.kind === "Vàng").length;
  const presentCount = state.gifts.filter(g => g.kind === "Quà").length;

  function exportGifts() {
    downloadCsv("so-tien-mung-minmin.csv", [
      ["Người tặng", "Hình thức", "Số tiền (VNĐ)", "Tiệc", "Ghi chú"],
      ...state.gifts.map(gift => [gift.guest, gift.kind, gift.amount || 0, gift.event, gift.note || ""]),
    ]);
  }

  return (
    <>
      <PageHeading
        eyebrow="SỔ MỪNG CƯỚI & VIETQR"
        title="Sổ tiền mừng"
        description="Ghi nhận phong bì, chuyển khoản VietQR, vàng và quà cưới để đối chiếu chính xác với khách mời."
        action={
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <button
              className="btn secondary"
              type="button"
              onClick={() => (isPro ? setShowQrModal(true) : openUpgradeModal("Tạo mã VietQR Mừng Cưới thông minh"))}
              style={{ background: "#fdf2f4", borderColor: "#f43f5e", color: "#881337" }}
            >
              {isPro ? "📱 Mã VietQR Mừng Cưới" : "🔒 Mã VietQR (29k)"}
            </button>
            <button className="btn" type="button" onClick={() => openModal("gift")}>
              + Ghi tiền mừng
            </button>
          </div>
        }
      />

      <section className="stats-grid">
        <StatCard label="Đã ghi nhận" value={state.gifts.length} detail="món quà & phong bì" />
        <StatCard label="Tổng tiền mừng" value={million(totalCash)} detail={`chưa gồm ${goldCount} vàng, ${presentCount} quà`} />
        <StatCard label="Tài khoản VietQR" value={state.bankInfo?.bankId || "MB"} detail={state.bankInfo?.accountNumber || "Chưa cấu hình"} />
        <StatCard label="Khách đã mừng" value={`${state.gifts.length}/${state.guests.length}`} detail="người trong danh sách" />
      </section>

      <section className="card card-pad">
        <CardTitle
          action={
            <div style={{ display: "flex", gap: "8px" }}>
              <button className="btn secondary small-btn" type="button" onClick={exportGifts}>
                📊 Tải CSV
              </button>
            </div>
          }
        >
          Danh sách tiền mừng đã ghi
        </CardTitle>

        <div className="toolbar" style={{ margin: "12px 0" }}>
          <div className="toolbar-left">
            {eventFilters.map(item => (
              <button
                key={item}
                className={`chip ${filter === item ? "active" : ""}`}
                type="button"
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Người tặng</th>
                <th>Hình thức</th>
                <th>Tiệc</th>
                <th>Giá trị</th>
                <th>Ghi chú</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filteredGifts.map(gift => (
                <tr key={gift.id}>
                  <td>
                    <strong>{gift.guest}</strong>
                  </td>
                  <td>
                    <span
                      style={{
                        padding: "2px 8px",
                        borderRadius: "12px",
                        fontSize: "12px",
                        fontWeight: "500",
                        background:
                          gift.kind === "Vàng"
                            ? "#fef3c7"
                            : gift.kind.includes("VietQR")
                            ? "#ecfdf5"
                            : "#f3f4f6",
                        color:
                          gift.kind === "Vàng"
                            ? "#92400e"
                            : gift.kind.includes("VietQR")
                            ? "#065f46"
                            : "#374151",
                      }}
                    >
                      {gift.kind}
                    </span>
                  </td>
                  <td>{gift.event}</td>
                  <td style={{ fontWeight: "600", color: "#8b263e" }}>
                    {gift.amount ? money(gift.amount) : "—"}
                  </td>
                  <td style={{ fontSize: "13px", color: "#6b7280" }}>{gift.note || "—"}</td>
                  <td>
                    <button
                      type="button"
                      onClick={() => deleteGift(gift.id)}
                      style={{
                        background: "transparent",
                        border: "none",
                        color: "#9ca3af",
                        cursor: "pointer",
                        padding: "4px 8px",
                      }}
                      title="Xoá mục này"
                      onMouseEnter={e => (e.currentTarget.style.color = "#dc2626")}
                      onMouseLeave={e => (e.currentTarget.style.color = "#9ca3af")}
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredGifts.length === 0 && (
            <div className="empty-state">Chưa có khoản mừng nào trong mục này.</div>
          )}
        </div>
      </section>

      {showQrModal && <VietQrModal onClose={() => setShowQrModal(false)} />}
    </>
  );
}
