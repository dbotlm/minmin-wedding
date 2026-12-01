import type { Metadata } from "next";
import Link from "next/link";
import { PublicTemplatesGallery } from "@/components/invitation/public-templates-gallery";

export const metadata: Metadata = {
  title: "Kho 62 Mẫu Thiệp Cưới Online & Bản Test Trực Tiếp · Min Min",
  description: "Tổng hợp 62 mẫu thiệp cưới online đủ 8 style hot nhất (Glassmorphism, Minimalist, Báo chí, Điện ảnh, Truyền thống, Chibi). Xem trước dạng sheet và dùng thử miễn phí.",
};

export default function TemplatesPage() {
  return (
    <div style={{ minHeight: "100vh", background: "#fbf7f4", color: "#2c2420", fontFamily: "var(--font-sans, system-ui, sans-serif)" }}>
      <header style={{ background: "#792338", color: "#fff", padding: "18px 24px" }}>
        <div style={{ maxWidth: "1160px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
          <Link href="/" style={{ color: "#f5dfad", textDecoration: "none", fontSize: "18px", fontWeight: "700", display: "flex", alignItems: "center", gap: "8px" }}>
            <span>囍</span> Min Min · Thư viện Thiệp Cưới
          </Link>
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <Link href="/" style={{ color: "rgba(255,255,255,0.85)", textDecoration: "none", fontSize: "13px" }}>
              ← Về trang chủ
            </Link>
            <Link
              href="/app/invitation"
              style={{ background: "#f5dfad", color: "#4a1523", padding: "8px 16px", borderRadius: "999px", fontSize: "13px", fontWeight: "700", textDecoration: "none" }}
            >
              ✏️ Vào trình thiết kế đầy đủ
            </Link>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: "1160px", margin: "0 auto", padding: "40px 20px 64px 20px" }}>
        <div style={{ textAlign: "center", maxWidth: "700px", margin: "0 auto 32px auto" }}>
          <span style={{ display: "inline-block", padding: "4px 14px", borderRadius: "999px", background: "#f4e3df", color: "#792338", fontSize: "12px", fontWeight: "700", letterSpacing: "1.5px", textTransform: "uppercase", marginBottom: "10px" }}>
            TỔNG HỢP XU HƯỚNG THIỆP CƯỚI ONLINE
          </span>
          <h1 style={{ fontFamily: "Georgia, serif", fontSize: "34px", fontWeight: "400", color: "#4a1523", margin: "0 0 10px 0" }}>
            Bộ sưu tập 62 mẫu thiệp cưới Studio &amp; Online (8 Style Hot)
          </h1>
          <p style={{ fontSize: "15px", color: "#6b5a56", margin: 0, lineHeight: "1.6" }}>
            Tổng hợp đầy đủ các phong cách được yêu thích nhất: Truyền thống Song Hỷ, Minimalist, Khung vòm Hàn Quốc, Nhật báo Wedding Gazette, Điện ảnh CineLove &amp; Vườn hoa.
          </p>
        </div>

        <PublicTemplatesGallery />
      </main>
    </div>
  );
}
