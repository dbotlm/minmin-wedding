"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useDemo } from "@/components/app/demo-provider";
import { PageHeading } from "@/components/app/ui";
import {
  DEFAULT_INVITATION_CONFIG,
  INVITATION_CATEGORIES,
  INVITATION_SOURCES,
  INVITATION_THEMES,
  InvitationCategory,
  InvitationConfig,
  InvitationSourceSite,
  InvitationThemeId,
} from "@/lib/invitation-templates";
import { DigitalWeddingInvitation } from "@/components/invitation/digital-invitation";
import { ThemeArtwork } from "@/components/invitation/theme-artwork";

type EditorTab = "couple" | "venue" | "photos" | "timeline" | "options";

function readImageAsDataUrl(file: File, maxWidth = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = ev => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) return resolve(String(ev.target?.result || ""));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => reject(new Error("Invalid image"));
      img.src = String(ev.target?.result || "");
    };
    reader.onerror = () => reject(new Error("Cannot read file"));
    reader.readAsDataURL(file);
  });
}

export function InvitationBuilderScreen() {
  const { state, updateWedding, updateVenue, updateInvitation, openUpgradeModal, showToast } = useDemo();
  const isPro = state.plan === "pro";

  const [couple, setCouple] = useState(state.couple);
  const [date, setDate] = useState(state.date);
  const [venue, setVenue] = useState(state.venue);
  const [config, setConfig] = useState<InvitationConfig>(
    state.invitation || DEFAULT_INVITATION_CONFIG
  );
  const [activeTab, setActiveTab] = useState<EditorTab>("couple");
  const [sourceFilter, setSourceFilter] = useState<"Tất cả" | InvitationSourceSite>("Tất cả");
  const [themeCategory, setThemeCategory] = useState<"Tất cả" | InvitationCategory>("Tất cả");
  const [previewDevice, setPreviewDevice] = useState<"mobile" | "desktop">("mobile");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedTheme = params.get("theme") as InvitationThemeId | null;
    if (requestedTheme && INVITATION_THEMES[requestedTheme]) {
      setConfig(prev => ({ ...prev, theme: requestedTheme }));
    }
  }, []);

  const filteredThemes = (Object.keys(INVITATION_THEMES) as InvitationThemeId[]).filter(id => {
    const t = INVITATION_THEMES[id];
    const okSrc = sourceFilter === "Tất cả" || t.source === sourceFilter;
    const okCat = themeCategory === "Tất cả" || t.category === themeCategory;
    return okSrc && okCat;
  });

  function setField<K extends keyof InvitationConfig>(key: K, value: InvitationConfig[K]) {
    setConfig(prev => ({ ...prev, [key]: value }));
  }

  function updateTimelineItem(index: number, field: "time" | "title" | "location" | "desc", value: string) {
    setConfig(prev => ({
      ...prev,
      timeline: prev.timeline.map((item, idx) => (idx === index ? { ...item, [field]: value } : item)),
    }));
  }

  function saveAll(e?: React.FormEvent) {
    if (e) e.preventDefault();
    const chosenTheme = INVITATION_THEMES[config.theme as InvitationThemeId];
    if (chosenTheme?.tier === "pro" && !isPro) {
      openUpgradeModal(`Xuất bản mẫu thiệp "${chosenTheme.name}"`);
      return;
    }
    updateWedding({ couple, date, region: state.region });
    updateVenue(venue);
    updateInvitation(config);
  }

  async function handleCoverUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageAsDataUrl(file, 1000);
      setField("customCoverPhoto", dataUrl);
      showToast("Đã cập nhật ảnh bìa thiệp cưới!");
    } catch {
      showToast("Không đọc được file ảnh này");
    }
  }

  async function handleGalleryUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []).slice(0, 6);
    if (!files.length) return;
    try {
      const urls = await Promise.all(files.map(f => readImageAsDataUrl(f, 800)));
      setField("customGallery", [...(config.customGallery || []), ...urls].slice(0, 8));
      showToast(`Đã thêm ${urls.length} ảnh vào Album cưới!`);
    } catch {
      showToast("Có lỗi khi tải ảnh lên");
    }
  }

  function copyLink() {
    const url = `${window.location.origin}/invitation`;
    navigator.clipboard.writeText(url);
    showToast("Đã sao chép link thiệp cưới gửi khách!");
  }

  return (
    <>
      <PageHeading
        eyebrow="THIỆP CƯỚI DIGITAL ONLINE"
        title="Thiết kế & Tạo Thiệp Cưới"
        description="Chọn mẫu thiệp yêu thích, điền thông tin hai họ và xem trước trực tiếp trước khi gửi tới khách mời."
        action={
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <button className="btn secondary" type="button" onClick={copyLink}>
              🔗 Sao chép link thiệp
            </button>
            <Link className="btn secondary" href="/invitation" target="_blank">
              👁️ Mở thiệp chính thức
            </Link>
            <button className="btn" type="button" onClick={() => saveAll()}>
              💾 Lưu thiệp cưới
            </button>
          </div>
        }
      />

      {/* BƯỚC 1: CHỌN LOẠI THIỆP */}
      <section className="card card-pad" style={{ marginBottom: "18px" }}>
        <div className="card-title">
          <h2>1. Chọn loại thiệp cưới ({Object.keys(INVITATION_THEMES).length} mẫu)</h2>
          <span className="small muted">Đầy đủ 8 phong cách hot nhất (Glassmorphism, Minimalist, Báo chí, Điện ảnh, Truyền thống, Chibi...)</span>
        </div>

        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", margin: "10px 0 8px 0" }}>
          {INVITATION_SOURCES.map(src => (
            <button
              key={src}
              type="button"
              className={`chip ${sourceFilter === src ? "active" : ""}`}
              style={{
                background: sourceFilter === src ? "#4a1523" : undefined,
                borderColor: sourceFilter === src ? "#4a1523" : undefined,
                color: sourceFilter === src ? "#f5dfad" : undefined,
                fontWeight: "700",
              }}
              onClick={() => setSourceFilter(src)}
            >
              {src === "Tất cả" ? `Tất cả nguồn (${Object.keys(INVITATION_THEMES).length})` : src}
            </button>
          ))}
        </div>

        <div className="toolbar" style={{ margin: "4px 0 12px 0" }}>
          <div className="toolbar-left" style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
            {INVITATION_CATEGORIES.map(cat => (
              <button
                key={cat}
                type="button"
                className={`chip ${themeCategory === cat ? "active" : ""}`}
                onClick={() => setThemeCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(225px, 1fr))",
            gap: "14px",
            marginTop: "12px",
            maxHeight: "480px",
            overflowY: "auto",
            paddingRight: "4px",
          }}
        >
          {filteredThemes.map(themeId => {
            const theme = INVITATION_THEMES[themeId];
            const selected = config.theme === themeId;
            return (
              <button
                key={themeId}
                type="button"
                onClick={() => setField("theme", themeId)}
                style={{
                  textAlign: "left",
                  padding: "10px",
                  borderRadius: "14px",
                  background: selected ? theme.colors.softBg : "#fff",
                  border: selected ? `2.5px solid ${theme.colors.primary}` : "1px solid #e5e7eb",
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                  boxShadow: selected ? "0 6px 18px rgba(0,0,0,0.1)" : "0 2px 6px rgba(0,0,0,0.03)",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                {/* Visual Artwork Thumbnail */}
                <div style={{ position: "relative", width: "100%", borderRadius: "10px", overflow: "hidden", marginBottom: "10px", border: `1px solid ${theme.colors.border}` }}>
                  <ThemeArtwork themeId={themeId} primary={theme.colors.primary} accent={theme.colors.accent} height={112} />
                  <span
                    style={{
                      position: "absolute",
                      top: "6px",
                      right: "6px",
                      fontSize: "10px",
                      fontWeight: "700",
                      padding: "2px 8px",
                      borderRadius: "999px",
                      background: theme.colors.accent,
                      color: theme.colors.accentText,
                    }}
                  >
                    {theme.badge}
                  </span>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                  <strong style={{ fontSize: "14px", color: "#1f2937" }}>{theme.name}</strong>
                  <span style={{ fontSize: "10px", fontWeight: "700", padding: "2px 7px", borderRadius: "999px", background: theme.tier === "pro" ? "#fef3c7" : "#dcfce7", color: theme.tier === "pro" ? "#92400e" : "#166534" }}>
                    {theme.tier === "pro" ? (isPro ? "👑 Đã mở" : "🔒 29k") : "Miễn phí"}
                  </span>
                </div>

                <div style={{ fontSize: "11px", color: "#8b263e", fontWeight: "600", marginBottom: "4px" }}>
                  {theme.inspiredBy}
                </div>

                <p style={{ fontSize: "11.5px", color: "#6b7280", margin: 0, lineHeight: "1.4" }}>
                  {theme.subtitle}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* BƯỚC 2: ĐIỀN THÔNG TIN + LIVE PREVIEW */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(320px, 1.05fr) minmax(320px, 0.95fr)",
          gap: "18px",
          alignItems: "start",
        }}
      >
        {/* FORM ĐIỀN THÔNG TIN */}
        <section className="card card-pad">
          <div className="card-title">
            <h2>2. Điền thông tin thiệp</h2>
          </div>

          <div className="toolbar" style={{ marginBottom: "16px" }}>
            <div className="toolbar-left" style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              <button type="button" className={`chip ${activeTab === "couple" ? "active" : ""}`} onClick={() => setActiveTab("couple")}>
                Cặp đôi & Hai họ
              </button>
              <button type="button" className={`chip ${activeTab === "venue" ? "active" : ""}`} onClick={() => setActiveTab("venue")}>
                Địa điểm & Lời mời
              </button>
              <button type="button" className={`chip ${activeTab === "photos" ? "active" : ""}`} onClick={() => setActiveTab("photos")}>
                📸 Ảnh cưới
              </button>
              <button type="button" className={`chip ${activeTab === "timeline" ? "active" : ""}`} onClick={() => setActiveTab("timeline")}>
                Lịch trình
              </button>
              <button type="button" className={`chip ${activeTab === "options" ? "active" : ""}`} onClick={() => setActiveTab("options")}>
                Tính năng thiệp
              </button>
            </div>
          </div>

          <form onSubmit={saveAll}>
            {activeTab === "couple" && (
              <div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div className="field">
                    <label htmlFor="bld-couple">Tên hiển thị cặp đôi</label>
                    <input id="bld-couple" value={couple} onChange={e => setCouple(e.target.value)} placeholder="Nam & An" required />
                  </div>
                  <div className="field">
                    <label htmlFor="bld-date">Ngày tổ chức lễ cưới</label>
                    <input id="bld-date" type="date" value={date} onChange={e => setDate(e.target.value)} required />
                  </div>
                </div>

                <div style={{ padding: "12px", background: "#f8fafc", borderRadius: "10px", marginBottom: "14px", border: "1px solid #e2e8f0" }}>
                  <strong style={{ fontSize: "13px", color: "#0369a1", display: "block", marginBottom: "10px" }}>
                    👨 THÔNG TIN NHÀ TRAI
                  </strong>
                  <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: "10px" }}>
                    <div className="field">
                      <label htmlFor="bld-groom">Họ tên Chú rể</label>
                      <input id="bld-groom" value={config.groomName} onChange={e => setField("groomName", e.target.value)} />
                    </div>
                    <div className="field">
                      <label htmlFor="bld-groom-role">Thứ bậc</label>
                      <input id="bld-groom-role" value={config.groomRole} onChange={e => setField("groomRole", e.target.value)} placeholder="Trưởng nam / Thứ nam" />
                    </div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                    <div className="field">
                      <label htmlFor="bld-gf">Họ tên Bố chú rể</label>
                      <input id="bld-gf" value={config.groomFather} onChange={e => setField("groomFather", e.target.value)} />
                    </div>
                    <div className="field">
                      <label htmlFor="bld-gm">Họ tên Mẹ chú rể</label>
                      <input id="bld-gm" value={config.groomMother} onChange={e => setField("groomMother", e.target.value)} />
                    </div>
                  </div>
                  <div className="field" style={{ marginBottom: 0 }}>
                    <label htmlFor="bld-ga">Quê quán / Địa chỉ nhà trai</label>
                    <input id="bld-ga" value={config.groomAddress} onChange={e => setField("groomAddress", e.target.value)} />
                  </div>
                </div>

                <div style={{ padding: "12px", background: "#fdf2f8", borderRadius: "10px", marginBottom: "14px", border: "1px solid #fce7f3" }}>
                  <strong style={{ fontSize: "13px", color: "#be185d", display: "block", marginBottom: "10px" }}>
                    👰 THÔNG TIN NHÀ GÁI
                  </strong>
                  <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: "10px" }}>
                    <div className="field">
                      <label htmlFor="bld-bride">Họ tên Cô dâu</label>
                      <input id="bld-bride" value={config.brideName} onChange={e => setField("brideName", e.target.value)} />
                    </div>
                    <div className="field">
                      <label htmlFor="bld-bride-role">Thứ bậc</label>
                      <input id="bld-bride-role" value={config.brideRole} onChange={e => setField("brideRole", e.target.value)} placeholder="Ái nữ / Thứ nữ" />
                    </div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                    <div className="field">
                      <label htmlFor="bld-bf">Họ tên Bố cô dâu</label>
                      <input id="bld-bf" value={config.brideFather} onChange={e => setField("brideFather", e.target.value)} />
                    </div>
                    <div className="field">
                      <label htmlFor="bld-bm">Họ tên Mẹ cô dâu</label>
                      <input id="bld-bm" value={config.brideMother} onChange={e => setField("brideMother", e.target.value)} />
                    </div>
                  </div>
                  <div className="field" style={{ marginBottom: 0 }}>
                    <label htmlFor="bld-ba">Quê quán / Địa chỉ nhà gái</label>
                    <input id="bld-ba" value={config.brideAddress} onChange={e => setField("brideAddress", e.target.value)} />
                  </div>
                </div>
              </div>
            )}

            {activeTab === "venue" && (
              <div>
                <div className="field">
                  <label htmlFor="bld-vname">Tên nhà hàng / Trung tâm tiệc cưới</label>
                  <input id="bld-vname" value={venue.name} onChange={e => setVenue({ ...venue, name: e.target.value })} />
                </div>
                <div className="field">
                  <label htmlFor="bld-vaddr">Địa chỉ tổ chức chi tiết</label>
                  <input id="bld-vaddr" value={venue.address} onChange={e => setVenue({ ...venue, address: e.target.value })} />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                  <div className="field">
                    <label htmlFor="bld-vtime">Giờ khai tiệc hiển thị</label>
                    <input id="bld-vtime" value={venue.time} onChange={e => setVenue({ ...venue, time: e.target.value })} placeholder="11:30 Chủ Nhật" />
                  </div>
                  <div className="field">
                    <label htmlFor="bld-vmap">Link Google Maps (tuỳ chọn)</label>
                    <input id="bld-vmap" value={venue.mapLink} onChange={e => setVenue({ ...venue, mapLink: e.target.value })} placeholder="https://maps.google.com/..." />
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="bld-titlelabel">Tiêu đề trên đầu thiệp</label>
                  <input id="bld-titlelabel" value={config.titleLabel} onChange={e => setField("titleLabel", e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="bld-greeting">Lời trân trọng kính mời</label>
                  <input id="bld-greeting" value={config.greeting} onChange={e => setField("greeting", e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="bld-quote">Câu trích dẫn tình yêu (Quote)</label>
                  <textarea
                    id="bld-quote"
                    rows={3}
                    value={config.quote}
                    onChange={e => setField("quote", e.target.value)}
                    style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #d1d5db" }}
                  />
                </div>
              </div>
            )}

            {activeTab === "photos" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <div style={{ padding: "14px", borderRadius: "12px", border: "1px solid #e5e7eb", background: "#fcf9f8" }}>
                  <strong style={{ fontSize: "14px", color: "#792338", display: "block", marginBottom: "6px" }}>
                    1. Ảnh bìa chính của Thiệp cưới
                  </strong>
                  <p className="small muted" style={{ margin: "0 0 10px 0" }}>
                    Tải lên ảnh cưới đẹp nhất của hai bạn để thay cho ảnh bìa mẫu.
                  </p>
                  <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                    <label className="btn secondary small-btn" style={{ cursor: "pointer" }}>
                      📤 Chọn ảnh bìa từ máy
                      <input type="file" accept="image/*" style={{ display: "none" }} onChange={handleCoverUpload} />
                    </label>
                    {config.customCoverPhoto && (
                      <button type="button" className="btn ghost small-btn" onClick={() => setField("customCoverPhoto", undefined)}>
                        ↺ Dùng ảnh mặc định của mẫu
                      </button>
                    )}
                  </div>
                </div>

                <div style={{ padding: "14px", borderRadius: "12px", border: "1px solid #e5e7eb", background: "#fcf9f8" }}>
                  <strong style={{ fontSize: "14px", color: "#792338", display: "block", marginBottom: "6px" }}>
                    2. Album Ảnh Cưới (tối đa 8 ảnh)
                  </strong>
                  <p className="small muted" style={{ margin: "0 0 10px 0" }}>
                    Chọn nhiều ảnh Pre-wedding cùng lúc để hiển thị trong mục Album của thiệp.
                  </p>
                  <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap", marginBottom: "10px" }}>
                    <label className="btn secondary small-btn" style={{ cursor: "pointer" }}>
                      🖼️ Tải ảnh vào Album
                      <input type="file" accept="image/*" multiple style={{ display: "none" }} onChange={handleGalleryUpload} />
                    </label>
                    {config.customGallery && config.customGallery.length > 0 && (
                      <button type="button" className="btn ghost small-btn" onClick={() => setField("customGallery", undefined)}>
                        ↺ Xoá hết (dùng 5 ảnh Studio)
                      </button>
                    )}
                  </div>
                  {config.customGallery && config.customGallery.length > 0 && (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px" }}>
                      {config.customGallery.map((img, i) => (
                        <div key={i} style={{ position: "relative", borderRadius: "8px", overflow: "hidden", border: "1px solid #d1d5db" }}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={img} alt={`Album ${i + 1}`} style={{ width: "100%", height: "64px", objectFit: "cover", display: "block" }} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "timeline" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <p className="small muted" style={{ margin: 0 }}>Chỉnh sửa các mốc thời gian hiển thị trên thiệp:</p>
                {config.timeline.map((item, idx) => (
                  <div key={idx} style={{ padding: "12px", border: "1px solid #e5e7eb", borderRadius: "10px", background: "#fafafa" }}>
                    <div style={{ display: "grid", gridTemplateColumns: "90px 1fr", gap: "8px", marginBottom: "8px" }}>
                      <input
                        value={item.time}
                        onChange={e => updateTimelineItem(idx, "time", e.target.value)}
                        placeholder="08:30"
                        style={{ padding: "6px 8px", borderRadius: "6px", border: "1px solid #d1d5db", fontWeight: "600" }}
                      />
                      <input
                        value={item.title}
                        onChange={e => updateTimelineItem(idx, "title", e.target.value)}
                        placeholder="Tên sự kiện"
                        style={{ padding: "6px 8px", borderRadius: "6px", border: "1px solid #d1d5db", fontWeight: "600" }}
                      />
                    </div>
                    <input
                      value={item.location}
                      onChange={e => updateTimelineItem(idx, "location", e.target.value)}
                      placeholder="Địa điểm"
                      style={{ width: "100%", padding: "6px 8px", borderRadius: "6px", border: "1px solid #d1d5db", fontSize: "13px", marginBottom: "6px" }}
                    />
                    <input
                      value={item.desc}
                      onChange={e => updateTimelineItem(idx, "desc", e.target.value)}
                      placeholder="Mô tả ngắn"
                      style={{ width: "100%", padding: "6px 8px", borderRadius: "6px", border: "1px solid #d1d5db", fontSize: "12px" }}
                    />
                  </div>
                ))}
              </div>
            )}

            {activeTab === "options" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <ToggleOption
                  label="Hiệu ứng mở phong bì thư khi khách mới vào"
                  checked={config.showEnvelope}
                  onChange={v => setField("showEnvelope", v)}
                />
                <ToggleOption
                  label="Hiển thị đồng hồ đếm ngược đến ngày cưới"
                  checked={config.showCountdown}
                  onChange={v => setField("showCountdown", v)}
                />
                <ToggleOption
                  label="Nhạc nền cưới du dương (nút bật/tắt góc phải)"
                  checked={config.enableMusic}
                  onChange={v => setField("enableMusic", v)}
                />
                <ToggleOption
                  label="Hiển thị Hộp mừng cưới online (VietQR)"
                  checked={config.showVietQr}
                  onChange={v => setField("showVietQr", v)}
                />
                <ToggleOption
                  label="Cho phép khách xác nhận tham dự (Form RSVP)"
                  checked={config.showRsvp}
                  onChange={v => setField("showRsvp", v)}
                />
                <ToggleOption
                  label="Hiển thị Sổ lưu bút lời chúc của khách"
                  checked={config.showGuestbook}
                  onChange={v => setField("showGuestbook", v)}
                />
                <p className="small muted" style={{ marginTop: "8px" }}>
                  * Thông tin tài khoản ngân hàng VietQR được lấy từ mục{" "}
                  <Link href="/app/settings">Cài đặt</Link> hoặc <Link href="/app/gifts">Sổ tiền mừng</Link>.
                </p>
              </div>
            )}

            <div style={{ display: "flex", gap: "10px", marginTop: "20px", paddingTop: "16px", borderTop: "1px solid #f3f4f6" }}>
              <button className="btn" type="submit" style={{ flex: 1, justifyContent: "center" }}>
                💾 Lưu thông tin & Xuất bản thiệp
              </button>
              <Link className="btn secondary" href="/invitation" target="_blank">
                Xem thiệp hoàn chỉnh →
              </Link>
            </div>
          </form>
        </section>

        {/* LIVE PREVIEW PANEL */}
        <section className="card card-pad" style={{ position: "sticky", top: "16px" }}>
          <div className="card-title" style={{ marginBottom: "12px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <h2 style={{ margin: 0 }}>Xem trước trực tiếp</h2>
              <span className="badge plum">{INVITATION_THEMES[config.theme as InvitationThemeId]?.name}</span>
            </div>
            <div style={{ display: "flex", gap: "4px" }}>
              <button
                type="button"
                className={`chip ${previewDevice === "mobile" ? "active" : ""}`}
                onClick={() => setPreviewDevice("mobile")}
              >
                📱 Mobile
              </button>
              <button
                type="button"
                className={`chip ${previewDevice === "desktop" ? "active" : ""}`}
                onClick={() => setPreviewDevice("desktop")}
              >
                💻 Web
              </button>
            </div>
          </div>

          <div
            style={{
              border: previewDevice === "mobile" ? "8px solid #1f2937" : "1px solid #d1d5db",
              borderRadius: previewDevice === "mobile" ? "28px" : "12px",
              overflow: "hidden",
              height: "640px",
              overflowY: "auto",
              background: "#fff",
              boxShadow: "0 12px 30px rgba(0,0,0,0.12)",
              maxWidth: previewDevice === "mobile" ? "390px" : "100%",
              margin: "0 auto",
              transition: "max-width 0.25s ease",
            }}
          >
            <DigitalWeddingInvitation
              isPreview
              previewConfig={config}
              previewCouple={couple}
              previewDate={date}
              previewVenue={venue}
            />
          </div>
        </section>
      </div>
    </>
  );
}

function ToggleOption({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}) {
  return (
    <label
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "12px 14px",
        borderRadius: "10px",
        border: "1px solid #e5e7eb",
        cursor: "pointer",
        background: checked ? "#fdf8f7" : "#fff",
      }}
    >
      <span style={{ fontSize: "14px", fontWeight: "500" }}>{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={e => onChange(e.target.checked)}
        style={{ width: "18px", height: "18px", accentColor: "#792338" }}
      />
    </label>
  );
}
