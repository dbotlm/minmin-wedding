"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  INVITATION_CATEGORIES,
  INVITATION_SOURCES,
  INVITATION_THEMES,
  InvitationCategory,
  InvitationSourceSite,
  InvitationThemeId,
} from "@/lib/invitation-templates";
import { shortDate } from "@/lib/format";
import { getThemeCoverPhoto } from "@/components/invitation/theme-artwork";

export function PublicTemplatesGallery({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [sourceSite, setSourceSite] = useState<"Tất cả" | InvitationSourceSite>("Tất cả");
  const [category, setCategory] = useState<"Tất cả" | InvitationCategory>("Tất cả");
  const [testCouple, setTestCouple] = useState("Minh & Linh");
  const [testDate, setTestDate] = useState("2027-02-14");
  const [testVenue, setTestVenue] = useState("Trung tâm Tiệc cưới Trống Đồng");
  const [testGuest, setTestGuest] = useState("Anh Tuấn & Gia đình");
  const [previewThemeId, setPreviewThemeId] = useState<InvitationThemeId | null>(null);
  const [previewDevice, setPreviewDevice] = useState<"mobile" | "desktop">("mobile");

  const themes = useMemo(() => {
    const all = Object.values(INVITATION_THEMES);
    return all.filter(t => {
      const okSource = sourceSite === "Tất cả" || t.source === sourceSite;
      const okCat = category === "Tất cả" || t.category === category;
      return okSource && okCat;
    });
  }, [sourceSite, category]);

  function buildTestUrl(themeId: InvitationThemeId, autoOpen = true) {
    const params = new URLSearchParams({
      theme: themeId,
      couple: testCouple.trim() || "Minh & Linh",
      date: testDate || "2027-02-14",
      venue: testVenue.trim() || "Trung tâm Tiệc cưới",
    });
    if (testGuest.trim()) params.set("guest", testGuest.trim());
    if (autoOpen) params.set("open", "1");
    return `/invitation?${params.toString()}`;
  }

  // Extract initials for Luxury Monogram preview
  const initials = useMemo(() => {
    const parts = (testCouple || "M & L").split("&").map(s => s.trim());
    const a = parts[0]?.charAt(0)?.toUpperCase() || "M";
    const b = parts[1]?.charAt(0)?.toUpperCase() || "L";
    return `${a} & ${b}`;
  }, [testCouple]);

  return (
    <div style={{ width: "100%" }}>
      {/* THANH TEST NHANH CHO CÔ DÂU & CHÚ RỂ */}
      <div
        style={{
          background: "#ffffff",
          border: "1px solid #e7d9d4",
          borderRadius: "16px",
          padding: "20px",
          marginBottom: "24px",
          boxShadow: "0 8px 24px rgba(121, 35, 56, 0.06)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", marginBottom: "14px" }}>
          <div>
            <strong style={{ fontSize: "15px", color: "#792338", display: "block" }}>
              ✨ Điền thử thông tin của hai bạn để test ngay 12+ mẫu thiệp
            </strong>
            <span style={{ fontSize: "13px", color: "#6b7280" }}>
              Không cần đăng nhập — gõ tên là toàn bộ mẫu bên dưới đổi theo tên của bạn tức thì
            </span>
          </div>
          {compact && (
            <Link
              href="/templates"
              style={{
                fontSize: "13px",
                fontWeight: "600",
                color: "#792338",
                textDecoration: "underline",
              }}
            >
              Mở trang Thư viện toàn màn hình →
            </Link>
          )}
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
            gap: "12px",
          }}
        >
          <div>
            <label htmlFor="pub-couple" style={{ display: "block", fontSize: "12px", fontWeight: "600", color: "#4b5563", marginBottom: "4px" }}>
              Tên Chú rể & Cô dâu
            </label>
            <input
              id="pub-couple"
              value={testCouple}
              onChange={e => setTestCouple(e.target.value)}
              placeholder="Ví dụ: Minh & Linh"
              style={{ width: "100%", padding: "9px 12px", borderRadius: "8px", border: "1px solid #d1d5db", fontSize: "14px" }}
            />
          </div>
          <div>
            <label htmlFor="pub-date" style={{ display: "block", fontSize: "12px", fontWeight: "600", color: "#4b5563", marginBottom: "4px" }}>
              Ngày cưới dự kiến
            </label>
            <input
              id="pub-date"
              type="date"
              value={testDate}
              onChange={e => setTestDate(e.target.value)}
              style={{ width: "100%", padding: "9px 12px", borderRadius: "8px", border: "1px solid #d1d5db", fontSize: "14px" }}
            />
          </div>
          <div>
            <label htmlFor="pub-venue" style={{ display: "block", fontSize: "12px", fontWeight: "600", color: "#4b5563", marginBottom: "4px" }}>
              Địa điểm tổ chức
            </label>
            <input
              id="pub-venue"
              value={testVenue}
              onChange={e => setTestVenue(e.target.value)}
              placeholder="Tên nhà hàng / sảnh tiệc"
              style={{ width: "100%", padding: "9px 12px", borderRadius: "8px", border: "1px solid #d1d5db", fontSize: "14px" }}
            />
          </div>
          <div>
            <label htmlFor="pub-guest" style={{ display: "block", fontSize: "12px", fontWeight: "600", color: "#4b5563", marginBottom: "4px" }}>
              Tên khách mời (cá nhân hóa)
            </label>
            <input
              id="pub-guest"
              value={testGuest}
              onChange={e => setTestGuest(e.target.value)}
              placeholder="VD: Anh Tuấn & Gia đình"
              style={{ width: "100%", padding: "9px 12px", borderRadius: "8px", border: "1px solid #d1d5db", fontSize: "14px" }}
            />
          </div>
        </div>
      </div>

      {/* BỘ LỌC NGUỒN TRANG WEB (CHUNG ĐÔI / CINELOVE / ZENLOVE) */}
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "12px", justifyContent: "center" }}>
        {INVITATION_SOURCES.map(src => {
          const active = sourceSite === src;
          const count = src === "Tất cả" ? Object.keys(INVITATION_THEMES).length : Object.values(INVITATION_THEMES).filter(t => t.source === src).length;
          return (
            <button
              key={src}
              type="button"
              onClick={() => setSourceSite(src)}
              style={{
                padding: "8px 18px",
                borderRadius: "999px",
                border: active ? "2px solid #4a1523" : "1px solid #d6c5c0",
                background: active ? "#4a1523" : "#fffaf9",
                color: active ? "#f5dfad" : "#4a1523",
                fontSize: "13px",
                fontWeight: "700",
                cursor: "pointer",
              }}
            >
              {src === "Tất cả" ? `🌐 Tất cả nguồn (${count})` : `✨ Mẫu từ ${src} (${count})`}
            </button>
          );
        })}
      </div>

      {/* BỘ LỌC PHONG CÁCH */}
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "22px", justifyContent: "center" }}>
        {INVITATION_CATEGORIES.map(cat => {
          const active = category === cat;
          const count = cat === "Tất cả" ? Object.keys(INVITATION_THEMES).length : Object.values(INVITATION_THEMES).filter(t => t.category === cat).length;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              style={{
                padding: "8px 16px",
                borderRadius: "999px",
                border: active ? "1px solid #792338" : "1px solid #e2d5d0",
                background: active ? "#792338" : "#ffffff",
                color: active ? "#ffffff" : "#4b5563",
                fontSize: "13px",
                fontWeight: "600",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
            >
              {cat} ({count})
            </button>
          );
        })}
      </div>

      {/* LƯỚI 12 MẪU THIỆP */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(270px, 1fr))",
          gap: "18px",
        }}
      >
        {themes.map(theme => {
          const c = theme.colors;
          return (
            <article
              key={theme.id}
              role="button"
              tabIndex={0}
              onClick={() => setPreviewThemeId(theme.id as InvitationThemeId)}
              onKeyDown={e => (e.key === "Enter" || e.key === " ") && setPreviewThemeId(theme.id as InvitationThemeId)}
              style={{
                background: "#ffffff",
                borderRadius: "16px",
                border: "1px solid #eadcd7",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                boxShadow: "0 6px 20px rgba(0,0,0,0.04)",
                cursor: "pointer",
                transition: "transform 0.18s ease, box-shadow 0.18s ease",
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.boxShadow = "0 14px 30px rgba(121, 35, 56, 0.12)";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 6px 20px rgba(0,0,0,0.04)";
              }}
            >
              {/* Modern Full-Bleed Poster Card Preview */}
              <div
                style={{
                  position: "relative",
                  height: "310px",
                  overflow: "hidden",
                  background: c.pageBg,
                  padding: theme.layout === "arch-calendar" ? "14px 14px 0 14px" : "0",
                }}
              >
                <div
                  style={{
                    position: "relative",
                    width: "100%",
                    height: "100%",
                    overflow: "hidden",
                    borderRadius: theme.layout === "arch-calendar" ? "140px 140px 0 0" : "0",
                    border: theme.layout === "luxury-monogram" ? `1px solid ${c.accent}` : "none",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getThemeCoverPhoto(theme.id)}
                    alt={theme.name}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      objectPosition: "center 25%",
                      display: "block",
                      filter: theme.layout === "newspaper" ? "grayscale(45%) contrast(1.08)" : "none",
                    }}
                  />

                  {/* Subtle cinematic/editorial gradient overlay */}
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background:
                        theme.layout === "newspaper"
                          ? "linear-gradient(180deg, rgba(25,22,18,0.22) 0%, rgba(25,22,18,0.78) 100%)"
                          : `linear-gradient(180deg, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.25) 48%, ${c.primaryDark}e6 100%)`,
                    }}
                  />

                  {/* Top Badge */}
                  <span
                    style={{
                      position: "absolute",
                      top: "12px",
                      left: "12px",
                      fontSize: "10px",
                      fontWeight: "700",
                      padding: "3px 9px",
                      borderRadius: "999px",
                      background: "rgba(255,255,255,0.92)",
                      color: c.primaryDark,
                      backdropFilter: "blur(4px)",
                    }}
                  >
                    {theme.badge}
                  </span>

                  {/* Layout-specific Editorial Overlay */}
                  {theme.layout === "glassmorphism" ? (
                    <div
                      style={{
                        position: "absolute",
                        left: "16px",
                        right: "16px",
                        bottom: "16px",
                        background: "rgba(255, 255, 255, 0.24)",
                        backdropFilter: "blur(12px)",
                        WebkitBackdropFilter: "blur(12px)",
                        border: "1px solid rgba(255, 255, 255, 0.55)",
                        borderRadius: "16px",
                        padding: "14px 12px",
                        textAlign: "center",
                        color: "#ffffff",
                        boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
                      }}
                    >
                      <div style={{ fontSize: "9px", letterSpacing: "2px", textTransform: "uppercase", color: c.accent, fontWeight: "700", marginBottom: "2px" }}>
                        GLASSMORPHISM · 3D
                      </div>
                      <div style={{ fontFamily: "Georgia, serif", fontSize: "21px", fontWeight: "500" }}>
                        {testCouple.trim() || "Minh & Linh"}
                      </div>
                      <div style={{ fontSize: "11px", opacity: 0.95, marginTop: "3px" }}>
                        {shortDate(testDate)} · {testVenue.trim() || "Hà Nội"}
                      </div>
                    </div>
                  ) : (
                    <div
                      style={{
                        position: "absolute",
                        inset: "16px",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "flex-end",
                        alignItems: "center",
                        textAlign: "center",
                        color: "#ffffff",
                        border:
                          theme.layout === "traditional"
                            ? `1px solid ${c.accent}88`
                            : theme.layout === "luxury-monogram"
                            ? `1px solid ${c.accent}`
                            : "none",
                        padding: "14px 10px",
                      }}
                    >
                      {theme.layout === "newspaper" && (
                        <div style={{ fontSize: "9px", letterSpacing: "2px", borderBottom: "1px solid rgba(255,255,255,0.6)", paddingBottom: "4px", marginBottom: "8px", width: "80%" }}>
                          THE WEDDING GAZETTE
                        </div>
                      )}
                      {theme.layout === "cinematic" && (
                        <div style={{ fontSize: "9px", letterSpacing: "2.5px", color: c.accent, marginBottom: "4px" }}>
                          OUR LOVE BEGINS · FILM
                        </div>
                      )}
                      {theme.layout === "luxury-monogram" && (
                        <div style={{ width: "36px", height: "36px", borderRadius: "50%", border: `1px solid ${c.accent}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: "700", color: c.accent, marginBottom: "6px", fontFamily: "Georgia, serif" }}>
                          {initials}
                        </div>
                      )}
                      {theme.handwriting && (
                        <div style={{ fontFamily: "Georgia, serif", fontStyle: "italic", fontSize: "13px", color: c.accent, marginBottom: "2px" }}>
                          {theme.handwriting}
                        </div>
                      )}
                      <div style={{ fontFamily: "Georgia, serif", fontSize: "23px", fontWeight: "400", letterSpacing: "0.5px", textShadow: "0 2px 10px rgba(0,0,0,0.45)" }}>
                        {testCouple.trim() || "Minh & Linh"}
                      </div>
                      <div style={{ fontSize: "11px", opacity: 0.9, marginTop: "4px", letterSpacing: "1px" }}>
                        {shortDate(testDate)} · {testVenue.trim() || "Hà Nội"}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Card Info (Clean, Clickable Card — CineLove style) */}
              <div style={{ padding: "14px 16px 16px 16px", display: "flex", flexDirection: "column", flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                  <h3 style={{ margin: 0, fontSize: "15.5px", color: "#1f2937" }}>{theme.name}</h3>
                  <span style={{ fontSize: "10.5px", fontWeight: "700", padding: "2px 8px", borderRadius: "999px", background: theme.tier === "pro" ? "#fef3c7" : "#dcfce7", color: theme.tier === "pro" ? "#92400e" : "#166534", whiteSpace: "nowrap" }}>
                    {theme.tier === "pro" ? "👑 29k" : "Miễn phí"}
                  </span>
                </div>
                <div style={{ fontSize: "11px", color: "#8b263e", fontWeight: "600", marginBottom: "4px" }}>
                  {theme.category} · {theme.source}
                </div>
                <p style={{ fontSize: "12px", color: "#6b7280", margin: 0, lineHeight: "1.45" }}>
                  {theme.subtitle}
                </p>
              </div>
            </article>
          );
        })}
      </div>

      {/* CINELOVE-STYLE PREVIEW BOTTOM SHEET */}
      {previewThemeId && (
        <div
          role="dialog"
          aria-modal="true"
          onMouseDown={e => e.target === e.currentTarget && setPreviewThemeId(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "rgba(17, 24, 39, 0.72)",
            display: "flex",
            justifyContent: "center",
            alignItems: "flex-end",
            backdropFilter: "blur(4px)",
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: "1120px",
              height: "92vh",
              background: "#18181b",
              borderRadius: "20px 20px 0 0",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              boxShadow: "0 -12px 48px rgba(0,0,0,0.45)",
            }}
          >
            {/* Sheet Topbar */}
            <div style={{ background: "#18181b", color: "#fff", padding: "14px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", borderBottom: "1px solid #27272a" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <button
                  type="button"
                  onClick={() => setPreviewThemeId(null)}
                  style={{ background: "rgba(255,255,255,0.12)", border: "none", color: "#fff", padding: "6px 12px", borderRadius: "8px", fontSize: "13px", cursor: "pointer", fontWeight: "600" }}
                >
                  ✕ Đóng
                </button>
                <strong style={{ fontSize: "15px" }}>{INVITATION_THEMES[previewThemeId].name}</strong>
                <span style={{ fontSize: "11px", color: "#f5dfad", background: "rgba(245, 223, 173, 0.15)", padding: "2px 8px", borderRadius: "999px" }}>
                  {INVITATION_THEMES[previewThemeId].tier === "pro" ? "👑 29k" : "Miễn phí"}
                </span>
              </div>

              {/* Mobile / Desktop Toggle */}
              <div style={{ display: "flex", gap: "4px", background: "#27272a", padding: "4px", borderRadius: "999px" }}>
                <button
                  type="button"
                  onClick={() => setPreviewDevice("mobile")}
                  style={{
                    border: "none",
                    padding: "5px 14px",
                    borderRadius: "999px",
                    fontSize: "12px",
                    fontWeight: "600",
                    cursor: "pointer",
                    background: previewDevice === "mobile" ? "#f5dfad" : "transparent",
                    color: previewDevice === "mobile" ? "#18181b" : "#d4d4d8",
                  }}
                >
                  📱 Điện thoại
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice("desktop")}
                  style={{
                    border: "none",
                    padding: "5px 14px",
                    borderRadius: "999px",
                    fontSize: "12px",
                    fontWeight: "600",
                    cursor: "pointer",
                    background: previewDevice === "desktop" ? "#f5dfad" : "transparent",
                    color: previewDevice === "desktop" ? "#18181b" : "#d4d4d8",
                  }}
                >
                  💻 Máy tính
                </button>
              </div>

              <div style={{ display: "flex", gap: "8px" }}>
                <Link
                  href={`/templates/${previewThemeId}`}
                  style={{ background: "rgba(255,255,255,0.14)", color: "#fff", padding: "8px 14px", borderRadius: "8px", fontSize: "13px", textDecoration: "none", fontWeight: "600" }}
                >
                  📋 Xem chi tiết
                </Link>
                <Link
                  href={`/app/invitation?theme=${previewThemeId}`}
                  style={{ background: "#f5dfad", color: "#4a1523", padding: "8px 16px", borderRadius: "8px", fontSize: "13px", textDecoration: "none", fontWeight: "700" }}
                >
                  ✨ Dùng mẫu này
                </Link>
              </div>
            </div>

            {/* Preview Stage inside Sheet */}
            <div style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center", padding: "16px", overflow: "hidden", background: "#09090b" }}>
              <iframe
                key={`${previewThemeId}-${previewDevice}`}
                src={buildTestUrl(previewThemeId, false)}
                title="Xem trước thiệp cưới"
                style={{
                  width: previewDevice === "mobile" ? "400px" : "100%",
                  maxWidth: previewDevice === "mobile" ? "95vw" : "980px",
                  height: "100%",
                  border: previewDevice === "mobile" ? "10px solid #27272a" : "1px solid #3f3f46",
                  borderRadius: previewDevice === "mobile" ? "30px" : "12px",
                  background: "#fff",
                  boxShadow: "0 24px 60px rgba(0,0,0,0.45)",
                  transition: "width 0.25s ease",
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
