"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import Link from "next/link";

const COOKIE_KEY = "minmin-local-cookie-v1";

type CookieConsentContextValue = { openCookieSettings: () => void };
const CookieConsentContext = createContext<CookieConsentContextValue | null>(null);

export function useCookieConsent() {
  const context = useContext(CookieConsentContext);
  if (!context) throw new Error("useCookieConsent must be used inside CookieConsentProvider");
  return context;
}

export function CookieConsentProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(COOKIE_KEY);
      if (!saved) setOpen(true);
      else setMarketing(Boolean(JSON.parse(saved).marketing));
    } catch {
      setOpen(true);
    }
  }, []);

  const value = useMemo(() => ({ openCookieSettings: () => setOpen(true) }), []);

  function saveChoice(allowMarketing: boolean) {
    localStorage.setItem(COOKIE_KEY, JSON.stringify({ necessary: true, marketing: allowMarketing }));
    setMarketing(allowMarketing);
    setOpen(false);
    setCustomizing(false);
  }

  return (
    <CookieConsentContext.Provider value={value}>
      {children}
      {open && (
        <aside className="mm-ck" role="dialog" aria-modal="true" aria-labelledby="cookie-title">
          <strong className="mm-ck-title" id="cookie-title">Min Min trân trọng quyền riêng tư của bạn</strong>
          <p>
            Min Min dùng cookie cần thiết để trang hoạt động ổn định và ghi nhớ lựa chọn của bạn. Nếu bạn đồng ý,
            Min Min dùng thêm cookie tiếp thị để đo hiệu quả quảng cáo. Bản demo này chỉ lưu lựa chọn trong trình
            duyệt, không tải mã quảng cáo hay gửi dữ liệu cho bên thứ ba.
          </p>
          {customizing && (
            <div className="mm-ck-options">
              <label><input type="checkbox" checked disabled /> <span><strong>Cần thiết</strong><br />Luôn bật để lưu lựa chọn.</span></label>
              <label><input type="checkbox" checked={marketing} onChange={event => setMarketing(event.target.checked)} /> <span><strong>Tiếp thị và quảng cáo</strong><br />Chỉ lưu lựa chọn tại trình duyệt này.</span></label>
            </div>
          )}
          <div className="mm-ck-actions">
            <button type="button" onClick={() => saveChoice(false)}>Từ chối</button>
            {customizing && <button type="button" onClick={() => saveChoice(marketing)}>Lưu lựa chọn</button>}
            {!customizing && <button className="primary" type="button" onClick={() => saveChoice(true)}>Đồng ý tất cả</button>}
          </div>
          <div className="mm-ck-links">
            {!customizing && <button type="button" onClick={() => setCustomizing(true)}>Tuỳ chỉnh</button>}
            <Link href="/app/privacy">Chính sách riêng tư</Link>
          </div>
        </aside>
      )}
    </CookieConsentContext.Provider>
  );
}
