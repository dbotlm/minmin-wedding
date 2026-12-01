"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthLayout } from "@/components/app/auth-layout";
import { useDemo } from "@/components/app/demo-provider";

type AuthKind = "login" | "signup" | "forgot" | "email-code";

const routeFor: Record<AuthKind, string> = {
  login: "/app",
  signup: "/app/signup",
  forgot: "/app/forgot",
  "email-code": "/app/email-code",
};

export function AuthScreen({ kind }: { kind: AuthKind }) {
  const router = useRouter();
  const { loginDemo, showToast } = useDemo();
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const [showDemo, setShowDemo] = useState(false);
  const [nextUrl, setNextUrl] = useState("/app/dashboard");
  const [hasNext, setHasNext] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const nextParam = params.get("next");
    if (nextParam && nextParam.startsWith("/app")) {
      setNextUrl(nextParam);
      setHasNext(true);
    }
  }, []);

  function completeDemoLogin(email = "nam.an@minmin.love") {
    loginDemo(email);
    router.push(nextUrl);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") || "nam.an@minmin.love");
    if (kind === "login" || kind === "signup") {
      completeDemoLogin(email);
      return;
    }
    setNotice("Bản local không gửi email thật. Bạn có thể đăng nhập nhanh vào workspace ngay.");
    showToast("Đã gửi hướng dẫn (demo)");
    if (kind === "email-code") setShowDemo(true);
  }

  const links = <nav className="auth-foot-links"><Link href="/app/terms">Điều khoản sử dụng</Link><span>·</span><Link href="/app/privacy">Chính sách riêng tư</Link></nav>;
  const password = (id: string, label: string, placeholder?: string) => (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="input-with-action">
        <input id={id} name="password" type={showPassword ? "text" : "password"} placeholder={placeholder} autoComplete={kind === "signup" ? "new-password" : "current-password"} minLength={kind === "signup" ? 8 : undefined} required />
        <button type="button" aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"} onClick={() => setShowPassword(value => !value)}>{showPassword ? "Ẩn" : "Hiện"}</button>
      </div>
    </div>
  );

  return (
    <AuthLayout>
      {kind === "login" && <>
        <p className="auth-tagline">Kế hoạch cưới của hai bạn, gọn trong một app.</p>
        {hasNext && (
          <div className="auth-notice show" style={{ marginBottom: "12px" }}>
            🔒 Vui lòng đăng nhập để lưu và thiết kế mẫu thiệp cưới bạn vừa chọn.
          </div>
        )}
        <div className="auth-divider"><span>◆</span></div>
        <form className="auth-form" onSubmit={submit}>
          <div className="field"><label htmlFor="login-email">Email của bạn</label><input id="login-email" name="email" type="email" placeholder="ten@gmail.com" autoComplete="email" required /></div>
          {password("login-password", "Mật khẩu")}
          <div className="auth-inline"><Link className="text-button" href="/app/forgot">Quên mật khẩu?</Link></div>
          <button className="btn" type="submit">Đăng nhập</button>
        </form>
        <div className="auth-split">hoặc</div>
        <Link className="btn secondary auth-wide" href={hasNext ? `/app/email-code?next=${encodeURIComponent(nextUrl)}` : "/app/email-code"}>Đăng nhập bằng mã qua email</Link>
        <p className="small muted auth-switch">Chưa có tài khoản? <Link className="text-button" href={hasNext ? `/app/signup?next=${encodeURIComponent(nextUrl)}` : "/app/signup"}>Tạo tài khoản</Link></p>
        {notice && <div className="auth-notice show">{notice}</div>}
        <p className="auth-note">Bản local không gửi thông tin đăng nhập tới máy chủ.</p>
        <button className="btn ghost auth-demo" type="button" onClick={() => completeDemoLogin()}>Đăng nhập nhanh 1 chạm (Demo)</button>
        {links}
      </>}

      {kind === "signup" && <>
        <h1 className="auth-paper-title">Tạo tài khoản</h1><p className="intro">Bắt đầu lưu kế hoạch cưới của hai bạn.</p>
        <form className="auth-form" onSubmit={submit}>
          <div className="field"><label htmlFor="signup-email">Email của bạn</label><input id="signup-email" name="email" type="email" placeholder="ten@gmail.com" autoComplete="email" required /></div>
          {password("signup-password", "Đặt mật khẩu", "Ít nhất 8 ký tự")}
          <button className="btn" type="submit">Tạo tài khoản</button>
        </form>
        <p className="small muted auth-copy">Min Min sẽ gửi mã vào email để xác nhận đây đúng là email của bạn.</p>
        {notice && <div className="auth-notice show">{notice}</div>}
        {showDemo && <button className="btn secondary auth-wide auth-copy" type="button" onClick={() => completeDemoLogin()}>Mở bản demo</button>}
        <p className="small muted auth-center">Đã có tài khoản? <Link className="text-button" href={hasNext ? `/app?next=${encodeURIComponent(nextUrl)}` : routeFor.login}>Đăng nhập</Link></p>
        <p className="auth-note">Bản local không gửi email hoặc tạo tài khoản thật. Dùng “Đăng nhập nhanh 1 chạm” để vào ngay.</p>
        <button className="btn ghost auth-wide auth-copy" type="button" onClick={() => completeDemoLogin()}>Đăng nhập nhanh 1 chạm (Demo)</button>
        {links}
      </>}

      {kind === "forgot" && <>
        <h1 className="auth-paper-title">Quên mật khẩu</h1><p className="intro">Nhập email tài khoản, Min Min gửi mã để bạn đặt mật khẩu mới.</p>
        <form className="auth-form" onSubmit={submit}>
          <div className="field"><label htmlFor="forgot-email">Email của bạn</label><input id="forgot-email" name="email" type="email" placeholder="ten@gmail.com" autoComplete="email" required /></div>
          <button className="btn" type="submit">Gửi mã đặt lại mật khẩu</button>
        </form>
        {notice && <div className="auth-notice show">{notice}</div>}
        <p className="auth-center auth-copy"><Link className="text-button" href="/app">Quay lại đăng nhập</Link></p>
        {links}
      </>}

      {kind === "email-code" && <>
        <h1 className="auth-paper-title">Đăng nhập bằng mã</h1><p className="intro">Nhập email để nhận mã đăng nhập.</p>
        <form className="auth-form" onSubmit={submit}>
          <div className="field"><label htmlFor="code-email">Email của bạn</label><input id="code-email" name="email" type="email" placeholder="ten@gmail.com" autoComplete="email" required /></div>
          <button className="btn" type="submit">Gửi mã đăng nhập</button>
        </form>
        <p className="small muted auth-copy">Min Min gửi mã gồm các chữ số vào email của bạn, không cần mật khẩu.</p>
        {notice && <div className="auth-notice show">{notice}</div>}
        <p className="auth-center auth-copy"><Link className="text-button" href="/app">Đăng nhập bằng mật khẩu</Link></p>
        {links}
      </>}
    </AuthLayout>
  );
}
