import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/landing-page";

export const metadata: Metadata = {
  title: "Min Min · Lên kế hoạch đám cưới cùng nhau",
  description:
    "Min Min giúp các cặp đôi lên kế hoạch đám cưới: hơn 100 việc gợi ý theo phong tục ba miền, quản lý chi phí, khách mời và sổ tiền mừng.",
};

export default function HomePage() {
  return <LandingPage />;
}
