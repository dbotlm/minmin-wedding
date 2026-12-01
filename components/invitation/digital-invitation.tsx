"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { DemoState, useDemo } from "@/components/app/demo-provider";
import { generateVietQrUrl } from "@/lib/vietqr";
import { shortDate } from "@/lib/format";
import {
  DEFAULT_INVITATION_CONFIG,
  INVITATION_THEMES,
  InvitationConfig,
  InvitationThemeId,
} from "@/lib/invitation-templates";
import { ThemeArtwork, getThemeCoverPhoto } from "@/components/invitation/theme-artwork";

interface DigitalInvitationProps {
  previewConfig?: InvitationConfig;
  previewCouple?: string;
  previewDate?: string;
  previewVenue?: DemoState["venue"];
  isPreview?: boolean;
}

export function DigitalWeddingInvitation({
  previewConfig,
  previewCouple,
  previewDate,
  previewVenue,
  isPreview = false,
}: DigitalInvitationProps) {
  const { state, submitRsvp, addWish, updateInvitation, showToast } = useDemo();

  const [urlTest, setUrlTest] = useState<{
    theme?: InvitationThemeId;
    couple?: string;
    date?: string;
    groom?: string;
    bride?: string;
    venueName?: string;
    guest?: string;
  } | null>(null);

  useEffect(() => {
    if (isPreview) return;
    const params = new URLSearchParams(window.location.search);
    const t = params.get("theme") as InvitationThemeId | null;
    const cp = params.get("couple");
    const dt = params.get("date");
    const gr = params.get("groom");
    const br = params.get("bride");
    const vn = params.get("venue");
    const gs = params.get("guest");
    const autoOpen = params.get("open") === "1";

    if (t && INVITATION_THEMES[t] || gs) {
      setUrlTest({
        theme: (t && INVITATION_THEMES[t]) ? t : undefined,
        couple: cp || undefined,
        date: dt || undefined,
        groom: gr || undefined,
        bride: br || undefined,
        venueName: vn || undefined,
        guest: gs || undefined,
      });
      if (autoOpen) setOpened(true);
    }
  }, [isPreview]);

  const guestName = urlTest?.guest;

  const baseConfig = previewConfig || state.invitation || DEFAULT_INVITATION_CONFIG;
  const config: InvitationConfig = urlTest
    ? {
        ...baseConfig,
        theme: urlTest.theme || baseConfig.theme,
        groomName: urlTest.groom || baseConfig.groomName,
        brideName: urlTest.bride || baseConfig.brideName,
      }
    : baseConfig;

  const couple = previewCouple || urlTest?.couple || state.couple;
  const weddingDateStr = previewDate || urlTest?.date || state.date;
  const venue = previewVenue || (urlTest?.venueName ? { ...state.venue, name: urlTest.venueName } : state.venue);
  const theme = INVITATION_THEMES[config.theme as InvitationThemeId] || INVITATION_THEMES["cd-minimalism-red"];
  const c = theme.colors;

  // Envelope state: if showEnvelope is false or isPreview, start opened (unless user wants to test)
  const [opened, setOpened] = useState(isPreview || !config.showEnvelope);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  // Sync opened when config.showEnvelope changes in preview
  useEffect(() => {
    if (isPreview) setOpened(true);
    else if (!config.showEnvelope) setOpened(true);
  }, [isPreview, config.showEnvelope]);

  // RSVP Form State
  const [name, setName] = useState("");
  const [side, setSide] = useState("Nhà gái");
  const [status, setStatus] = useState("Sẽ đến");
  const [guestCount, setGuestCount] = useState(1);
  const [phone, setPhone] = useState("");
  const [wishText, setWishText] = useState("");
  const [rsvpSent, setRsvpSent] = useState(false);

  // Active Photo in Gallery & Lightbox
  const [activePhoto, setActivePhoto] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Wedding date countdown
  useEffect(() => {
    function updateCountdown() {
      const targetTs = new Date(`${weddingDateStr}T11:30:00`).getTime();
      const now = Date.now();
      const diff = targetTs - now;

      if (diff > 0) {
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((diff / 1000 / 60) % 60);
        const seconds = Math.floor((diff / 1000) % 60);
        setTimeLeft({ days, hours, minutes, seconds });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    }

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [weddingDateStr]);

  // Audio synthesizer for gentle romantic background chords
  useEffect(() => {
    if (!isPlayingMusic || isPreview) return;

    let audioCtx: AudioContext | null = null;
    let timerId: NodeJS.Timeout | null = null;

    try {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioCtx = new AudioContextClass();

      const chords = [
        [293.66, 369.99, 440.0],
        [220.0, 277.18, 329.63],
        [246.94, 293.66, 369.99],
        [185.0, 220.0, 277.18],
        [196.0, 246.94, 293.66],
        [293.66, 369.99, 440.0],
        [196.0, 246.94, 293.66],
        [220.0, 277.18, 329.63],
      ];

      let chordIdx = 0;

      const playChord = () => {
        if (!audioCtx || audioCtx.state === "closed") return;
        const currentChord = chords[chordIdx % chords.length];
        chordIdx++;

        currentChord.forEach((freq, noteIdx) => {
          if (!audioCtx) return;
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();

          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, audioCtx.currentTime + noteIdx * 0.18);

          gain.gain.setValueAtTime(0, audioCtx.currentTime + noteIdx * 0.18);
          gain.gain.linearRampToValueAtTime(0.04, audioCtx.currentTime + noteIdx * 0.18 + 0.1);
          gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + noteIdx * 0.18 + 1.8);

          osc.connect(gain);
          gain.connect(audioCtx.destination);

          osc.start(audioCtx.currentTime + noteIdx * 0.18);
          osc.stop(audioCtx.currentTime + noteIdx * 0.18 + 1.9);
        });
      };

      playChord();
      timerId = setInterval(playChord, 1600);
    } catch {
      // AudioContext not allowed
    }

    return () => {
      if (timerId) clearInterval(timerId);
      if (audioCtx && audioCtx.state !== "closed") {
        audioCtx.close().catch(() => {});
      }
    };
  }, [isPlayingMusic, isPreview]);

  const qrUrl = useMemo(() => {
    return generateVietQrUrl({
      bankId: state.bankInfo?.bankId || "MB",
      accountNumber: state.bankInfo?.accountNumber || "0987654321",
      accountName: state.bankInfo?.accountName || "NGUYEN VAN NAM",
      addInfo: `Mung cuoi ${couple}`,
      template: "compact2",
    });
  }, [state.bankInfo, couple]);

  const calendarLink = useMemo(() => {
    const title = encodeURIComponent(`Đám cưới ${couple}`);
    const details = encodeURIComponent(`Trân trọng kính mời quý khách tham dự lễ thành hôn của ${couple}`);
    const location = encodeURIComponent(`${venue?.name || "Trung tâm tiệc cưới"}, ${venue?.address || "Hà Nội"}`);
    const dateFormatted = weddingDateStr.replace(/-/g, "");
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dateFormatted}T043000Z/${dateFormatted}T080000Z&details=${details}&location=${location}`;
  }, [couple, weddingDateStr, venue]);

  function handleRsvpSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isPreview) {
      showToast("Đây là chế độ xem trước. Hãy mở thiệp chính thức để gửi RSVP!");
      return;
    }
    if (!name.trim()) {
      showToast("Vui lòng điền họ và tên của bạn");
      return;
    }

    submitRsvp({
      name: name.trim(),
      side,
      group: side === "Nhà trai" ? "Khách nhà trai" : "Khách nhà gái",
      status,
      guestsCount: Number(guestCount) || 1,
      phone: phone.trim(),
      note: wishText.trim(),
    });

    if (wishText.trim()) {
      addWish({
        name: name.trim(),
        message: wishText.trim(),
      });
    }

    setRsvpSent(true);
    showToast("Đã gửi phản hồi & lời chúc thành công!");
  }

  function copyInviteLink() {
    const url = `${window.location.origin}/invitation`;
    navigator.clipboard.writeText(url);
    showToast("Đã sao chép liên kết thiệp cưới!");
  }

  function copyAccountNumber() {
    if (state.bankInfo?.accountNumber) {
      navigator.clipboard.writeText(state.bankInfo.accountNumber);
      showToast("Đã sao chép số tài khoản!");
    }
  }

  const baseGalleryPhotos = [
    {
      title: "Áo Dài Truyền Thống",
      desc: "Khoảnh khắc trang nghiêm và ấm áp trong trang phục truyền thống.",
      tag: "Lễ Gia Tiên",
      color: `linear-gradient(135deg, ${c.softBg} 0%, ${c.accent} 100%)`,
      image: "/assets/thiep-moi-free/studio/ao-dai-couple.webp",
      icon: "💐",
    },
    {
      title: "Dưới Nắng Sân Vườn",
      desc: "Ánh nắng dịu dàng của ngày chung đôi giữa khu vườn xanh.",
      tag: "Pre-wedding Outdoor",
      color: "linear-gradient(135deg, #fef3c7 0%, #fed7aa 100%)",
      image: "/assets/thiep-moi-free/studio/garden-couple.webp",
      icon: "🕊️",
    },
    {
      title: "Hoa Hồng Tình Yêu",
      desc: "Hạnh phúc giản đơn là mỗi ngày có nhau trong đời.",
      tag: "Studio Kỷ niệm",
      color: "linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%)",
      image: "/assets/thiep-moi-free/studio/rose.webp",
      icon: "💍",
    },
    {
      title: "Mộc Lan Tinh Khôi",
      desc: "Vẻ đẹp thuần khiết và bình yên cho khởi đầu mới.",
      tag: "Floral Art",
      color: "linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)",
      image: "/assets/thiep-moi-free/studio/magnolia.webp",
      icon: "💮",
    },
    {
      title: "Song Hạc Bách Niên",
      desc: "Lời chúc trăm năm hòa hợp và gắn kết bền lâu.",
      tag: "Nghệ thuật Á Đông",
      color: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
      image: "/assets/thiep-moi-free/studio/cranes.webp",
      icon: "🦢",
    },
  ];

  const galleryPhotos =
    config.customGallery && config.customGallery.length > 0
      ? config.customGallery.map((img, i) => ({
          title: `Ảnh cưới #${i + 1}`,
          desc: "Khoảnh khắc riêng của hai bạn.",
          tag: couple,
          color: c.softBg,
          image: img,
          icon: "📷",
        }))
      : baseGalleryPhotos;

  return (
    <div style={{ minHeight: isPreview ? "auto" : "100vh", background: c.pageBg, color: c.text, position: "relative", overflowX: "hidden" }}>
      
      {/* Floating Music Toggle */}
      {!isPreview && config.enableMusic && opened && (
        <button
          type="button"
          onClick={() => setIsPlayingMusic(!isPlayingMusic)}
          style={{
            position: "fixed",
            bottom: "24px",
            right: "24px",
            zIndex: 999,
            width: "48px",
            height: "48px",
            borderRadius: "50%",
            background: c.primary,
            color: "#fff",
            border: `2px solid ${c.accent}`,
            boxShadow: "0 6px 18px rgba(0, 0, 0, 0.25)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            animation: isPlayingMusic ? "spin 4s linear infinite" : "none",
          }}
          title={isPlayingMusic ? "Tắt nhạc nền" : "Bật nhạc nền lãng mạn"}
        >
          <span style={{ fontSize: "20px" }}>{isPlayingMusic ? "🎵" : "🔇"}</span>
        </button>
      )}

      {/* ENVELOPE OPENING COVER */}
      {!opened ? (
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "24px",
            background: c.envelopeBg,
            color: "#fff",
            textAlign: "center",
          }}
        >
          <div
            style={{
              maxWidth: "420px",
              width: "100%",
              background: c.primary,
              borderRadius: "16px",
              padding: "48px 24px",
              border: `2px solid ${c.accent}`,
              boxShadow: "0 24px 60px rgba(0,0,0,0.5), inset 0 0 40px rgba(0,0,0,0.25)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              cursor: "pointer",
            }}
            onClick={() => {
              setOpened(true);
              if (config.enableMusic) setIsPlayingMusic(true);
            }}
          >
            <div style={{ fontSize: "12px", letterSpacing: "4px", color: c.accent, textTransform: "uppercase", marginBottom: "16px" }}>
              THIỆP CƯỚI ĐIỆN TỬ
            </div>

            {config.theme === "cd-minimalism-red" || config.theme === "cd-long-phung-v3" ? (
              <div style={{ width: "120px", height: "120px", margin: "12px 0 24px 0", filter: "drop-shadow(0 8px 16px rgba(0,0,0,0.4))" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/wax-seal.svg" alt="Song Hỷ Wax Seal" style={{ width: "100%", height: "100%" }} />
              </div>
            ) : (
              <div
                style={{
                  width: "100px",
                  height: "100px",
                  margin: "12px 0 24px 0",
                  borderRadius: "50%",
                  border: `2px solid ${c.accent}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "40px",
                  background: "rgba(255,255,255,0.08)",
                }}
              >
                {theme.motifs}
              </div>
            )}

            <h1 style={{ fontFamily: "var(--font-serif, serif)", fontSize: "32px", fontWeight: "400", margin: "0 0 8px 0", color: c.accent }}>
              {couple}
            </h1>
            <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.85)", margin: "0 0 18px 0" }}>
              {shortDate(weddingDateStr)} · {state.region}
            </p>
            {guestName && (
              <div style={{ background: "rgba(255,255,255,0.12)", border: `1px solid ${c.accent}`, borderRadius: "10px", padding: "8px 16px", marginBottom: "20px", fontSize: "13px", color: "#fff" }}>
                Trân trọng kính mời: <strong style={{ color: c.accent }}>{guestName}</strong>
              </div>
            )}

            <button
              type="button"
              className="btn"
              style={{
                background: c.accent,
                color: c.accentText,
                fontWeight: "700",
                fontSize: "15px",
                border: "none",
                padding: "12px 28px",
                borderRadius: "30px",
                boxShadow: "0 4px 14px rgba(0,0,0,0.3)",
              }}
            >
              ✉️ Chạm để mở thiệp cưới
            </button>
          </div>

          <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.6)", marginTop: "24px" }}>
            {config.greeting}
          </p>
        </div>
      ) : (
        /* MAIN DIGITAL INVITATION SITE */
        <div style={{ maxWidth: "620px", margin: "0 auto", background: c.cardBg, boxShadow: "0 10px 40px rgba(0, 0, 0, 0.08)" }}>
          
          {/* Test Mode Banner (when testing a template from public website) */}
          {!isPreview && urlTest && (
            <div style={{ background: "#111827", color: "#fff", padding: "10px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px", fontSize: "12px" }}>
              <span>
                🧪 Bản Test mẫu: <strong>{theme.name}</strong> ({theme.category})
              </span>
              <div style={{ display: "flex", gap: "8px" }}>
                <Link href="/templates" style={{ color: "#e5e7eb", textDecoration: "underline" }}>
                  Đổi mẫu khác
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    updateInvitation(config);
                    window.location.href = "/app/invitation";
                  }}
                  style={{ background: "#f5dfad", color: "#111827", border: "none", padding: "4px 10px", borderRadius: "12px", fontWeight: "700", cursor: "pointer" }}
                >
                  ✓ Dùng mẫu này
                </button>
              </div>
            </div>
          )}

          {/* Top Bar Navigation */}
          {!isPreview && (
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 20px", background: c.primary, color: "#fff" }}>
              <Link href="/" style={{ color: c.accent, textDecoration: "none", fontSize: "14px", fontWeight: "600", display: "flex", alignItems: "center", gap: "6px" }}>
                <span>{theme.motifs}</span> {couple}
              </Link>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <Link
                  href="/templates"
                  style={{ background: "rgba(255,255,255,0.15)", color: "#fff", padding: "5px 12px", borderRadius: "16px", fontSize: "12px", textDecoration: "none" }}
                >
                  🎨 12+ Mẫu thiệp
                </Link>
                <button
                  type="button"
                  onClick={copyInviteLink}
                  style={{ background: "rgba(255,255,255,0.15)", border: "none", color: "#fff", padding: "5px 12px", borderRadius: "16px", fontSize: "12px", cursor: "pointer" }}
                >
                  🔗 Chia sẻ
                </button>
                <Link
                  href="/app/invitation"
                  style={{ background: c.accent, color: c.accentText, padding: "5px 12px", borderRadius: "16px", fontSize: "12px", textDecoration: "none", fontWeight: "600" }}
                >
                  ✏️ Sửa thiệp
                </Link>
              </div>
            </div>
          )}

          {/* FULL-BLEED MODERN COVER PHOTO */}
          <div style={{ background: c.cardBg }}>
            <ThemeArtwork themeId={config.theme} primary={c.primary} accent={c.accent} height={260} rounded="0px" customPhotoUrl={config.customCoverPhoto} />
          </div>

          {/* SECTION 1: HERO MONOGRAM (8 ARCHITECTURES) */}
          {theme.layout === "glassmorphism" ? (
            <section
              style={{
                padding: "32px 20px",
                backgroundImage: `linear-gradient(180deg, ${c.primaryDark}99 0%, ${c.primary}cc 100%), url(${getThemeCoverPhoto(config.theme, config.customCoverPhoto)})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  background: "rgba(255, 255, 255, 0.2)",
                  backdropFilter: "blur(18px)",
                  WebkitBackdropFilter: "blur(18px)",
                  border: "1px solid rgba(255, 255, 255, 0.45)",
                  borderRadius: "22px",
                  padding: "32px 20px",
                  color: "#ffffff",
                  boxShadow: "0 16px 40px rgba(0, 0, 0, 0.25)",
                }}
              >
                <div style={{ fontSize: "11px", letterSpacing: "3px", textTransform: "uppercase", color: c.accent, fontWeight: "700", marginBottom: "8px" }}>
                  {config.titleLabel}
                </div>
                {theme.handwriting && (
                  <div style={{ fontFamily: "Georgia, serif", fontStyle: "italic", fontSize: "17px", color: c.accent, marginBottom: "4px" }}>
                    {theme.handwriting}
                  </div>
                )}
                <h1 style={{ fontFamily: "Georgia, serif", fontSize: "38px", fontWeight: "400", margin: "0 0 10px 0", textShadow: "0 2px 10px rgba(0,0,0,0.3)" }}>
                  {couple}
                </h1>
                {guestName && (
                  <div style={{ display: "inline-block", background: "rgba(255,255,255,0.22)", border: "1px solid rgba(255,255,255,0.5)", borderRadius: "999px", padding: "4px 14px", fontSize: "12.5px", marginBottom: "10px" }}>
                    Kính mời: <strong>{guestName}</strong>
                  </div>
                )}
                <p style={{ fontSize: "13.5px", opacity: 0.92, fontStyle: "italic", maxWidth: "420px", margin: "0 auto 20px auto", lineHeight: "1.6" }}>
                  &ldquo;{config.quote}&rdquo;
                </p>
                {config.showCountdown && (
                  <div style={{ background: "rgba(0, 0, 0, 0.28)", borderRadius: "14px", padding: "14px 12px", border: "1px solid rgba(255,255,255,0.25)" }}>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px" }}>
                      <CountdownUnit val={timeLeft.days} label="NGÀY" accent={c.accent} />
                      <CountdownUnit val={timeLeft.hours} label="GIỜ" accent={c.accent} />
                      <CountdownUnit val={timeLeft.minutes} label="PHÚT" accent={c.accent} />
                      <CountdownUnit val={timeLeft.seconds} label="GIÂY" accent={c.accent} />
                    </div>
                  </div>
                )}
              </div>
            </section>
          ) : theme.layout === "newspaper" ? (
            <section style={{ padding: "32px 24px 36px 24px", textAlign: "center", background: c.cardBg, borderBottom: `3px double ${c.primary}`, fontFamily: "Georgia, 'Times New Roman', serif" }}>
              <div style={{ borderTop: `2px solid ${c.primary}`, borderBottom: `1px solid ${c.primary}`, padding: "6px 0", marginBottom: "14px", display: "flex", justifyContent: "space-between", fontSize: "11px", fontWeight: "700", letterSpacing: "1.5px", textTransform: "uppercase" }}>
                <span>SỐ ĐẶC BIỆT</span>
                <span>THE WEDDING GAZETTE</span>
                <span>{shortDate(weddingDateStr)}</span>
              </div>
              <div style={{ fontSize: "12px", letterSpacing: "3px", textTransform: "uppercase", color: c.muted, marginBottom: "8px" }}>
                TIN VUI TRANG NHẤT · {config.titleLabel}
              </div>
              <h1 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontSize: "42px", fontWeight: "700", color: c.primaryDark, margin: "0 0 10px 0", letterSpacing: "-0.5px" }}>
                {couple}
              </h1>
              <div style={{ borderTop: `1px solid ${c.border}`, borderBottom: `1px solid ${c.border}`, padding: "12px 0", margin: "14px 0 18px 0", fontStyle: "italic", fontSize: "14px", color: c.text }}>
                &ldquo;{config.quote}&rdquo;
              </div>
              {/* 2-Column Newspaper Editorial Lead */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", textAlign: "left", fontSize: "13px", lineHeight: "1.6", color: c.text, marginBottom: "20px", paddingBottom: "16px", borderBottom: `1px solid ${c.border}` }}>
                <div style={{ borderRight: `1px solid ${c.border}`, paddingRight: "14px" }}>
                  <strong style={{ display: "block", fontSize: "11px", letterSpacing: "1px", color: c.primary, marginBottom: "4px" }}>BẢN TIN HỶ SỰ</strong>
                  <span style={{ float: "left", fontSize: "30px", lineHeight: "0.85", paddingRight: "6px", fontWeight: "700", color: c.primary }}>H</span>
                  ôm nay, hai bên gia đình trân trọng báo tin lễ thành hôn của đôi bạn trẻ tại {venue?.name || "Trung tâm tiệc cưới"}.
                </div>
                <div>
                  <strong style={{ display: "block", fontSize: "11px", letterSpacing: "1px", color: c.primary, marginBottom: "4px" }}>CHUYÊN MỤC TÌNH YÊU</strong>
                  Sự hiện diện của quý vị là niềm vinh hạnh lớn lao, góp phần tạo nên số báo kỷ niệm trọn vẹn nhất cho chúng tôi.
                </div>
              </div>
              {config.showCountdown && (
                <div style={{ background: c.primary, color: "#fff", padding: "18px 14px", margin: "0 auto", maxWidth: "460px" }}>
                  <div style={{ fontSize: "11px", letterSpacing: "3px", textTransform: "uppercase", color: c.accent, marginBottom: "10px" }}>
                    ĐẾM NGƯỢC ĐẾN NGÀY PHÁT HÀNH HẠNH PHÚC
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px" }}>
                    <CountdownUnit val={timeLeft.days} label="NGÀY" accent={c.accent} />
                    <CountdownUnit val={timeLeft.hours} label="GIỜ" accent={c.accent} />
                    <CountdownUnit val={timeLeft.minutes} label="PHÚT" accent={c.accent} />
                    <CountdownUnit val={timeLeft.seconds} label="GIÂY" accent={c.accent} />
                  </div>
                </div>
              )}
            </section>
          ) : theme.layout === "arch-calendar" ? (
            <section style={{ padding: "36px 24px", textAlign: "center", background: `linear-gradient(180deg, ${c.softBg} 0%, ${c.cardBg} 100%)` }}>
              <div style={{ maxWidth: "440px", margin: "0 auto", padding: "40px 24px 28px 24px", borderRadius: "200px 200px 18px 18px", border: `2px solid ${c.border}`, background: c.cardBg, boxShadow: "0 8px 28px rgba(0,0,0,0.05)" }}>
                <div style={{ fontSize: "11px", fontWeight: "700", letterSpacing: "2.5px", textTransform: "uppercase", color: c.primary, marginBottom: "12px" }}>
                  {config.titleLabel}
                </div>
                <div style={{ fontSize: "44px", color: c.primary, lineHeight: 1, marginBottom: "10px" }}>{theme.motifs}</div>
                <h1 style={{ fontFamily: "var(--font-serif, Georgia, serif)", fontSize: "34px", fontWeight: "400", color: c.primary, margin: "0 0 12px 0" }}>
                  {couple}
                </h1>
                <p style={{ fontSize: "13px", color: c.muted, fontStyle: "italic", margin: "0 0 20px 0", lineHeight: "1.6" }}>
                  &ldquo;{config.quote}&rdquo;
                </p>

                {/* Real Monthly Calendar highlighting the wedding day */}
                <MiniWeddingCalendar dateStr={weddingDateStr} primary={c.primary} accent={c.accent} accentText={c.accentText} border={c.border} softBg={c.softBg} />

                {config.showCountdown && (
                  <div style={{ background: c.primary, color: "#fff", borderRadius: "14px", padding: "16px 12px", marginTop: "16px" }}>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "6px" }}>
                      <CountdownUnit val={timeLeft.days} label="NGÀY" accent={c.accent} />
                      <CountdownUnit val={timeLeft.hours} label="GIỜ" accent={c.accent} />
                      <CountdownUnit val={timeLeft.minutes} label="PHÚT" accent={c.accent} />
                      <CountdownUnit val={timeLeft.seconds} label="GIÂY" accent={c.accent} />
                    </div>
                  </div>
                )}
              </div>
            </section>
          ) : theme.layout === "cinematic" ? (
            <section style={{ padding: "0 0 32px 0", textAlign: "center", background: c.cardBg }}>
              {/* Film Strip Top */}
              <div style={{ height: "20px", background: `repeating-linear-gradient(90deg, ${c.primary} 0 18px, ${c.accent} 18px 26px)` }} />
              <div style={{ padding: "36px 24px 20px 24px", borderLeft: `8px dashed ${c.border}`, borderRight: `8px dashed ${c.border}` }}>
                <div style={{ fontSize: "11px", letterSpacing: "4px", textTransform: "uppercase", color: c.muted, marginBottom: "8px" }}>
                  OUR LOVE BEGINS · CINEMA EDITION
                </div>
                <div style={{ fontSize: "42px", marginBottom: "10px" }}>{theme.motifs}</div>
                <h1 style={{ fontFamily: "var(--font-serif, Georgia, serif)", fontSize: "38px", fontStyle: "italic", fontWeight: "400", color: c.primary, margin: "0 0 12px 0" }}>
                  {couple}
                </h1>
                <p style={{ fontSize: "14px", color: c.muted, fontStyle: "italic", maxWidth: "430px", margin: "0 auto 24px auto", lineHeight: "1.6" }}>
                  &ldquo;{config.quote}&rdquo;
                </p>
                {config.showCountdown && (
                  <div style={{ background: c.primary, color: "#fff", borderRadius: "10px", padding: "20px 16px", margin: "0 auto", maxWidth: "460px" }}>
                    <div style={{ fontSize: "11px", letterSpacing: "3px", textTransform: "uppercase", color: c.accent, marginBottom: "12px" }}>
                      NOW SHOWING · {shortDate(weddingDateStr)}
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px" }}>
                      <CountdownUnit val={timeLeft.days} label="NGÀY" accent={c.accent} />
                      <CountdownUnit val={timeLeft.hours} label="GIỜ" accent={c.accent} />
                      <CountdownUnit val={timeLeft.minutes} label="PHÚT" accent={c.accent} />
                      <CountdownUnit val={timeLeft.seconds} label="GIÂY" accent={c.accent} />
                    </div>
                  </div>
                )}
              </div>
              <div style={{ height: "14px", background: `repeating-linear-gradient(90deg, ${c.primary} 0 18px, ${c.accent} 18px 26px)`, opacity: 0.65 }} />
            </section>
          ) : theme.layout === "luxury-monogram" ? (
            <section style={{ padding: "40px 24px 36px 24px", textAlign: "center", background: c.cardBg, border: `1px solid ${c.primary}`, outline: `4px solid ${c.accent}`, outlineOffset: "-10px" }}>
              <div
                style={{
                  width: "76px",
                  height: "76px",
                  borderRadius: "50%",
                  background: c.primary,
                  color: c.accent,
                  border: `2px solid ${c.accent}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: "Georgia, serif",
                  fontSize: "22px",
                  fontWeight: "700",
                  margin: "0 auto 16px auto",
                }}
              >
                {couple.split("&").map(s => s.trim().charAt(0).toUpperCase()).join(" & ")}
              </div>
              <div style={{ fontSize: "11px", letterSpacing: "3.5px", textTransform: "uppercase", color: c.muted, marginBottom: "8px" }}>
                {config.titleLabel}
              </div>
              <h1 style={{ fontFamily: "Georgia, serif", fontSize: "38px", fontWeight: "400", color: c.primary, margin: "0 0 10px 0" }}>
                {couple}
              </h1>
              <p style={{ fontSize: "14px", color: c.muted, fontStyle: "italic", maxWidth: "430px", margin: "0 auto 20px auto", lineHeight: "1.6" }}>
                &ldquo;{config.quote}&rdquo;
              </p>
              {/* Dresscode Box */}
              <div style={{ display: "inline-flex", alignItems: "center", gap: "10px", padding: "8px 18px", borderRadius: "999px", border: `1px solid ${c.border}`, background: c.softBg, marginBottom: "22px", fontSize: "12px", color: c.text }}>
                <strong>DRESSCODE:</strong>
                <span style={{ width: "14px", height: "14px", borderRadius: "50%", background: c.primary, display: "inline-block" }} />
                <span style={{ width: "14px", height: "14px", borderRadius: "50%", background: c.accent, display: "inline-block" }} />
                <span style={{ width: "14px", height: "14px", borderRadius: "50%", background: "#ffffff", border: "1px solid #d1d5db", display: "inline-block" }} />
                <span>Trang phục lịch sự</span>
              </div>
              {config.showCountdown && (
                <div style={{ background: c.primary, color: "#fff", padding: "20px 16px", margin: "0 auto", maxWidth: "460px", border: `1px solid ${c.accent}` }}>
                  <div style={{ fontSize: "11px", letterSpacing: "3px", textTransform: "uppercase", color: c.accent, marginBottom: "12px" }}>
                    SAVE THE DATE · {shortDate(weddingDateStr)}
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px" }}>
                    <CountdownUnit val={timeLeft.days} label="NGÀY" accent={c.accent} />
                    <CountdownUnit val={timeLeft.hours} label="GIỜ" accent={c.accent} />
                    <CountdownUnit val={timeLeft.minutes} label="PHÚT" accent={c.accent} />
                    <CountdownUnit val={timeLeft.seconds} label="GIÂY" accent={c.accent} />
                  </div>
                </div>
              )}
            </section>
          ) : theme.layout === "love-letter" ? (
            <section style={{ padding: "36px 24px", background: `repeating-linear-gradient(transparent, transparent 28px, ${c.border} 28px, ${c.border} 29px), ${c.cardBg}`, borderBottom: `2px dashed ${c.border}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "18px" }}>
                <div style={{ textAlign: "left" }}>
                  <span style={{ fontSize: "11px", color: c.muted, textTransform: "uppercase", letterSpacing: "1.5px" }}>THƯ MỜI HỶ SỰ</span>
                  <div style={{ fontSize: "16px", fontWeight: "700", color: c.primary, marginTop: "2px" }}>
                    Kính gửi: {guestName || "Quý khách & Gia đình"}
                  </div>
                </div>
                <div style={{ border: `2px dashed ${c.primary}`, padding: "6px 10px", fontSize: "10px", fontWeight: "700", color: c.primary, transform: "rotate(4deg)", background: c.softBg }}>
                  LOVE POST<br />{shortDate(weddingDateStr)}
                </div>
              </div>
              <div style={{ textAlign: "center", padding: "12px 0 20px 0" }}>
                <div style={{ fontFamily: "Georgia, serif", fontStyle: "italic", fontSize: "18px", color: c.muted, marginBottom: "6px" }}>
                  {theme.handwriting || "Dear Beloved,"}
                </div>
                <h1 style={{ fontFamily: "Georgia, serif", fontSize: "36px", fontWeight: "400", color: c.primary, margin: "0 0 12px 0" }}>
                  {couple}
                </h1>
                <p style={{ fontSize: "14px", color: c.text, fontStyle: "italic", maxWidth: "430px", margin: "0 auto", lineHeight: "1.7" }}>
                  &ldquo;{config.quote}&rdquo;
                </p>
              </div>
              {config.showCountdown && (
                <div style={{ background: c.primary, color: "#fff", borderRadius: "10px", padding: "16px", margin: "12px auto 0 auto", maxWidth: "440px" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px" }}>
                    <CountdownUnit val={timeLeft.days} label="NGÀY" accent={c.accent} />
                    <CountdownUnit val={timeLeft.hours} label="GIỜ" accent={c.accent} />
                    <CountdownUnit val={timeLeft.minutes} label="PHÚT" accent={c.accent} />
                    <CountdownUnit val={timeLeft.seconds} label="GIÂY" accent={c.accent} />
                  </div>
                </div>
              )}
            </section>
          ) : theme.layout === "chibi-cute" ? (
            <section style={{ padding: "36px 24px", textAlign: "center", background: c.softBg, border: `3px dashed ${c.primary}`, borderRadius: "24px", margin: "12px" }}>
              <div style={{ display: "inline-block", background: c.accent, color: c.accentText, fontSize: "12px", fontWeight: "700", padding: "6px 16px", borderRadius: "999px", marginBottom: "14px" }}>
                💬 {theme.handwriting || "Yay! We're Getting Married!"}
              </div>
              <div style={{ fontSize: "52px", margin: "6px 0 10px 0" }}>👰🏻‍♀️ {theme.motifs} 🤵🏻</div>
              <h1 style={{ fontSize: "34px", fontWeight: "800", color: c.primary, margin: "0 0 8px 0" }}>
                {couple}
              </h1>
              {guestName && (
                <div style={{ display: "inline-block", background: "#fff", border: `1px solid ${c.border}`, padding: "6px 14px", borderRadius: "12px", fontSize: "13px", fontWeight: "600", color: c.primary, marginBottom: "12px" }}>
                  💌 Thân mời: {guestName}
                </div>
              )}
              <p style={{ fontSize: "14px", color: c.muted, maxWidth: "420px", margin: "0 auto 20px auto", lineHeight: "1.6" }}>
                &ldquo;{config.quote}&rdquo;
              </p>
              {config.showCountdown && (
                <div style={{ background: c.primary, color: "#fff", borderRadius: "18px", padding: "18px 14px", margin: "0 auto", maxWidth: "440px" }}>
                  <div style={{ fontSize: "11px", letterSpacing: "2px", color: c.accent, marginBottom: "10px", fontWeight: "700" }}>
                    CÙNG ĐẾM NGƯỢC NHÉ! · {shortDate(weddingDateStr)}
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px" }}>
                    <CountdownUnit val={timeLeft.days} label="NGÀY" accent={c.accent} />
                    <CountdownUnit val={timeLeft.hours} label="GIỜ" accent={c.accent} />
                    <CountdownUnit val={timeLeft.minutes} label="PHÚT" accent={c.accent} />
                    <CountdownUnit val={timeLeft.seconds} label="GIÂY" accent={c.accent} />
                  </div>
                </div>
              )}
            </section>
          ) : (
            <section style={{ padding: "48px 24px 36px 24px", textAlign: "center", background: `linear-gradient(180deg, ${c.softBg} 0%, ${c.cardBg} 100%)`, border: `3px double ${c.primary}`, margin: "8px" }}>
              <div style={{ display: "inline-block", padding: "4px 16px", borderRadius: "20px", background: c.accent, color: c.accentText, fontSize: "11px", fontWeight: "700", letterSpacing: "2px", textTransform: "uppercase", marginBottom: "16px" }}>
                {config.titleLabel}
              </div>

              <div style={{ fontSize: "52px", color: c.primary, lineHeight: 1, marginBottom: "12px" }}>{theme.motifs}</div>
              {theme.handwriting && (
                <div style={{ fontFamily: "Georgia, serif", fontStyle: "italic", fontSize: "16px", color: c.primary, marginBottom: "4px" }}>
                  {theme.handwriting}
                </div>
              )}

              <h1 style={{ fontFamily: "var(--font-serif, Georgia, serif)", fontSize: "36px", fontWeight: "400", color: c.primary, margin: "0 0 10px 0" }}>
                {couple}
              </h1>
              {guestName && (
                <div style={{ fontSize: "14px", fontWeight: "600", color: c.primary, marginBottom: "10px" }}>
                  Trân trọng kính mời: {guestName}
                </div>
              )}

              <p style={{ fontSize: "14px", color: c.muted, fontStyle: "italic", maxWidth: "440px", margin: "0 auto 24px auto", lineHeight: "1.6" }}>
                &ldquo;{config.quote}&rdquo;
              </p>

              {config.showCountdown && (
                <div style={{ background: c.primary, color: "#fff", borderRadius: "14px", padding: "20px 16px", margin: "0 auto", maxWidth: "460px", boxShadow: "0 8px 24px rgba(0, 0, 0, 0.12)" }}>
                  <div style={{ fontSize: "11px", letterSpacing: "3px", textTransform: "uppercase", color: c.accent, marginBottom: "12px" }}>
                    ĐẾM NGƯỢC ĐẾN NGÀY CHUNG ĐÔI
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px" }}>
                    <CountdownUnit val={timeLeft.days} label="NGÀY" accent={c.accent} />
                    <CountdownUnit val={timeLeft.hours} label="GIỜ" accent={c.accent} />
                    <CountdownUnit val={timeLeft.minutes} label="PHÚT" accent={c.accent} />
                    <CountdownUnit val={timeLeft.seconds} label="GIÂY" accent={c.accent} />
                  </div>
                  <div style={{ marginTop: "14px", fontSize: "13px", color: c.accent }}>
                    {shortDate(weddingDateStr)} · {venue?.time || "11:30 Trưa"}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* BODY SECTIONS: COMPLETELY DISTINCT LAYOUTS PER THEME ARCHITECTURE */}
          {theme.layout === "glassmorphism" ? (
            <section
              style={{
                padding: "28px 20px",
                backgroundImage: `linear-gradient(180deg, ${c.primaryDark}b3 0%, ${c.primary}d9 100%), url(${getThemeCoverPhoto(config.theme, config.customCoverPhoto)})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                display: "flex",
                flexDirection: "column",
                gap: "18px",
              }}
            >
              {/* Frosted Glass Card: Hai họ */}
              <div style={{ background: "rgba(255,255,255,0.82)", backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)", borderRadius: "18px", padding: "22px 18px", border: "1px solid rgba(255,255,255,0.7)", boxShadow: "0 10px 30px rgba(0,0,0,0.15)" }}>
                <div style={{ textAlign: "center", fontSize: "11px", letterSpacing: "2.5px", fontWeight: "700", color: c.primary, marginBottom: "14px" }}>
                  GIA ĐÌNH HAI HỌ
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", textAlign: "center" }}>
                  <div>
                    <div style={{ fontSize: "10px", fontWeight: "700", color: "#0369a1" }}>NHÀ TRAI</div>
                    <strong style={{ fontSize: "15px", display: "block", margin: "4px 0" }}>{config.groomName}</strong>
                    <div style={{ fontSize: "11.5px", color: c.muted }}>Ông {config.groomFather}<br />Bà {config.groomMother}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: "10px", fontWeight: "700", color: "#be185d" }}>NHÀ GÁI</div>
                    <strong style={{ fontSize: "15px", display: "block", margin: "4px 0" }}>{config.brideName}</strong>
                    <div style={{ fontSize: "11.5px", color: c.muted }}>Ông {config.brideFather}<br />Bà {config.brideMother}</div>
                  </div>
                </div>
              </div>

              {/* Frosted Glass Card: Timeline & Venue */}
              <div style={{ background: "rgba(255,255,255,0.82)", backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)", borderRadius: "18px", padding: "22px 18px", border: "1px solid rgba(255,255,255,0.7)", boxShadow: "0 10px 30px rgba(0,0,0,0.15)" }}>
                <div style={{ textAlign: "center", fontSize: "11px", letterSpacing: "2.5px", fontWeight: "700", color: c.primary, marginBottom: "14px" }}>
                  LỊCH TRÌNH &amp; ĐỊA ĐIỂM
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "16px" }}>
                  {(config.timeline || []).map((item, idx) => (
                    <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", borderRadius: "10px", background: "rgba(255,255,255,0.65)", fontSize: "12.5px" }}>
                      <span>{item.icon} <strong>{item.title}</strong></span>
                      <span style={{ fontWeight: "700", color: c.primary }}>{item.time}</span>
                    </div>
                  ))}
                </div>
                <div style={{ textAlign: "center", paddingTop: "10px", borderTop: "1px solid rgba(0,0,0,0.08)" }}>
                  <strong style={{ fontSize: "15px", color: c.primary }}>{venue?.name}</strong>
                  <div style={{ fontSize: "12px", color: c.muted, margin: "2px 0 10px 0" }}>{venue?.address}</div>
                  <div style={{ display: "flex", gap: "8px", justifyContent: "center", flexWrap: "wrap" }}>
                    <a href={venue?.mapLink && venue.mapLink !== "https://maps.google.com" ? venue.mapLink : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${venue?.name} ${venue?.address}`)}`} target="_blank" rel="noreferrer" className="btn" style={{ textDecoration: "none", fontSize: "12px", padding: "8px 14px", background: c.primary, color: "#fff", border: "none" }}>
                      🗺️ Google Maps
                    </a>
                    <a href={calendarLink} target="_blank" rel="noreferrer" className="btn secondary" style={{ textDecoration: "none", fontSize: "12px", padding: "8px 14px" }}>
                      📅 Lưu lịch
                    </a>
                  </div>
                </div>
              </div>
            </section>
          ) : theme.layout === "newspaper" ? (
            <>
              {/* NEWSPAPER: 2-Column Families & Venue */}
              <section style={{ padding: "28px 24px", background: c.cardBg, borderBottom: `2px solid ${c.primary}`, fontFamily: "Georgia, 'Times New Roman', serif" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "18px", borderBottom: `1px solid ${c.border}`, paddingBottom: "20px", marginBottom: "20px" }}>
                  <div style={{ borderRight: `1px solid ${c.border}`, paddingRight: "14px" }}>
                    <div style={{ fontSize: "10px", fontWeight: "700", letterSpacing: "2px", color: c.primary, marginBottom: "6px" }}>ĐẠI DIỆN NHÀ TRAI</div>
                    <strong style={{ fontSize: "16px", display: "block", marginBottom: "4px" }}>{config.groomName}</strong>
                    <div style={{ fontSize: "12px", color: c.muted, lineHeight: "1.6" }}>
                      {config.groomRole} · Ông {config.groomFather} &amp; Bà {config.groomMother}<br />
                      <em>{config.groomAddress}</em>
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: "10px", fontWeight: "700", letterSpacing: "2px", color: c.primary, marginBottom: "6px" }}>ĐẠI DIỆN NHÀ GÁI</div>
                    <strong style={{ fontSize: "16px", display: "block", marginBottom: "4px" }}>{config.brideName}</strong>
                    <div style={{ fontSize: "12px", color: c.muted, lineHeight: "1.6" }}>
                      {config.brideRole} · Ông {config.brideFather} &amp; Bà {config.brideMother}<br />
                      <em>{config.brideAddress}</em>
                    </div>
                  </div>
                </div>

                {/* Program Index (Dotted Leader) */}
                <div style={{ marginBottom: "22px" }}>
                  <div style={{ fontSize: "11px", fontWeight: "700", letterSpacing: "2px", textTransform: "uppercase", color: c.primary, marginBottom: "10px" }}>
                    CHƯƠNG TRÌNH HÔN LỄ (PROGRAM)
                  </div>
                  {(config.timeline || []).map((item, idx) => (
                    <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "7px 0", borderBottom: `1px dotted ${c.border}`, fontSize: "13px" }}>
                      <span><strong>{item.title}</strong> <span style={{ color: c.muted, fontSize: "11px" }}>— {item.location}</span></span>
                      <strong style={{ color: c.primary }}>{item.time}</strong>
                    </div>
                  ))}
                </div>

                {/* Newspaper Classified Box for Venue */}
                <div style={{ border: `2px solid ${c.primary}`, padding: "16px", background: c.softBg, textAlign: "center" }}>
                  <div style={{ fontSize: "10px", fontWeight: "700", letterSpacing: "2px", marginBottom: "4px" }}>THÔNG BÁO ĐỊA ĐIỂM</div>
                  <strong style={{ fontSize: "17px", color: c.primaryDark }}>{venue?.name}</strong>
                  <p style={{ fontSize: "12.5px", color: c.muted, margin: "4px 0 12px 0" }}>{venue?.address}</p>
                  <div style={{ display: "flex", gap: "8px", justifyContent: "center", flexWrap: "wrap" }}>
                    <a href={venue?.mapLink && venue.mapLink !== "https://maps.google.com" ? venue.mapLink : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${venue?.name} ${venue?.address}`)}`} target="_blank" rel="noreferrer" style={{ border: `1.5px solid ${c.primary}`, color: c.primary, padding: "6px 14px", fontSize: "12px", fontWeight: "700", textDecoration: "none" }}>
                      XEM BẢN ĐỒ →
                    </a>
                    <a href={calendarLink} target="_blank" rel="noreferrer" style={{ background: c.primary, color: "#fff", padding: "6px 14px", fontSize: "12px", fontWeight: "700", textDecoration: "none" }}>
                      LƯU LỊCH
                    </a>
                  </div>
                </div>
              </section>

              {/* Newspaper Photojournalism Grid */}
              <section style={{ padding: "28px 24px", background: c.cardBg, fontFamily: "Georgia, 'Times New Roman', serif" }}>
                <div style={{ fontSize: "11px", fontWeight: "700", letterSpacing: "2px", marginBottom: "12px", borderBottom: `1px solid ${c.primary}`, paddingBottom: "4px" }}>
                  PHÓNG SỰ ẢNH · PHOTO JOURNAL
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px" }}>
                  {galleryPhotos.map((item, idx) => (
                    <div key={idx} onClick={() => setActivePhoto(idx)} style={{ border: `1px solid ${c.primary}`, padding: "8px", background: activePhoto === idx ? c.softBg : "#fff", cursor: "pointer", textAlign: "center" }}>
                      <div style={{ height: "76px", background: item.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "26px", marginBottom: "6px", filter: "grayscale(35%)" }}>{item.icon}</div>
                      <div style={{ fontSize: "10px", fontWeight: "700" }}>FIG. 0{idx + 1}</div>
                      <div style={{ fontSize: "10.5px", color: c.muted }}>{item.title}</div>
                    </div>
                  ))}
                </div>
              </section>
            </>
          ) : theme.layout === "cinematic" ? (
            <>
              {/* CINEMATIC: Film-strip Gallery FIRST! */}
              <section style={{ padding: "24px", background: "#18181b", color: "#fff" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "10px", letterSpacing: "2px", color: c.accent, marginBottom: "12px" }}>
                  <span>REEL 01 · PRE-WEDDING SCENES</span>
                  <span>35MM FILM</span>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px" }}>
                  {galleryPhotos.map((item, idx) => (
                    <div key={idx} onClick={() => setActivePhoto(idx)} style={{ background: "#27272a", borderRadius: "6px", padding: "10px 8px", border: activePhoto === idx ? `2px solid ${c.accent}` : "1px solid #3f3f46", textAlign: "center", cursor: "pointer" }}>
                      <div style={{ fontSize: "24px", marginBottom: "4px" }}>{item.icon}</div>
                      <div style={{ fontSize: "10px", color: c.accent, fontWeight: "700" }}>SCENE 0{idx + 1}</div>
                      <div style={{ fontSize: "11px", color: "#e4e4e7", marginTop: "2px" }}>{item.title}</div>
                    </div>
                  ))}
                </div>
              </section>

              {/* CINEMATIC: Cinema Ticket for Venue & Showtimes */}
              <section style={{ padding: "32px 24px", background: c.softBg }}>
                <div style={{ background: c.cardBg, borderRadius: "16px", border: `2px solid ${c.primary}`, overflow: "hidden", boxShadow: "0 10px 25px rgba(0,0,0,0.08)" }}>
                  <div style={{ background: c.primary, color: "#fff", padding: "12px 18px", display: "flex", justifyContent: "space-between", fontSize: "11px", letterSpacing: "2px", fontWeight: "700" }}>
                    <span>🎟️ WEDDING TICKET · ADMIT TWO</span>
                    <span>{shortDate(weddingDateStr)}</span>
                  </div>
                  <div style={{ padding: "20px", borderBottom: `2px dashed ${c.border}`, textAlign: "center" }}>
                    <h3 style={{ margin: "0 0 4px 0", fontSize: "19px", color: c.primary }}>{venue?.name}</h3>
                    <p style={{ margin: "0 0 14px 0", fontSize: "13px", color: c.muted }}>{venue?.address}</p>
                    <div style={{ display: "flex", gap: "8px", justifyContent: "center", flexWrap: "wrap" }}>
                      <a href={venue?.mapLink && venue.mapLink !== "https://maps.google.com" ? venue.mapLink : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${venue?.name} ${venue?.address}`)}`} target="_blank" rel="noreferrer" className="btn" style={{ textDecoration: "none", fontSize: "12px", padding: "8px 14px", background: c.primary, color: "#fff", border: "none" }}>
                        🗺️ Chỉ đường
                      </a>
                      <a href={calendarLink} target="_blank" rel="noreferrer" className="btn secondary" style={{ textDecoration: "none", fontSize: "12px", padding: "8px 14px" }}>
                        📅 Lưu lịch chiếu
                      </a>
                    </div>
                  </div>
                  <div style={{ padding: "16px 20px" }}>
                    <div style={{ fontSize: "10px", letterSpacing: "2px", color: c.muted, fontWeight: "700", marginBottom: "10px" }}>SHOWTIME RUNDOWN</div>
                    {(config.timeline || []).map((item, idx) => (
                      <div key={idx} style={{ display: "flex", gap: "12px", alignItems: "center", padding: "6px 0", fontSize: "13px" }}>
                        <span style={{ background: c.primary, color: "#fff", padding: "2px 8px", borderRadius: "4px", fontSize: "11px", fontWeight: "700", fontFamily: "monospace" }}>{item.time}</span>
                        <strong style={{ color: c.text }}>{item.title}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* CINEMATIC: Movie Credits for Families */}
              <section style={{ padding: "28px 24px", textAlign: "center", background: c.cardBg, borderTop: `1px solid ${c.border}` }}>
                <div style={{ fontSize: "10px", letterSpacing: "3px", color: c.muted, marginBottom: "14px" }}>STARRING &amp; FAMILY CREDITS</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", fontSize: "13px" }}>
                  <div>
                    <div style={{ fontSize: "10px", color: c.primary, fontWeight: "700" }}>GROOM &amp; PARENTS</div>
                    <strong style={{ fontSize: "15px" }}>{config.groomName}</strong>
                    <div style={{ fontSize: "12px", color: c.muted }}>Ông {config.groomFather} · Bà {config.groomMother}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: "10px", color: c.primary, fontWeight: "700" }}>BRIDE &amp; PARENTS</div>
                    <strong style={{ fontSize: "15px" }}>{config.brideName}</strong>
                    <div style={{ fontSize: "12px", color: c.muted }}>Ông {config.brideFather} · Bà {config.brideMother}</div>
                  </div>
                </div>
              </section>
            </>
          ) : theme.layout === "arch-calendar" ? (
            <>
              {/* KOREAN ARCH: Minimalist Open Families (no heavy cards, clean vertical divider) */}
              <section style={{ padding: "32px 24px", textAlign: "center", background: c.cardBg, borderTop: `1px solid ${c.border}` }}>
                <p style={{ fontSize: "13px", color: c.muted, margin: "0 0 20px 0" }}>{config.greeting}</p>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1px 1fr", gap: "12px", alignItems: "center", maxWidth: "460px", margin: "0 auto" }}>
                  <div>
                    <div style={{ fontSize: "11px", color: c.primary, fontWeight: "700", letterSpacing: "1px" }}>NHÀ TRAI</div>
                    <div style={{ fontSize: "16px", fontWeight: "600", margin: "4px 0" }}>{config.groomName}</div>
                    <div style={{ fontSize: "11.5px", color: c.muted }}>Ông {config.groomFather}<br />Bà {config.groomMother}</div>
                  </div>
                  <div style={{ height: "64px", background: c.border }} />
                  <div>
                    <div style={{ fontSize: "11px", color: c.primary, fontWeight: "700", letterSpacing: "1px" }}>NHÀ GÁI</div>
                    <div style={{ fontSize: "16px", fontWeight: "600", margin: "4px 0" }}>{config.brideName}</div>
                    <div style={{ fontSize: "11.5px", color: c.muted }}>Ông {config.brideFather}<br />Bà {config.brideMother}</div>
                  </div>
                </div>
              </section>

              {/* KOREAN ARCH: Vertical Stepper Timeline */}
              <section style={{ padding: "32px 24px", background: c.softBg, borderTop: `1px solid ${c.border}` }}>
                <h2 style={{ textAlign: "center", fontSize: "12px", letterSpacing: "3px", color: c.primary, margin: "0 0 22px 0" }}>WEDDING TIMELINE</h2>
                <div style={{ maxWidth: "440px", margin: "0 auto", borderLeft: `2px solid ${c.primary}`, paddingLeft: "20px", display: "flex", flexDirection: "column", gap: "18px" }}>
                  {(config.timeline || []).map((item, idx) => (
                    <div key={idx} style={{ position: "relative" }}>
                      <span style={{ position: "absolute", left: "-27px", top: "4px", width: "12px", height: "12px", borderRadius: "50%", background: item.highlight ? c.primary : c.cardBg, border: `2px solid ${c.primary}` }} />
                      <div style={{ fontSize: "12px", fontWeight: "700", color: c.primary }}>{item.time} · {item.location}</div>
                      <strong style={{ fontSize: "15px", color: c.text }}>{item.title}</strong>
                      <div style={{ fontSize: "12px", color: c.muted }}>{item.desc}</div>
                    </div>
                  ))}
                </div>
              </section>

              {/* KOREAN ARCH: Tilted Polaroid Gallery & Venue */}
              <section style={{ padding: "32px 24px", background: c.cardBg, textAlign: "center" }}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px", marginBottom: "28px" }}>
                  {galleryPhotos.map((item, idx) => (
                    <div key={idx} onClick={() => setActivePhoto(idx)} style={{ background: "#fff", padding: "8px 8px 16px 8px", border: `1px solid ${c.border}`, boxShadow: "0 6px 14px rgba(0,0,0,0.06)", transform: idx === 0 ? "rotate(-2.5deg)" : idx === 2 ? "rotate(2.5deg)" : "none", cursor: "pointer" }}>
                      <div style={{ height: "74px", background: item.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "24px", marginBottom: "6px" }}>{item.icon}</div>
                      <div style={{ fontSize: "10px", fontStyle: "italic", color: c.muted }}>{item.title}</div>
                    </div>
                  ))}
                </div>
                <div style={{ padding: "20px", borderRadius: "16px", background: c.softBg, border: `1px solid ${c.border}` }}>
                  <strong style={{ fontSize: "17px", color: c.primary }}>{venue?.name}</strong>
                  <p style={{ fontSize: "13px", color: c.muted, margin: "4px 0 14px 0" }}>{venue?.address}</p>
                  <div style={{ display: "flex", gap: "8px", justifyContent: "center", flexWrap: "wrap" }}>
                    <a href={venue?.mapLink && venue.mapLink !== "https://maps.google.com" ? venue.mapLink : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${venue?.name} ${venue?.address}`)}`} target="_blank" rel="noreferrer" className="btn" style={{ textDecoration: "none", fontSize: "12px", padding: "8px 14px", background: c.primary, color: "#fff", border: "none" }}>🗺️ Google Maps</a>
                    <a href={calendarLink} target="_blank" rel="noreferrer" className="btn secondary" style={{ textDecoration: "none", fontSize: "12px", padding: "8px 14px" }}>📅 Lưu lịch</a>
                  </div>
                </div>
              </section>
            </>
          ) : theme.layout === "chibi-cute" ? (
            <>
              {/* CHIBI COMIC: Speech Bubble Dialogs */}
              <section style={{ padding: "28px 20px", background: c.cardBg }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "14px", maxWidth: "460px", margin: "0 auto" }}>
                  <div style={{ alignSelf: "flex-start", maxWidth: "85%", background: c.softBg, border: `2px solid ${c.primary}`, borderRadius: "18px 18px 18px 4px", padding: "12px 16px" }}>
                    <div style={{ fontSize: "11px", fontWeight: "700", color: c.primary }}>🤵🏻 Chú rể {config.groomName} nói:</div>
                    <div style={{ fontSize: "13px", color: c.text, marginTop: "4px" }}>
                      &ldquo;Con là {config.groomRole} của ông {config.groomFather} &amp; bà {config.groomMother}. Mời mọi người tới chung vui cùng tụi mình nhé!&rdquo;
                    </div>
                  </div>
                  <div style={{ alignSelf: "flex-end", maxWidth: "85%", background: c.accent, border: `2px solid ${c.primary}`, borderRadius: "18px 18px 4px 18px", padding: "12px 16px" }}>
                    <div style={{ fontSize: "11px", fontWeight: "700", color: c.accentText }}>👰🏻‍♀️ Cô dâu {config.brideName} nói:</div>
                    <div style={{ fontSize: "13px", color: c.accentText, marginTop: "4px" }}>
                      &ldquo;Còn em là {config.brideRole} của ông {config.brideFather} &amp; bà {config.brideMother}. Hẹn gặp cả nhà lúc {venue?.time || "11:30"} tại {venue?.name}!&rdquo;
                    </div>
                  </div>
                </div>
              </section>

              {/* CHIBI COMIC: Numbered Comic Panels for Timeline */}
              <section style={{ padding: "28px 20px", background: c.softBg, borderTop: `2px dashed ${c.border}` }}>
                <h3 style={{ textAlign: "center", fontSize: "15px", fontWeight: "800", color: c.primary, margin: "0 0 16px 0" }}>
                  🎈 LỊCH TRÌNH NGÀY CƯỚI VUI NHỘN
                </h3>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                  {(config.timeline || []).map((item, idx) => (
                    <div key={idx} style={{ background: "#fff", border: `2px solid ${c.primary}`, borderRadius: "14px", padding: "12px", boxShadow: `3px 3px 0 ${c.primary}` }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", fontWeight: "800", color: c.primary }}>
                        <span>#{idx + 1}</span>
                        <span>{item.time}</span>
                      </div>
                      <div style={{ fontSize: "20px", margin: "4px 0" }}>{item.icon}</div>
                      <strong style={{ fontSize: "13px", display: "block" }}>{item.title}</strong>
                      <span style={{ fontSize: "11px", color: c.muted }}>{item.location}</span>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: "20px", textAlign: "center" }}>
                  <a href={venue?.mapLink && venue.mapLink !== "https://maps.google.com" ? venue.mapLink : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${venue?.name} ${venue?.address}`)}`} target="_blank" rel="noreferrer" className="btn" style={{ textDecoration: "none", fontSize: "13px", background: c.primary, color: "#fff", border: "none", borderRadius: "999px" }}>
                    📍 Dẫn đường tới {venue?.name}
                  </a>
                </div>
              </section>
            </>
          ) : theme.layout === "love-letter" ? (
            <>
              {/* LOVE LETTER: Continuous Handwritten Letter Body on Ruled Paper */}
              <section style={{ padding: "32px 28px", background: `repeating-linear-gradient(transparent, transparent 28px, ${c.border} 28px, ${c.border} 29px), ${c.cardBg}`, fontFamily: "Georgia, serif", lineHeight: "29px" }}>
                <p style={{ margin: "0 0 20px 0", fontSize: "15px", color: c.text }}>
                  {config.greeting}. Gia đình ông <strong>{config.groomFather}</strong> – bà <strong>{config.groomMother}</strong> (nhà trai) cùng gia đình ông <strong>{config.brideFather}</strong> – bà <strong>{config.brideMother}</strong> (nhà gái) trân trọng báo tin lễ thành hôn của hai con chúng tôi: <strong>{config.groomName}</strong> &amp; <strong>{config.brideName}</strong>.
                </p>
                <p style={{ margin: "0 0 20px 0", fontSize: "15px", color: c.text }}>
                  Hôn lễ được cử hành vào ngày <strong>{shortDate(weddingDateStr)}</strong> tại <strong>{venue?.name}</strong> ({venue?.address}).
                </p>
                <div style={{ background: c.softBg, border: `1px dashed ${c.primary}`, borderRadius: "10px", padding: "14px 16px", lineHeight: "1.6", marginBottom: "18px" }}>
                  <strong style={{ fontSize: "12px", color: c.primary, display: "block", marginBottom: "6px" }}>⏰ MỐC THỜI GIAN TRONG NGÀY:</strong>
                  {(config.timeline || []).map((item, idx) => (
                    <div key={idx} style={{ fontSize: "13px", color: c.text }}>
                      • <strong>{item.time}</strong> — {item.title} ({item.location})
                    </div>
                  ))}
                </div>
                <div style={{ textAlign: "right", fontStyle: "italic", color: c.primary, fontSize: "16px" }}>
                  Trân trọng,<br /><strong>{couple}</strong> ✒️
                </div>
                <div style={{ display: "flex", gap: "8px", justifyContent: "center", marginTop: "18px", lineHeight: "normal" }}>
                  <a href={venue?.mapLink && venue.mapLink !== "https://maps.google.com" ? venue.mapLink : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${venue?.name} ${venue?.address}`)}`} target="_blank" rel="noreferrer" className="btn" style={{ textDecoration: "none", fontSize: "12px", background: c.primary, color: "#fff", border: "none" }}>🗺️ Xem bản đồ</a>
                  <a href={calendarLink} target="_blank" rel="noreferrer" className="btn secondary" style={{ textDecoration: "none", fontSize: "12px" }}>📅 Lưu lịch</a>
                </div>
              </section>
            </>
          ) : (
            /* TRADITIONAL & LUXURY MONOGRAM: Structured Ceremonial Layout */
            <>
              <section style={{ padding: "36px 24px", borderTop: `1px solid ${c.border}`, borderBottom: `1px solid ${c.border}`, background: c.softBg }}>
                <h2 style={{ textAlign: "center", fontSize: "13px", letterSpacing: "3px", textTransform: "uppercase", color: c.primary, margin: "0 0 8px 0" }}>
                  ĐẠI DIỆN HAI BÊN GIA ĐÌNH
                </h2>
                <p style={{ textAlign: "center", fontSize: "13px", color: c.muted, margin: "0 0 24px 0" }}>
                  {config.greeting}
                </p>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                  <div style={{ background: c.cardBg, padding: "20px 14px", borderRadius: "12px", border: `1px solid ${c.border}`, textAlign: "center" }}>
                    <span style={{ fontSize: "11px", fontWeight: "700", color: "#0369a1", background: "#e0f2fe", padding: "3px 10px", borderRadius: "12px", textTransform: "uppercase" }}>NHÀ TRAI</span>
                    <h3 style={{ fontSize: "16px", margin: "14px 0 4px 0", color: c.text }}>{config.groomName}</h3>
                    <p style={{ fontSize: "12px", color: c.primary, fontWeight: "600", margin: "0 0 12px 0" }}>{config.groomRole}</p>
                    <div style={{ fontSize: "12px", color: c.muted, lineHeight: "1.6", borderTop: `1px dashed ${c.border}`, paddingTop: "8px" }}>
                      Ông: <strong>{config.groomFather}</strong><br />
                      Bà: <strong>{config.groomMother}</strong><br />
                      <span style={{ fontSize: "11px" }}>{config.groomAddress}</span>
                    </div>
                  </div>
                  <div style={{ background: c.cardBg, padding: "20px 14px", borderRadius: "12px", border: `1px solid ${c.border}`, textAlign: "center" }}>
                    <span style={{ fontSize: "11px", fontWeight: "700", color: "#be185d", background: "#fce7f3", padding: "3px 10px", borderRadius: "12px", textTransform: "uppercase" }}>NHÀ GÁI</span>
                    <h3 style={{ fontSize: "16px", margin: "14px 0 4px 0", color: c.text }}>{config.brideName}</h3>
                    <p style={{ fontSize: "12px", color: c.primary, fontWeight: "600", margin: "0 0 12px 0" }}>{config.brideRole}</p>
                    <div style={{ fontSize: "12px", color: c.muted, lineHeight: "1.6", borderTop: `1px dashed ${c.border}`, paddingTop: "8px" }}>
                      Ông: <strong>{config.brideFather}</strong><br />
                      Bà: <strong>{config.brideMother}</strong><br />
                      <span style={{ fontSize: "11px" }}>{config.brideAddress}</span>
                    </div>
                  </div>
                </div>
              </section>

              <section style={{ padding: "36px 24px" }}>
                <h2 style={{ textAlign: "center", fontSize: "13px", letterSpacing: "3px", textTransform: "uppercase", color: c.primary, margin: "0 0 22px 0" }}>
                  LỊCH TRÌNH HÔN LỄ
                </h2>
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  {(config.timeline || []).map((item, idx) => (
                    <div key={idx} style={{ display: "flex", gap: "14px", alignItems: "flex-start", padding: "14px 16px", borderRadius: "12px", background: item.highlight ? c.softBg : c.cardBg, border: item.highlight ? `1.5px solid ${c.primary}` : `1px solid ${c.border}` }}>
                      <div style={{ fontSize: "24px", lineHeight: 1 }}>{item.icon}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                          <strong style={{ fontSize: "15px", color: item.highlight ? c.primary : c.text }}>{item.title}</strong>
                          <span style={{ fontSize: "12px", fontWeight: "700", color: c.accentText, background: c.accent, padding: "2px 8px", borderRadius: "10px", whiteSpace: "nowrap" }}>{item.time}</span>
                        </div>
                        <div style={{ fontSize: "12px", fontWeight: "600", color: c.muted, marginTop: "2px" }}>📍 {item.location}</div>
                        <div style={{ fontSize: "12px", color: c.muted, marginTop: "4px" }}>{item.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section style={{ padding: "36px 24px", background: c.softBg, borderTop: `1px solid ${c.border}`, borderBottom: `1px solid ${c.border}` }}>
                <h2 style={{ textAlign: "center", fontSize: "13px", letterSpacing: "3px", textTransform: "uppercase", color: c.primary, margin: "0 0 20px 0" }}>ĐỊA ĐIỂM TỔ CHỨC TIỆC</h2>
                <div style={{ background: c.cardBg, padding: "24px", borderRadius: "14px", border: `1px solid ${c.border}`, textAlign: "center" }}>
                  <div style={{ fontSize: "28px", marginBottom: "8px" }}>🏰</div>
                  <h3 style={{ fontSize: "19px", color: c.primary, margin: "0 0 6px 0" }}>{venue?.name || "Trung tâm Tiệc cưới"}</h3>
                  <p style={{ color: c.muted, fontSize: "14px", margin: "0 0 16px 0" }}>{venue?.address || "Hà Nội"}</p>
                  <div style={{ display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap" }}>
                    <a href={venue?.mapLink && venue.mapLink !== "https://maps.google.com" ? venue.mapLink : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${venue?.name} ${venue?.address}`)}`} target="_blank" rel="noreferrer" className="btn" style={{ textDecoration: "none", fontSize: "13px", padding: "10px 18px", background: c.primary, color: "#fff", border: "none" }}>
                      🗺️ Mở chỉ đường Google Maps
                    </a>
                    <a href={calendarLink} target="_blank" rel="noreferrer" className="btn secondary" style={{ textDecoration: "none", fontSize: "13px", padding: "10px 18px" }}>
                      📅 Thêm vào Lịch cá nhân
                    </a>
                  </div>
                </div>
              </section>
            </>
          )}

          {/* UNIVERSAL MODERN WEDDING PHOTO ALBUM (FOR ALL THEMES) */}
          <section style={{ padding: "36px 24px", background: c.cardBg, borderTop: `1px solid ${c.border}` }}>
            <div style={{ textAlign: "center", marginBottom: "18px" }}>
              <div style={{ fontSize: "11px", letterSpacing: "3px", textTransform: "uppercase", color: c.primary, fontWeight: "700" }}>
                ALBUM ẢNH CƯỚI · GALLERY
              </div>
              <h2 style={{ fontFamily: "Georgia, serif", fontSize: "22px", fontWeight: "400", color: c.text, margin: "4px 0 4px 0" }}>
                Khoảnh khắc hạnh phúc
              </h2>
              <p style={{ fontSize: "12.5px", color: c.muted, margin: 0 }}>
                Chạm vào ảnh để xem phóng to toàn màn hình
              </p>
            </div>

            {/* Featured Large Photo */}
            <div
              onClick={() => setLightboxOpen(true)}
              style={{
                position: "relative",
                borderRadius: "16px",
                overflow: "hidden",
                cursor: "zoom-in",
                border: `1px solid ${c.border}`,
                marginBottom: "10px",
                boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={galleryPhotos[activePhoto].image}
                alt={galleryPhotos[activePhoto].title}
                style={{ width: "100%", height: "280px", objectFit: "cover", objectPosition: "center 25%", display: "block" }}
              />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent 55%, rgba(0,0,0,0.68) 100%)", display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: "16px", color: "#fff" }}>
                <span style={{ fontSize: "10px", letterSpacing: "1.5px", textTransform: "uppercase", color: c.accent, fontWeight: "700" }}>
                  {galleryPhotos[activePhoto].tag}
                </span>
                <strong style={{ fontSize: "16px", marginTop: "2px" }}>{galleryPhotos[activePhoto].title}</strong>
                <span style={{ fontSize: "12px", opacity: 0.9 }}>{galleryPhotos[activePhoto].desc}</span>
              </div>
            </div>

            {/* 5-Photo Thumbnail Strip */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "8px" }}>
              {galleryPhotos.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActivePhoto(idx)}
                  style={{
                    padding: 0,
                    borderRadius: "10px",
                    overflow: "hidden",
                    border: activePhoto === idx ? `2.5px solid ${c.primary}` : `1px solid ${c.border}`,
                    cursor: "pointer",
                    opacity: activePhoto === idx ? 1 : 0.72,
                    transition: "all 0.15s ease",
                    background: "#fff",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.image} alt={item.title} style={{ width: "100%", height: "58px", objectFit: "cover", display: "block" }} />
                </button>
              ))}
            </div>
          </section>

          {/* SECTION 6: HỘP MỪNG CƯỚI ONLINE (VIETQR) */}
          {config.showVietQr && (
            <section style={{ padding: "36px 24px", background: c.softBg, borderTop: `1px solid ${c.border}` }}>
              <h2 style={{ textAlign: "center", fontSize: "13px", letterSpacing: "3px", textTransform: "uppercase", color: c.primary, margin: "0 0 6px 0" }}>
                HỘP MỪNG CƯỚI TỪ XA
              </h2>
              <p style={{ textAlign: "center", fontSize: "13px", color: c.muted, margin: "0 0 20px 0" }}>
                Dành cho quý khách ở xa hoặc muốn gửi quà mừng online qua VietQR
              </p>

              <div style={{ maxWidth: "400px", margin: "0 auto", background: c.cardBg, padding: "22px", borderRadius: "16px", border: `1px solid ${c.border}`, textAlign: "center" }}>
                <span style={{ fontSize: "11px", fontWeight: "700", color: "#065f46", background: "#d1fae5", padding: "3px 10px", borderRadius: "10px" }}>
                  MÃ VIETQR NAPAS 247
                </span>

                <div style={{ margin: "16px auto", width: "210px" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={qrUrl}
                    alt="Mã QR mừng cưới"
                    style={{ width: "100%", height: "auto", borderRadius: "8px", boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}
                  />
                </div>

                <div style={{ fontSize: "13px", color: c.text, lineHeight: "1.6", marginBottom: "14px" }}>
                  Ngân hàng: <strong>{state.bankInfo?.bankName || "MBBank"}</strong><br />
                  Số tài khoản: <strong>{state.bankInfo?.accountNumber || "0987654321"}</strong><br />
                  Chủ tài khoản: <strong>{state.bankInfo?.accountName || "NGUYEN VAN NAM"}</strong>
                </div>

                <button
                  type="button"
                  className="btn secondary small-btn"
                  onClick={copyAccountNumber}
                  style={{ width: "100%", justifyContent: "center" }}
                >
                  📋 Sao chép số tài khoản
                </button>
              </div>
            </section>
          )}

          {/* SECTION 7: XÁC NHẬN THAM DỰ (RSVP) */}
          {config.showRsvp && (
            <section id="rsvp-section" style={{ padding: "36px 24px", background: c.softBg, borderTop: `1px solid ${c.border}` }}>
              <h2 style={{ textAlign: "center", fontSize: "13px", letterSpacing: "3px", textTransform: "uppercase", color: c.primary, margin: "0 0 6px 0" }}>
                XÁC NHẬN THAM DỰ (RSVP)
              </h2>
              <p style={{ textAlign: "center", fontSize: "13px", color: c.muted, margin: "0 0 20px 0" }}>
                Xin quý khách vui lòng xác nhận tham dự để gia đình đón tiếp chu đáo
              </p>

              <div style={{ maxWidth: "460px", margin: "0 auto", background: c.cardBg, padding: "24px 20px", borderRadius: "16px", border: `1px solid ${c.border}` }}>
                {rsvpSent ? (
                  <div style={{ textAlign: "center", padding: "16px 0" }}>
                    <div style={{ fontSize: "40px", marginBottom: "10px" }}>🎉</div>
                    <h3 style={{ color: c.primary, fontSize: "20px", margin: "0 0 6px 0" }}>Đã nhận phản hồi từ bạn!</h3>
                    <p style={{ color: c.muted, fontSize: "14px", lineHeight: "1.6", margin: "0 0 16px 0" }}>
                      Cảm ơn <strong>{name}</strong> rất nhiều. Rất hân hạnh được đón tiếp bạn trong ngày vui!
                    </p>
                    <button type="button" className="btn secondary small-btn" onClick={() => setRsvpSent(false)}>
                      Gửi phản hồi khác
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleRsvpSubmit}>
                    <div className="field">
                      <label htmlFor="inv-name">Họ và tên của bạn *</label>
                      <input
                        id="inv-name"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        placeholder="Ví dụ: Hoàng Minh & Bạn gái"
                        required
                      />
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                      <div className="field">
                        <label htmlFor="inv-side">Khách của</label>
                        <select id="inv-side" value={side} onChange={e => setSide(e.target.value)}>
                          <option value="Nhà trai">Nhà trai</option>
                          <option value="Nhà gái">Nhà gái</option>
                        </select>
                      </div>

                      <div className="field">
                        <label htmlFor="inv-count">Số người đi cùng</label>
                        <input
                          id="inv-count"
                          type="number"
                          min="1"
                          max="10"
                          value={guestCount}
                          onChange={e => setGuestCount(Number(e.target.value))}
                        />
                      </div>
                    </div>

                    <div className="field">
                      <label htmlFor="inv-status">Khả năng tham dự</label>
                      <select id="inv-status" value={status} onChange={e => setStatus(e.target.value)}>
                        <option value="Sẽ đến">Chắc chắn tham dự ❤️</option>
                        <option value="Chờ phản hồi">Sẽ báo lại sau</option>
                        <option value="Chưa mời">Rất tiếc không thể đến</option>
                      </select>
                    </div>

                    <div className="field">
                      <label htmlFor="inv-phone">Số điện thoại</label>
                      <input
                        id="inv-phone"
                        value={phone}
                        onChange={e => setPhone(e.target.value)}
                        placeholder="09xxxxxxxx"
                      />
                    </div>

                    <div className="field">
                      <label htmlFor="inv-wish">Gửi lời chúc mừng tới đôi uyên ương</label>
                      <textarea
                        id="inv-wish"
                        rows={3}
                        value={wishText}
                        onChange={e => setWishText(e.target.value)}
                        placeholder="Gửi lời chúc phúc trăm năm tới cô dâu & chú rể..."
                        style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #d1d5db" }}
                      />
                    </div>

                    <button
                      type="submit"
                      className="btn"
                      style={{ width: "100%", padding: "12px", marginTop: "12px", justifyContent: "center", fontSize: "15px", background: c.primary, color: "#fff", border: "none" }}
                    >
                      Gửi xác nhận & Lời chúc 💌
                    </button>
                  </form>
                )}
              </div>
            </section>
          )}

          {/* SECTION 8: SỔ LƯU BÚT LỜI CHÚC */}
          {config.showGuestbook && (
            <section style={{ padding: "36px 24px" }}>
              <h2 style={{ textAlign: "center", fontSize: "13px", letterSpacing: "3px", textTransform: "uppercase", color: c.primary, margin: "0 0 6px 0" }}>
                SỔ LƯU BÚT CHÚC PHÚC
              </h2>
              <p style={{ textAlign: "center", fontSize: "13px", color: c.muted, margin: "0 0 20px 0" }}>
                Những tình cảm yêu thương quý quan khách gửi tặng
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {(state.wishes || []).map(wish => (
                  <div
                    key={wish.id}
                    style={{
                      background: c.softBg,
                      borderRadius: "12px",
                      padding: "16px 18px",
                      border: `1px solid ${c.border}`,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                      <strong style={{ color: c.primary, fontSize: "14px" }}>{wish.name}</strong>
                      <span style={{ fontSize: "11px", color: c.muted }}>{wish.time}</span>
                    </div>
                    <p style={{ margin: 0, fontSize: "13px", color: c.text, lineHeight: "1.5" }}>
                      &ldquo;{wish.message}&rdquo;
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* FOOTER */}
          <footer style={{ padding: "32px 20px 44px 20px", background: c.primary, color: "#fff", textAlign: "center" }}>
            <div style={{ fontSize: "30px", marginBottom: "8px" }}>{theme.motifs}</div>
            <h3 style={{ fontFamily: "var(--font-serif, serif)", fontSize: "24px", fontWeight: "400", margin: "0 0 6px 0", color: c.accent }}>
              {couple}
            </h3>
            <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.85)", margin: "0 0 20px 0" }}>
              Chân thành cảm ơn sự hiện diện và chúc phúc của quý khách!
            </p>
            {state.plan !== "pro" && (
              <div style={{ marginBottom: "14px", fontSize: "11.5px", color: "rgba(255,255,255,0.72)" }}>
                Thiệp tạo miễn phí tại Min Min · Nâng cấp 29.000đ để gỡ chữ ký
              </div>
            )}
            {!isPreview && (
              <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
                <Link
                  href="/app/invitation"
                  style={{
                    background: "rgba(255,255,255,0.18)",
                    color: "#fff",
                    padding: "8px 18px",
                    borderRadius: "20px",
                    fontSize: "12px",
                    textDecoration: "none",
                  }}
                >
                  ✏️ Chỉnh sửa mẫu thiệp này
                </Link>
              </div>
            )}
          </footer>

          {/* FULLSCREEN LIGHTBOX FOR WEDDING ALBUM */}
          {lightboxOpen && (
            <div
              onClick={() => setLightboxOpen(false)}
              style={{
                position: "fixed",
                inset: 0,
                zIndex: 10000,
                background: "rgba(0,0,0,0.92)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "20px",
              }}
            >
              <div onClick={e => e.stopPropagation()} style={{ maxWidth: "780px", width: "100%", textAlign: "center", position: "relative" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={galleryPhotos[activePhoto].image}
                  alt={galleryPhotos[activePhoto].title}
                  style={{ maxHeight: "75vh", maxWidth: "100%", borderRadius: "12px", objectFit: "contain" }}
                />
                <div style={{ color: "#fff", marginTop: "12px" }}>
                  <strong>{galleryPhotos[activePhoto].title}</strong>
                  <div style={{ fontSize: "13px", opacity: 0.8 }}>{galleryPhotos[activePhoto].desc}</div>
                </div>
                <div style={{ display: "flex", gap: "12px", justifyContent: "center", marginTop: "14px" }}>
                  <button
                    type="button"
                    onClick={() => setActivePhoto(p => (p - 1 + galleryPhotos.length) % galleryPhotos.length)}
                    style={{ background: "rgba(255,255,255,0.18)", color: "#fff", border: "none", padding: "8px 16px", borderRadius: "999px", cursor: "pointer" }}
                  >
                    ‹ Trước
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(false)}
                    style={{ background: "#fff", color: "#111", border: "none", padding: "8px 18px", borderRadius: "999px", fontWeight: "700", cursor: "pointer" }}
                  >
                    ✕ Đóng
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePhoto(p => (p + 1) % galleryPhotos.length)}
                    style={{ background: "rgba(255,255,255,0.18)", color: "#fff", border: "none", padding: "8px 16px", borderRadius: "999px", cursor: "pointer" }}
                  >
                    Sau ›
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      )}

      <style jsx global>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

function CountdownUnit({ val, label, accent }: { val: number; label: string; accent: string }) {
  return (
    <div style={{ background: "rgba(255,255,255,0.12)", borderRadius: "8px", padding: "10px 4px", textAlign: "center" }}>
      <div style={{ fontSize: "20px", fontWeight: "700", fontFamily: "monospace" }}>{String(val).padStart(2, "0")}</div>
      <div style={{ fontSize: "10px", letterSpacing: "1px", color: accent }}>{label}</div>
    </div>
  );
}

function MiniWeddingCalendar({
  dateStr,
  primary,
  accent,
  accentText,
  border,
  softBg,
}: {
  dateStr: string;
  primary: string;
  accent: string;
  accentText: string;
  border: string;
  softBg: string;
}) {
  const parsed = new Date(`${dateStr}T00:00:00`);
  const year = isNaN(parsed.getTime()) ? 2027 : parsed.getFullYear();
  const month = isNaN(parsed.getTime()) ? 1 : parsed.getMonth(); // 0-indexed
  const targetDay = isNaN(parsed.getTime()) ? 14 : parsed.getDate();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = new Date(year, month, 1).getDay(); // 0 = CN

  const cells: Array<number | null> = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <div style={{ background: softBg, border: `1px solid ${border}`, borderRadius: "14px", padding: "14px 12px", textAlign: "center" }}>
      <div style={{ fontSize: "12px", fontWeight: "700", letterSpacing: "2px", color: primary, marginBottom: "10px", textTransform: "uppercase" }}>
        THÁNG {month + 1} · {year}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "4px", fontSize: "10px", fontWeight: "700", color: primary, marginBottom: "6px" }}>
        <span>CN</span><span>T2</span><span>T3</span><span>T4</span><span>T5</span><span>T6</span><span>T7</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "4px", fontSize: "11px" }}>
        {cells.map((day, idx) => {
          const isWeddingDay = day === targetDay;
          return (
            <div
              key={idx}
              style={{
                height: "26px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "50%",
                background: isWeddingDay ? primary : "transparent",
                color: isWeddingDay ? "#fff" : day ? "#374151" : "transparent",
                fontWeight: isWeddingDay ? "700" : "400",
                boxShadow: isWeddingDay ? `0 0 0 3px ${accent}` : "none",
              }}
            >
              {isWeddingDay ? `♥ ${day}` : day || ""}
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: "8px", fontSize: "11px", color: accentText, fontWeight: "600" }}>
        Ngày trọng đại: {String(targetDay).padStart(2, "0")}/{String(month + 1).padStart(2, "0")}/{year}
      </div>
    </div>
  );
}
