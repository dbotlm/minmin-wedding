"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  INVITATION_THEMES,
  InvitationThemeId,
  DEFAULT_INVITATION_CONFIG,
} from "@/lib/invitation-templates";
import { useDemo } from "@/components/app/demo-provider";
import { DigitalWeddingInvitation } from "@/components/invitation/digital-invitation";

export function TemplateDetailView({ themeId }: { themeId: InvitationThemeId }) {
  const router = useRouter();
  const { state, updateInvitation, showToast } = useDemo();
  const theme = INVITATION_THEMES[themeId] || INVITATION_THEMES["cd-minimalism-red"];

  const [device, setDevice] = useState<"mobile" | "desktop">("mobile");
  const [testCouple, setTestCouple] = useState(state.couple || "Minh & Linh");
  const [testDate, setTestDate] = useState(state.date || "2027-02-14");
  const [testVenue, setTestVenue] = useState(state.venue?.name || "Trung tâm Tiệc cưới Trống Đồng");

  const previewConfig = {
    ...(state.invitation || DEFAULT_INVITATION_CONFIG),
    theme: theme.id,
  };

  const fullPreviewUrl = `/invitation?${new URLSearchParams({
    theme: theme.id,
    couple: testCouple,
    date: testDate,
    venue: testVenue,
  }).toString()}`;

  function useThisTemplate() {
    updateInvitation({
      ...(state.invitation || DEFAULT_INVITATION_CONFIG),
      theme: theme.id,
    });
    showToast(`Đã chọn mẫu "${theme.name}"!`);
    router.push(`/app/invitation?theme=${theme.id}`);
  }

  const includedFeatures = [
    "Hiệu ứng chạm để mở phong bì & con dấu sáp",
    "Đồng hồ đếm ngược đến ngày trọng đại",
    "Lịch tháng tự động đánh dấu ngày cưới",
    "Bản đồ Google Maps chỉ đường đến sảnh tiệc",
    "Form Xác nhận tham dự (RSVP) đồng bộ khách mời",
    "Hộp mừng cưới VietQR Napas 247 chuẩn ngân hàng",
    "Sổ lưu bút lời chúc phúc & Album ảnh",
    "Cá nhân hóa tên riêng từng khách mời qua link",
    "Nhạc nền cưới du dương (bật/tắt tùy ý)",
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#fbf7f4", color: "#2c2420", fontFamily: "var(--font-sans, system-ui, sans-serif)" }}>
      {/* Top Header Bar (CineLove style) */}
      <header style={{ background: "#792338", color: "#fff", padding: "14px 24px", position: "sticky", top: 0, zIndex: 40, boxShadow: "0 4px 16px rgba(0,0,0,0.12)" }}>
        <div style={{ maxWidth: "1240px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <Link href="/templates" style={{ color: "#f5dfad", textDecoration: "none", fontSize: "13px", fontWeight: "600" }}>
              ← Kho mẫu thiệp
            </Link>
            <span style={{ opacity: 0.4 }}>|</span>
            <strong style={{ fontSize: "15px" }}>{theme.name}</strong>
            <span style={{ fontSize: "11px", background: "rgba(255,255,255,0.18)", padding: "2px 10px", borderRadius: "999px" }}>
              {theme.source}
            </span>
          </div>

          {/* Device Switcher */}
          <div style={{ display: "flex", alignItems: "center", gap: "6px", background: "rgba(0,0,0,0.22)", padding: "4px", borderRadius: "999px" }}>
            <button
              type="button"
              onClick={() => setDevice("mobile")}
              style={{
                border: "none",
                padding: "5px 14px",
                borderRadius: "999px",
                fontSize: "12px",
                fontWeight: "600",
                cursor: "pointer",
                background: device === "mobile" ? "#f5dfad" : "transparent",
                color: device === "mobile" ? "#4a1523" : "#fff",
              }}
            >
              📱 Điện thoại
            </button>
            <button
              type="button"
              onClick={() => setDevice("desktop")}
              style={{
                border: "none",
                padding: "5px 14px",
                borderRadius: "999px",
                fontSize: "12px",
                fontWeight: "600",
                cursor: "pointer",
                background: device === "desktop" ? "#f5dfad" : "transparent",
                color: device === "desktop" ? "#4a1523" : "#fff",
              }}
            >
              💻 Máy tính
            </button>
          </div>

          <div style={{ display: "flex", gap: "8px" }}>
            <Link
              href={fullPreviewUrl}
              target="_blank"
              style={{ background: "rgba(255,255,255,0.16)", color: "#fff", padding: "8px 14px", borderRadius: "999px", fontSize: "13px", fontWeight: "600", textDecoration: "none" }}
            >
              ↗ Mở toàn màn hình
            </Link>
            <button
              type="button"
              onClick={useThisTemplate}
              style={{ background: "#f5dfad", color: "#4a1523", border: "none", padding: "8px 18px", borderRadius: "999px", fontSize: "13px", fontWeight: "700", cursor: "pointer" }}
            >
              ✨ Dùng mẫu này
            </button>
          </div>
        </div>
      </header>

      {/* Main 2-Column Detail Layout */}
      <main style={{ maxWidth: "1240px", margin: "0 auto", padding: "28px 20px 60px 20px", display: "grid", gridTemplateColumns: "minmax(340px, 1.2fr) minmax(300px, 0.8fr)", gap: "28px", alignItems: "start" }}>
        
        {/* LEFT: LIVE INTERACTIVE PREVIEW */}
        <section style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div
            style={{
              width: device === "mobile" ? "400px" : "100%",
              maxWidth: "100%",
              height: "760px",
              overflowY: "auto",
              border: device === "mobile" ? "10px solid #1f2937" : "1px solid #e5d8d3",
              borderRadius: device === "mobile" ? "34px" : "16px",
              background: "#fff",
              boxShadow: "0 20px 50px rgba(0,0,0,0.12)",
              transition: "width 0.25s ease",
            }}
          >
            <DigitalWeddingInvitation
              isPreview
              previewConfig={previewConfig}
              previewCouple={testCouple}
              previewDate={testDate}
              previewVenue={{ ...state.venue, name: testVenue }}
            />
          </div>
        </section>

        {/* RIGHT: TEMPLATE DETAILS & QUICK CUSTOMIZE */}
        <aside style={{ display: "flex", flexDirection: "column", gap: "18px", position: "sticky", top: "82px" }}>
          <div style={{ background: "#fff", borderRadius: "16px", padding: "24px", border: "1px solid #eadcd7", boxShadow: "0 6px 20px rgba(0,0,0,0.04)" }}>
            <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "8px" }}>
              <span style={{ fontSize: "11px", fontWeight: "700", padding: "3px 10px", borderRadius: "999px", background: theme.colors.accent, color: theme.colors.accentText }}>
                {theme.badge}
              </span>
              <span style={{ fontSize: "12px", color: "#8b263e", fontWeight: "600" }}>
                {theme.category}
              </span>
            </div>

            <h1 style={{ fontFamily: "Georgia, serif", fontSize: "26px", fontWeight: "600", color: "#4a1523", margin: "0 0 8px 0" }}>
              {theme.name}
            </h1>
            <p style={{ fontSize: "14px", color: "#574b47", lineHeight: "1.6", margin: "0 0 18px 0" }}>
              {theme.subtitle}
            </p>

            {/* Quick Test Inputs */}
            <div style={{ background: "#fdf8f6", borderRadius: "12px", padding: "14px", border: "1px solid #efe0dc", marginBottom: "18px" }}>
              <strong style={{ fontSize: "13px", color: "#792338", display: "block", marginBottom: "10px" }}>
                🧪 Điền thử thông tin ngay trên bản xem trước:
              </strong>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <input
                  value={testCouple}
                  onChange={e => setTestCouple(e.target.value)}
                  placeholder="Tên hai bạn (VD: Minh & Linh)"
                  style={{ padding: "8px 10px", borderRadius: "8px", border: "1px solid #d1d5db", fontSize: "13px" }}
                />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1.3fr", gap: "8px" }}>
                  <input
                    type="date"
                    value={testDate}
                    onChange={e => setTestDate(e.target.value)}
                    style={{ padding: "8px 10px", borderRadius: "8px", border: "1px solid #d1d5db", fontSize: "13px" }}
                  />
                  <input
                    value={testVenue}
                    onChange={e => setTestVenue(e.target.value)}
                    placeholder="Địa điểm tiệc"
                    style={{ padding: "8px 10px", borderRadius: "8px", border: "1px solid #d1d5db", fontSize: "13px" }}
                  />
                </div>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <button
                type="button"
                onClick={useThisTemplate}
                style={{ width: "100%", padding: "13px", borderRadius: "12px", background: "#792338", color: "#fff", border: "none", fontSize: "15px", fontWeight: "700", cursor: "pointer" }}
              >
                ✨ Dùng mẫu này để thiết kế thiệp của tôi
              </button>
              <Link
                href={fullPreviewUrl}
                target="_blank"
                style={{ width: "100%", padding: "11px", borderRadius: "12px", background: "#f3f4f6", color: "#1f2937", textDecoration: "none", fontSize: "14px", fontWeight: "600", textAlign: "center", display: "block" }}
              >
                ✉️ Trải nghiệm mở phong bì toàn màn hình
              </Link>
            </div>
          </div>

          {/* Included Features List */}
          <div style={{ background: "#fff", borderRadius: "16px", padding: "20px 24px", border: "1px solid #eadcd7" }}>
            <h3 style={{ fontSize: "15px", color: "#4a1523", margin: "0 0 12px 0" }}>
              Tính năng tích hợp sẵn trong mẫu này
            </h3>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "8px", fontSize: "13px", color: "#4b5563" }}>
              {includedFeatures.map((feat, i) => (
                <li key={i} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span style={{ color: "#15803d", fontWeight: "700" }}>✓</span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </main>
    </div>
  );
}
