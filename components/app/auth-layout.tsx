import Link from "next/link";

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="auth-page">
      <section className="auth-cover">
        <header className="auth-welcome"><span>CHÀO MỪNG ĐẾN VỚI</span><Link href="/">Min Min</Link></header>
        <img className="auth-stamp" src="/assets/stamp-ivory.svg" alt="" />
        <section className="auth-paper">{children}</section>
      </section>
    </main>
  );
}
