"use client";

import { INVITATION_THEMES, InvitationThemeId } from "@/lib/invitation-templates";

export function getThemeCoverPhoto(themeId: string, customPhotoUrl?: string): string {
  if (customPhotoUrl) return customPhotoUrl;
  const theme = INVITATION_THEMES[themeId as InvitationThemeId];
  return theme?.artworkImage || "/assets/thiep-moi-free/studio/garden-couple.webp";
}

export function ThemeArtwork({
  themeId,
  primary,
  height = 240,
  rounded = "12px",
  customPhotoUrl,
}: {
  themeId: string;
  primary: string;
  accent?: string;
  height?: number;
  rounded?: string;
  customPhotoUrl?: string;
}) {
  const theme = INVITATION_THEMES[themeId as InvitationThemeId];
  const photoUrl = getThemeCoverPhoto(themeId, customPhotoUrl);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height,
        borderRadius: rounded,
        overflow: "hidden",
        background: "#f3f4f6",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photoUrl}
        alt={theme?.name || "Ảnh bìa thiệp cưới"}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center 28%",
          display: "block",
          filter: theme?.layout === "newspaper" ? "grayscale(30%) contrast(1.05)" : "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(180deg, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.18) 55%, ${primary}cc 100%)`,
        }}
      />
    </div>
  );
}
