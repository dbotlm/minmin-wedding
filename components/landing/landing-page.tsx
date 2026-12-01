"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useCookieConsent } from "@/components/cookie-consent-provider";
import { PublicTemplatesGallery } from "@/components/invitation/public-templates-gallery";

type SourceInfo = { nguon: string; nguon_medium?: string; nguon_campaign?: string; t?: number };

function firstTouchSource(): SourceInfo {
  const key = "minmin.nguon";
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "null") as SourceInfo | null;
    if (saved?.nguon) return saved;
  } catch { /* Treat unreadable local data as a new visit. */ }

  const params = new URLSearchParams(location.search);
  const clean = (value: string | null) => value?.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d").toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || null;
  const aliases: Record<string, string> = { fb: "facebook", ig: "instagram", tt: "tiktok", gg: "google", zl: "zalo" };
  const requested = clean(params.get("utm_source") || params.get("nguon"));
  const referrer = (() => { try { return new URL(document.referrer).hostname.replace(/^www\./, ""); } catch { return ""; } })();
  const source = requested ? (aliases[requested] || requested)
    : /facebook|fb\.com|messenger/i.test(referrer) ? "facebook"
      : /instagram/i.test(referrer) ? "instagram"
        : /tiktok/i.test(referrer) ? "tiktok"
          : /google/i.test(referrer) ? "google" : "truc-tiep";
  const result: SourceInfo = {
    nguon: source,
    nguon_medium: clean(params.get("utm_medium")) || undefined,
    nguon_campaign: clean(params.get("utm_campaign")) || undefined,
    t: Date.now(),
  };
  try { localStorage.setItem(key, JSON.stringify(result)); } catch { /* The page still works if storage is disabled. */ }
  return result;
}

function appLink(source: SourceInfo) {
  const params = new URLSearchParams({ utm_source: source.nguon });
  if (source.nguon_medium) params.set("utm_medium", source.nguon_medium);
  if (source.nguon_campaign) params.set("utm_campaign", source.nguon_campaign);
  if (source.t) params.set("nguon_t", String(source.t));
  return `/app?${params.toString()}`;
}

function FeatureIcon({ kind }: { kind: "check" | "money" | "people" | "gift" | "heart" | "phone" }) {
  const paths: Record<typeof kind, ReactNode> = {
    check: <><rect x="4" y="4" width="16" height="16" rx="3" /><path d="m8.5 12.5 2.3 2.3 4.7-5" /></>,
    money: <><rect x="3" y="6" width="18" height="13" rx="3" /><path d="M3 10h18m-5 4.5h2" /></>,
    people: <><circle cx="9" cy="8.5" r="3" /><path d="M3.5 19c.6-3 2.8-4.6 5.5-4.6s4.9 1.6 5.5 4.6" /><circle cx="17" cy="9.5" r="2.4" /><path d="M15.8 14.6c2.5.2 4.1 1.6 4.7 4.4" /></>,
    gift: <><rect x="4" y="9" width="16" height="11" rx="2" /><path d="M3 9h18M12 9v11M12 9c-1.5-3.5-5.5-4-5.5-1.5S10 9 12 9zm0 0c1.5-3.5 5.5-4 5.5-1.5S14 9 12 9z" /></>,
    heart: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />,
    phone: <><rect x="7" y="3" width="10" height="18" rx="2.5" /><path d="M11 17.5h2" /></>,
  };
  return <span className="ic" aria-hidden="true"><svg viewBox="0 0 24 24">{paths[kind]}</svg></span>;
}

function Ornament() {
  return <div className="orn" aria-hidden="true"><i /><b /><i /></div>;
}

function HeroSection({ href }: { href: string }) {
  return <>
    <header className="hero">
      <div className="hero-shape" aria-hidden="true"><div className="hero-bg wine" /></div>
      <div className="wrap">
        <nav className="top" aria-label="Chính">
          <Link className="brand" href="/" aria-label="Min Min, trang chủ"><span className="seal" aria-hidden="true" /><b className="foil">Min Min</b></Link>
          <div className="links">
            <a href="#mau-thiep" style={{ color: "#fbe8c5", fontWeight: "600" }}>💌 62 Mẫu thiệp</a>
            <a href="#tinh-nang">Tính năng</a>
            <a href="#hoi-dap">Hỏi đáp</a>
            <Link href={href}>Đăng nhập</Link>
            <Link className="cta" href={href}>Dùng thử</Link>
          </div>
        </nav>
        <div className="hero-grid">
          <div>
            <div className="eyebrow foil">Kế hoạch cưới cho cặp đôi Việt</div>
            <h1>Đám cưới của hai bạn, <em>gọn gàng</em> trong một cuốn sổ.</h1>
            <p className="lead">Việc cần làm theo phong tục ba miền, chi phí và hạn đặt cọc, danh sách khách, sổ tiền mừng. Hai bạn và bố mẹ cùng xem, cùng đánh dấu, trên điện thoại hay máy tính.</p>
            <div className="actions"><Link className="btn btn-ivory" href={href}>Dùng thử miễn phí</Link><a className="btn btn-ghost-light" href="#tinh-nang">Xem Min Min làm được gì</a></div>
            <div className="note"><span>Không cần cài đặt</span><span>Miễn phí khi dùng thử</span><span>Dữ liệu riêng tư</span></div>
          </div>
          <div className="phone" role="img" aria-label="Tổng quan kế hoạch cưới của Nam và An">
            <div className="screen"><div className="s-flap wine"><div className="eb">Đám cưới của</div><div className="names foil">Nam &amp; An</div><div className="date">Chủ nhật, 14/02/2027</div></div><div className="s-seal seal" />
              <div className="s-body"><div className="card"><div className="eb centered">Còn</div><div className="count"><div><div className="n">128</div><small>NGÀY</small></div><div className="c">:</div><div><div className="n">06</div><small>GIỜ</small></div><div className="c">:</div><div><div className="n">42</div><small>PHÚT</small></div></div><div className="cap">nữa là đến ngày chung đôi</div></div>
                <div className="card"><div className="row"><span className="eb">Tiến độ chuẩn bị</span><span className="money">42<span className="mut">/106 việc</span></span></div><div className="bar"><i className="progress-40" /></div><span className="tag ok">Không có việc quá hạn</span></div>
                <div className="tiles"><div className="card"><div className="t">CHI PHÍ</div><div className="v">86 tr<small> đã trả</small></div><div className="bar"><i className="progress-46" /></div><div className="mut">Còn phải trả 104 tr</div></div><div className="card"><div className="t">KHÁCH MỜI</div><div className="v">412<small> người</small></div><div className="mut">Sẽ đến 268 ≈ 27 mâm</div><div className="mut">36 người chờ phản hồi</div></div></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
    <div className="flap-seal seal" aria-hidden="true" />
  </>;
}

function FeatureGrid() {
  const features = [
    ["check", "Việc cần làm tự xếp sẵn", "Chọn ngày cưới và miền, Min Min gợi ý hơn 100 việc theo phong tục, xếp hạn theo từng lễ. Đổi ngày cưới, các hạn tự dời theo."],
    ["money", "Chi phí rõ ràng", "Ngân sách, giá chốt, các đợt đặt cọc và hạn trả. Biết ngay đã trả bao nhiêu, còn bao nhiêu, ai chi khoản nào."],
    ["people", "Khách mời không sót ai", "Dán cả danh sách một lần, chia nhóm, khách của ai, ai sẽ đến. Tự ước tính số mâm cho từng tiệc."],
    ["gift", "Sổ tiền mừng", "Ghi phong bì, vàng, quà ngay sau tiệc. Đối chiếu với danh sách khách, xuất Excel để giữ làm kỷ niệm."],
    ["heart", "Cùng nhau lên kế hoạch", "Mời cô dâu, chú rể, bố mẹ hai bên bằng một mã. Ai đánh dấu xong việc, cả nhà thấy ngay."],
    ["phone", "Điện thoại và máy tính", "Chạy thẳng trên trình duyệt. Thêm vào màn hình chính là có icon riêng, mở toàn màn hình như một app."],
  ] as const;
  return <div className="feats">{features.map(([icon, title, description]) => <article className="feat reveal in" key={title}><FeatureIcon kind={icon} /><h3>{title}</h3><p>{description}</p></article>)}</div>;
}

function TaskPreview() {
  return <div className="spot">
    <div className="txt reveal in"><div className="eyebrow">Phong tục ba miền</div><h3>Biết việc gì cần làm, làm vào lúc nào</h3><p>Dạm ngõ, ăn hỏi, chụp ảnh, tiệc nhà gái, rước dâu… mỗi lễ là một hạng mục với những việc gợi ý sẵn. Bạn thêm, bớt, đổi tên tuỳ ý theo nếp nhà mình.</p>
      <ul className="ticks"><li>Hạn từng việc tính theo ngày cưới, có ngày âm lịch đi kèm</li><li>Lọc nhanh “Tuần này”, “Việc của tôi”, xem dạng lịch tháng</li><li>Kéo thả để sắp xếp các hạng mục theo thứ tự nhà mình</li></ul>
    </div>
    <div className="stage reveal in"><div className="phone preview-phone" role="img" aria-label="Màn Công việc với hạn và trạng thái"><div className="screen"><div className="s-head"><h4>Công việc</h4><div className="mut">42/106 việc đã xong · 12 hạng mục</div></div><div className="preview-list"><div className="grp">Lễ ăn hỏi <span className="tag plum">02/12 · đã chốt</span></div><div className="card preview-card"><PreviewTask done title="Xem ngày, giờ ăn hỏi" date="12" month="TH 9" /><PreviewTask title="Đặt tráp ăn hỏi (7 lễ)" date="05" month="TH 10" late /><PreviewTask title="Chốt danh sách đội bê tráp" date="14" month="TH 10" soon /><PreviewTask title="Mua trang phục cho đội bê tráp" date="28" month="TH 10" /></div><div className="grp">Chụp ảnh cưới <span className="tag muted">dự kiến</span></div><div className="card preview-card"><PreviewTask done title="Chọn studio, xem album mẫu" date="20" month="TH 8" /><PreviewTask title="Đặt cọc studio" date="15" month="TH 10" soon /><PreviewTask title="Thử váy cưới" date="02" month="TH 11" /></div></div></div></div></div>
  </div>;
}

function PreviewTask({ title, date, month, done, late, soon }: { title: string; date: string; month: string; done?: boolean; late?: boolean; soon?: boolean }) {
  return <div className="task"><span className={`chk ${done ? "on" : ""}`} /><span className={`tt ${done ? "done" : ""}`}>{title}</span><span className={`d ${late ? "late" : soon ? "soon" : ""}`}><b>{date}</b><s>{month}</s></span></div>;
}

function ExpensePreview() {
  return <div className="spot rev">
    <div className="txt reveal in"><div className="eyebrow">Chi phí &amp; đặt cọc</div><h3>Không còn giật mình vì một khoản quên trả</h3><p>Mỗi khoản chi có giá dự kiến, giá chốt và từng đợt thanh toán. Đợt nào sắp tới hạn, Min Min nhắc ngay trên Tổng quan.</p><ul className="ticks"><li>Tạo nhanh danh sách khoản chi gợi ý theo ngân sách</li><li>Ghi rõ ai chi: nhà trai, nhà gái hay hai bạn</li><li>Xuất Excel bất cứ lúc nào</li></ul></div>
    <div className="stage reveal in"><div className="phone preview-phone" role="img" aria-label="Màn Chi phí với tổng đã trả và các khoản thanh toán"><div className="screen"><div className="s-head"><h4>Chi phí</h4><div className="mut">Ngân sách 250 tr · dự kiến 190 tr</div></div><div className="expense-preview"><div className="tiles"><div className="card"><div className="t">ĐÃ TRẢ</div><div className="v">86 tr</div></div><div className="card"><div className="t">CÒN PHẢI TRẢ</div><div className="v">104 tr</div></div></div><div className="card warn-card"><div className="eb">Sắp đến hạn</div><div className="row"><span>Đặt cọc studio</span><span className="money">5.000.000 đ</span></div><div className="mut">Còn 6 ngày · 15/10</div></div><div className="card preview-card"><PreviewExpense title="Tiệc cưới nhà gái" note="Nhà hàng Hoa Sen · nhà gái" value="120.000.000" /><PreviewExpense title="Váy cưới & áo dài" note="2 đợt · đã trả 1" value="18.000.000" /><PreviewExpense title="Tráp ăn hỏi" note="nhà trai" value="12.500.000" /></div></div></div></div></div>
  </div>;
}

function PreviewExpense({ title, note, value }: { title: string; note: string; value: string }) {
  return <div className="task"><span className="tt"><b>{title}</b><br /><span className="mut">{note}</span></span><span className="money">{value}</span></div>;
}

function TogetherSection() {
  return <section className="together-wrap"><div className="wrap"><div className="together reveal in"><div><div className="eyebrow">Cả nhà cùng một kế hoạch</div><h2>Bố mẹ hỏi “đến đâu rồi con?”, <em>mở Min Min là thấy</em></h2><p>Tạo mã mời, gửi qua Zalo hay Messenger. Người nhận nhập mã là cùng xem, cùng sửa một kế hoạch. Ai đánh dấu xong việc hay ghi thêm khách, máy của mọi người cập nhật ngay.</p></div>
    <div className="invite"><div className="eb centered">Mã mời cho Mẹ cô dâu</div><div className="code">K7Q2MX</div><div className="mut invite-note">Dùng được 1 lần · hết hạn sau 7 ngày</div>{[["N", "Nam", "Chú rể · người tạo"], ["A", "An", "Cô dâu"], ["H", "Hương", "Mẹ chú rể"]].map(([initial, name, role]) => <div className="member" key={name}><div className="av">{initial}</div><div><b>{name}</b><span>{role}</span></div>{name !== "Hương" && <span className="live">đang xem</span>}</div>)}</div>
  </div></div></section>;
}

function InstallSection() {
  return <section id="cai-dat" className="section-topless"><div className="wrap"><div className="sec-head reveal in"><Ornament /><div className="eyebrow">Không cần tải app</div><h2>Đặt Min Min lên <em>màn hình chính</em></h2><p>Mở app.minmin.love trên điện thoại, làm theo hai bước dưới đây. Lần sau chỉ cần chạm vào icon con dấu.</p></div>
    <div className="install"><div className="inst reveal in"><h3>iPhone <span className="install-muted">(Safari)</span></h3><ol><li>Bấm nút <span className="kbd">↥ Chia sẻ</span> ở thanh dưới cùng.</li><li>Chọn <span className="kbd">Thêm vào MH chính</span>, rồi bấm <b>Thêm</b>.</li></ol></div><div className="inst reveal in"><h3>Android <span className="install-muted">(Chrome)</span></h3><ol><li>Bấm nút <span className="kbd">⋮</span> ở góc trên bên phải.</li><li>Chọn <span className="kbd">Thêm vào màn hình chính</span> hoặc <span className="kbd">Cài đặt ứng dụng</span>.</li></ol></div></div>
  </div></section>;
}

function FaqSection() {
  const questions = [
    ["Min Min có mất phí không?", "Hai bạn dùng thử miễn phí với gói Hẹn Ước: khoảng 30 việc quan trọng theo phong tục, tối đa 50 việc, 100 khách mời, 30 khoản chi và 50 phong bì mừng. Khi cần đủ hơn, gói Se Duyên 99.000 đ trả một lần cho cả đám cưới: đủ khoảng 100 việc chi tiết, không giới hạn khách, khoản chi, sổ tiền mừng, mời bố mẹ và người nhà cùng lập kế hoạch, xuất Excel. Không gia hạn hằng tháng, Min Min không tự thu tiền khi bạn chưa đồng ý."],
    ["Có app trên App Store, Google Play không?", "Hiện Min Min chạy trên trình duyệt tại app.minmin.love, dùng được trên mọi điện thoại và máy tính. Bạn thêm vào màn hình chính là có icon riêng như một app. Bản tải từ App Store và Google Play sẽ có sau."],
    ["Nhà mình ở miền Trung (hoặc Nam), có dùng được không?", "Được. Khi tạo kế hoạch, bạn chọn phong tục miền Bắc, Trung hoặc Nam, Min Min gợi ý các lễ và việc phù hợp. Mỗi nhà một nếp, nên mọi hạng mục và công việc đều sửa, thêm, xoá được."],
    ["Bố mẹ không rành công nghệ có dùng được không?", "Min Min được làm để ai cũng dùng được: chữ to, nút lớn, mỗi màn một việc chính. Bố mẹ chỉ cần nhập mã mời bạn gửi là vào đúng kế hoạch chung, không phải cài đặt gì (mời người nhà cùng lập kế hoạch có trong gói Se Duyên)."],
    ["Dữ liệu của mình có an toàn không?", "Mỗi kế hoạch chỉ những người được mời mới xem được. Kết nối luôn được mã hoá, Min Min không bán dữ liệu. Min Min chỉ dùng cookie tiếp thị của Meta khi bạn đồng ý, và Meta không nhận nội dung kế hoạch của bạn. Bạn xoá tài khoản bất cứ lúc nào trong Cài đặt."],
    ["Mình muốn góp ý hoặc cần hỗ trợ?", "Gửi thư cho Min Min qua hotro@minmin.love. Mọi góp ý trong giai đoạn thử nghiệm đều rất quý, Min Min đọc và trả lời từng thư."],
  ];
  return <section id="hoi-dap" className="section-topless"><div className="wrap"><div className="sec-head reveal in"><Ornament /><div className="eyebrow">Hỏi đáp</div><h2>Những điều hai bạn hay hỏi</h2></div>
    <div className="faq">{questions.map(([question, answer]) => <details className="reveal in" key={question}><summary>{question}</summary><p>{answer}{question.startsWith("Dữ liệu") && <> Chi tiết ở <Link href="/app/privacy">Chính sách riêng tư</Link>.</>}</p></details>)}</div>
  </div></section>;
}

function Footer({ href }: { href: string }) {
  const { openCookieSettings } = useCookieConsent();
  return <footer><div className="wrap"><span>© 2026 Min Min Love</span><nav aria-label="Chân trang"><Link href="/app/privacy">Chính sách riêng tư</Link><Link href="/app/terms">Điều khoản sử dụng</Link><a href="mailto:hotro@minmin.love">hotro@minmin.love</a><button type="button" onClick={openCookieSettings}>Cài đặt cookie</button><Link className="footer-cta" href={href}>Dùng thử miễn phí</Link></nav></div></footer>;
}

export function LandingPage() {
  const [href, setHref] = useState("/app");
  useEffect(() => setHref(appLink(firstTouchSource())), []);

  return <div className="marketing-theme">
    <a className="skip" href="#noi-dung">Bỏ qua, tới nội dung</a>
    <HeroSection href={href} />
    <main id="noi-dung"><section id="tinh-nang"><div className="wrap"><div className="sec-head reveal in"><Ornament /><div className="eyebrow">Mọi thứ cho ngày trọng đại</div><h2>Từ lễ dạm ngõ tới <em>phong bì cuối cùng</em></h2><p>Min Min gom hết những tờ ghi chú, file Excel và tin nhắn nhóm gia đình về một chỗ, để hai bạn bớt lo và có thêm thời gian cho nhau.</p></div>
      <FeatureGrid /><TaskPreview /><ExpensePreview /></div></section>
      <TogetherSection />
      <section id="mau-thiep" style={{ padding: "72px 0", background: "#fbf6f4", borderTop: "1px solid #efe2de", borderBottom: "1px solid #efe2de" }}>
        <div className="wrap">
          <div className="sec-head reveal in">
            <Ornament />
            <div className="eyebrow">Thiệp cưới Digital Online</div>
            <h2>62 mẫu thiệp từ 8 style hot nhất, <em>test thử ngay</em></h2>
            <p>Tổng hợp đầy đủ các phong cách hot nhất từ Chung Đôi, CineLove, ZenLove &amp; Wedding Gazette. Cô dâu chú rể gõ tên để xem thử bản test kèm cá nhân hóa tên khách mời ngay mà không cần đăng nhập.</p>
          </div>
          <PublicTemplatesGallery compact />
        </div>
      </section>
      <InstallSection />
      <FaqSection />
    </main>
    <section className="final wine" aria-labelledby="final-heading"><div className="seal" aria-hidden="true" /><div className="eyebrow foil">Bắt đầu hôm nay</div><h2 id="final-heading">Một cuốn sổ cho cả <em>chặng đường về chung nhà</em></h2><p>Tạo kế hoạch chỉ mất một phút: nhập tên hai bạn, chọn ngày cưới và phong tục. Phần còn lại, Min Min lo.</p><Link className="btn btn-ivory" href={href}>Dùng thử miễn phí</Link></section>
    <Footer href={href} />
  </div>;
}
