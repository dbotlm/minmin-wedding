import type { Metadata } from "next";
import { CookieConsentProvider } from "@/components/cookie-consent-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Min Min · Lên kế hoạch đám cưới cùng nhau",
  description:
    "Min Min giúp các cặp đôi lên kế hoạch đám cưới: việc cần làm, chi phí, khách mời và sổ tiền mừng.",
  icons: { icon: "/assets/favicon.png" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <body><CookieConsentProvider>{children}</CookieConsentProvider></body>
    </html>
  );
}
