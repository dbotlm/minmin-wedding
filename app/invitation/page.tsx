import type { Metadata } from "next";
import { DemoProvider } from "@/components/app/demo-provider";
import { DigitalWeddingInvitation } from "@/components/invitation/digital-invitation";

export const metadata: Metadata = {
  title: "Thiệp Cưới Online (Digital Wedding Invitation) · Min Min",
  description: "Trang thiệp mời cưới điện tử tương tác cao cấp dành cho cặp đôi và khách mời.",
};

export default function InvitationPage() {
  return (
    <div className="app-theme">
      <DemoProvider>
        <DigitalWeddingInvitation />
      </DemoProvider>
    </div>
  );
}
