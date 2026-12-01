"use client";

import { useMemo, useState } from "react";
import { useDemo } from "@/components/app/demo-provider";
import { PageHeading, StatCard, StatusBadge } from "@/components/app/ui";
import { downloadCsv } from "@/lib/format";
import { ImportGuestsModal } from "@/components/app/modals/import-guests-modal";

const statusFilters = ["Tất cả", "Sẽ đến", "Chờ phản hồi", "Chưa mời"] as const;
type StatusFilter = (typeof statusFilters)[number];

const sideFilters = ["Tất cả bên", "Nhà trai", "Nhà gái"] as const;
type SideFilter = (typeof sideFilters)[number];

export function GuestsScreen() {
  const { state, openModal, deleteGuest, openUpgradeModal } = useDemo();
  const isPro = state.plan === "pro";
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("Tất cả");
  const [sideFilter, setSideFilter] = useState<SideFilter>("Tất cả bên");
  const [search, setSearch] = useState("");
  const [showImportModal, setShowImportModal] = useState(false);

  // Dynamic calculations
  const totalGuests = state.guests.length;
  const attendingGuests = state.guests.filter(g => g.status === "Sẽ đến").length;
  const pendingGuests = state.guests.filter(g => g.status === "Chờ phản hồi").length;
  const estimatedTables = Math.max(1, Math.ceil(attendingGuests / 10));

  const groomSideCount = state.guests.filter(g => g.side === "Nhà trai" || g.side === "Chú rể").length;
  const brideSideCount = state.guests.filter(g => g.side === "Nhà gái" || g.side === "Cô dâu").length;

  const rows = useMemo(() => {
    return state.guests.filter(guest => {
      const matchesStatus = statusFilter === "Tất cả" || guest.status === statusFilter;
      const matchesSide =
        sideFilter === "Tất cả bên" ||
        (sideFilter === "Nhà trai" && (guest.side === "Nhà trai" || guest.side === "Chú rể")) ||
        (sideFilter === "Nhà gái" && (guest.side === "Nhà gái" || guest.side === "Cô dâu"));

      const query = search.trim().toLocaleLowerCase("vi");
      const combined = `${guest.name} ${guest.side} ${guest.group} ${guest.phone || ""} ${guest.note || ""}`.toLocaleLowerCase("vi");
      const matchesQuery = !query || combined.includes(query);

      return matchesStatus && matchesSide && matchesQuery;
    });
  }, [statusFilter, sideFilter, search, state.guests]);

  function exportGuests() {
    downloadCsv("danh-sach-khach-moi-minmin.csv", [
      ["Tên khách", "Khách của", "Nhóm", "Trạng thái", "Số mâm", "Số điện thoại", "Ghi chú"],
      ...state.guests.map(g => [
        g.name,
        g.side,
        g.group,
        g.status,
        g.tables || 0,
        g.phone || "",
        g.note || "",
      ]),
    ]);
  }

  return (
    <>
      <PageHeading
        eyebrow="DANH SÁCH KHÁCH & MÂM CỖ"
        title="Khách mời"
        description="Chia nhóm theo Nhà trai - Nhà gái, theo dõi phản hồi và ước tính số mâm cỗ chính xác."
        action={
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <button
              className="btn secondary"
              type="button"
              onClick={() => (isPro ? setShowImportModal(true) : openUpgradeModal("Nhập danh sách khách từ Excel/CSV"))}
            >
              {isPro ? "📥 Nhập từ Excel/CSV" : "🔒 Nhập Excel (29k)"}
            </button>
            <button className="btn" type="button" onClick={() => openModal("guest")}>
              + Thêm khách
            </button>
          </div>
        }
      />

      <section className="stats-grid">
        <StatCard label="Tổng khách mời" value={totalGuests} detail="người trong danh sách" />
        <StatCard label="Xác nhận đến" value={attendingGuests} detail={`khoảng ~${estimatedTables} mâm (10 người/mâm)`} />
        <StatCard label="Chờ phản hồi" value={pendingGuests} detail="cần nhắc nhở / gọi điện" />
        <StatCard
          label="Tỷ lệ hai họ"
          value={`${groomSideCount} : ${brideSideCount}`}
          detail="Nhà trai vs Nhà gái"
        />
      </section>

      <section className="card card-pad">
        <div className="toolbar" style={{ flexWrap: "wrap", gap: "10px" }}>
          <div className="toolbar-left" style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
            {/* Status filters */}
            {statusFilters.map(item => (
              <button
                key={item}
                className={`chip ${statusFilter === item ? "active" : ""}`}
                type="button"
                onClick={() => setStatusFilter(item)}
              >
                {item}
              </button>
            ))}

            <span style={{ color: "#d1d5db", margin: "0 4px", alignSelf: "center" }}>|</span>

            {/* Side filters */}
            {sideFilters.map(item => (
              <button
                key={item}
                className={`chip ${sideFilter === item ? "active" : ""}`}
                style={{
                  background: sideFilter === item ? "#792338" : undefined,
                  borderColor: sideFilter === item ? "#792338" : undefined,
                }}
                type="button"
                onClick={() => setSideFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="toolbar-right" style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <input
              className="search"
              type="search"
              placeholder="Tìm tên, SĐT, nhóm..."
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
            <button
              className="btn secondary small-btn"
              type="button"
              onClick={() => (isPro ? exportGuests() : openUpgradeModal("Xuất danh sách khách ra Excel/CSV"))}
              title="Xuất dữ liệu ra file Excel (.csv)"
            >
              {isPro ? "📊 Xuất CSV" : "🔒 Xuất CSV (29k)"}
            </button>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Tên khách</th>
                <th>Khách của</th>
                <th>Nhóm</th>
                <th>Số điện thoại</th>
                <th>Phản hồi</th>
                <th>Mâm</th>
                <th>Ghi chú</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(guest => (
                <tr key={guest.id}>
                  <td>
                    <strong>{guest.name}</strong>
                  </td>
                  <td>
                    <span
                      style={{
                        padding: "2px 8px",
                        borderRadius: "12px",
                        fontSize: "12px",
                        fontWeight: "500",
                        background: (guest.side === "Nhà trai" || guest.side === "Chú rể") ? "#e0f2fe" : "#fce7f3",
                        color: (guest.side === "Nhà trai" || guest.side === "Chú rể") ? "#0369a1" : "#be185d",
                      }}
                    >
                      {guest.side}
                    </span>
                  </td>
                  <td>{guest.group}</td>
                  <td>{guest.phone || "—"}</td>
                  <td>
                    <StatusBadge status={guest.status} />
                  </td>
                  <td>{guest.tables || "—"}</td>
                  <td style={{ fontSize: "12px", color: "#6b7280" }}>{guest.note || "—"}</td>
                  <td>
                    <button
                      type="button"
                      onClick={() => deleteGuest(guest.id)}
                      style={{
                        background: "transparent",
                        border: "none",
                        color: "#9ca3af",
                        cursor: "pointer",
                        padding: "4px 8px",
                        borderRadius: "4px",
                      }}
                      title="Xoá khách này"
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
          {rows.length === 0 && (
            <div className="empty-state">
              Không tìm thấy khách mời nào phù hợp với bộ lọc hiện tại.
            </div>
          )}
        </div>
      </section>

      {showImportModal && <ImportGuestsModal onClose={() => setShowImportModal(false)} />}
    </>
  );
}
