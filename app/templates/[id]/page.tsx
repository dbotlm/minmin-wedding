import type { Metadata } from "next";
import { DemoProvider } from "@/components/app/demo-provider";
import { TemplateDetailView } from "@/components/invitation/template-detail-view";
import { INVITATION_THEMES, InvitationThemeId } from "@/lib/invitation-templates";

export function generateStaticParams() {
  return Object.keys(INVITATION_THEMES).map(id => ({ id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const theme = INVITATION_THEMES[id as InvitationThemeId];
  return {
    title: theme ? `${theme.name} · Mẫu thiệp cưới Min Min` : "Chi tiết mẫu thiệp cưới · Min Min",
    description: theme?.subtitle || "Xem trước và dùng thử mẫu thiệp cưới online.",
  };
}

export default async function TemplateDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const validId = (INVITATION_THEMES[id as InvitationThemeId] ? id : "cd-minimalism-red") as InvitationThemeId;

  return (
    <div className="app-theme">
      <DemoProvider>
        <TemplateDetailView themeId={validId} />
      </DemoProvider>
    </div>
  );
}
