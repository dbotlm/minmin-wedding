"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDemo } from "@/components/app/demo-provider";
import { shortDate } from "@/lib/format";

const navItems = [
  ["dashboard", "◈", "Tổng quan"],
  ["tasks", "✓", "Công việc"],
  ["expenses", "₫", "Chi phí"],
  ["guests", "♧", "Khách mời"],
  ["gifts", "♡", "Sổ tiền mừng"],
  ["invitation", "✉", "Thiệp cưới Online"],
  ["family", "⌂", "Cả nhà cùng xem"],
  ["settings", "⚙", "Cài đặt"],
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const route = pathname.split("/").at(-1) || "dashboard";
  const active = navItems.find(([key]) => key === route) || navItems[0];
  const { state, ready, logoutDemo, openUpgradeModal } = useDemo();

  useEffect(() => {
    if (ready && !state.authUser) {
      const search = typeof window !== "undefined" ? window.location.search : "";
      const next = encodeURIComponent(`${pathname}${search}`);
      router.replace(`/app?next=${next}`);
    }
  }, [ready, state.authUser, pathname, router]);

  if (!ready || !state.authUser) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#fbf6f4", color: "#792338", fontSize: "15px" }}>
        Đang kiểm tra đăng nhập...
      </div>
    );
  }

  const isPro = state.plan === "pro";

  return (
    <div className="workspace">
      <aside className="sidebar">
        <Link className="brand" href="/"><span className="brand-mark">囍</span><span className="brand-word">Min Min</span></Link>
        <p className="nav-label">Kế hoạch cưới</p>
        <nav className="side-nav" aria-label="Điều hướng kế hoạch">
          {navItems.map(([key, icon, label]) => (
            <Link className={route === key ? "active" : ""} href={`/app/${key}`} key={key}>
              <span className="nav-icon" aria-hidden="true">{icon}</span>{label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-spacer" />
        <div style={{ padding: "10px 12px", borderRadius: "10px", background: isPro ? "rgba(245, 223, 173, 0.2)" : "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", marginBottom: "10px" }}>
          <div style={{ fontSize: "11px", fontWeight: "700", color: isPro ? "#f5dfad" : "#e5e7eb" }}>
            {isPro ? "👑 GÓI TRỌN VẸN (PRO)" : "GÓI MIỄN PHÍ (0Đ)"}
          </div>
          {!isPro && (
            <button
              type="button"
              onClick={() => openUpgradeModal("Mở khóa toàn bộ tính năng & 24 mẫu thiệp")}
              style={{ marginTop: "6px", width: "100%", padding: "5px 8px", borderRadius: "6px", border: "none", background: "#f5dfad", color: "#4a1523", fontSize: "11px", fontWeight: "700", cursor: "pointer" }}
            >
              ✨ Mở khóa chỉ 29.000đ
            </button>
          )}
        </div>
        <div className="plan-mini"><strong>{state.couple}</strong><span>{state.region} · {shortDate(state.date)}</span></div>
        <div className="side-user" style={{ justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span className="avatar">{state.authUser.name.charAt(0).toUpperCase()}</span>
            <div><strong>{state.authUser.name}</strong><small>{isPro ? "Thành viên Pro" : "Thành viên Free"}</small></div>
          </div>
          <button
            type="button"
            onClick={() => {
              logoutDemo();
              router.push("/app");
            }}
            title="Đăng xuất"
            style={{ background: "transparent", border: "none", color: "rgba(255,255,255,0.7)", cursor: "pointer", fontSize: "12px" }}
          >
            Thoát
          </button>
        </div>
      </aside>
      <div className="main-column">
        <header className="topbar">
          <div className="crumb">Min Min <span aria-hidden="true">/</span> <strong>{active[2]}</strong></div>
          <div className="top-actions">
            <Link className="btn secondary" href="/invitation" target="_blank" title="Xem thiệp cưới digital online và link xác nhận tham dự (RSVP)">
              💌 Thiệp cưới Digital & RSVP
            </Link>
            <Link className="btn secondary" href="/app/family">
              + Mời người thân
            </Link>
            <span className="avatar">N</span>
          </div>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}
