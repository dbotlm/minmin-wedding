"use client";

import Link from "next/link";
import legalContent from "@/lib/legal-content.json";
import { useCookieConsent } from "@/components/cookie-consent-provider";

type LegalKind = keyof typeof legalContent;
type LegalSection = (typeof legalContent.terms.sections)[number];

function LegalSectionView({ section }: { section: LegalSection }) {
  const blocks: Array<{ kind: "paragraph"; text: string } | { kind: "list"; items: string[] }> = [];
  let bullets: string[] = [];
  const flush = () => {
    if (bullets.length) blocks.push({ kind: "list", items: bullets });
    bullets = [];
  };
  for (const block of section.blocks) {
    if (block.type === "bullet") bullets.push(block.text);
    else {
      flush();
      blocks.push({ kind: "paragraph", text: block.text });
    }
  }
  flush();

  return (
    <section className="legal-section">
      <h2>{section.title}</h2>
      {blocks.map((block, index) => block.kind === "paragraph"
        ? <p key={index}>{block.text}</p>
        : <ul key={index}>{block.items.map(item => <li key={item}>{item}</li>)}</ul>)}
    </section>
  );
}

export function LegalScreen({ kind }: { kind: LegalKind }) {
  const { openCookieSettings } = useCookieConsent();
  const data = legalContent[kind];
  const other = kind === "terms" ? "privacy" : "terms";

  return (
    <main className="legal-page">
      <article className="legal-document">
        <Link className="legal-back" href="/app">‹ Quay lại</Link>
        <Link className="legal-logo" href="/">Min Min</Link>
        <h1>{data.title}</h1>
        <p className="legal-updated">Cập nhật ngày {data.date}</p>
        <p className="legal-intro">{data.intro}</p>
        <div className="legal-sections">{data.sections.map(section => <LegalSectionView key={section.title} section={section} />)}</div>
        <nav className="legal-footer" aria-label="Liên kết pháp lý">
          <Link href={`/app/${other}`}>{legalContent[other].title}</Link>
          <a href="mailto:hotro@minmin.love">Liên hệ hỗ trợ</a>
          {kind === "privacy" && <button type="button" onClick={openCookieSettings}>Đổi lựa chọn cookie</button>}
        </nav>
      </article>
    </main>
  );
}
