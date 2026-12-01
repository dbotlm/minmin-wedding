"use client";

import Link from "next/link";
import { useDemo } from "@/components/app/demo-provider";
import { CardTitle, PageHeading, StatCard, TaskList } from "@/components/app/ui";
import { million, money, shortDate } from "@/lib/format";

export function DashboardScreen() {
  const { state, toggleTask } = useDemo();
  const paid = state.expenses.reduce((total, item) => total + Number(item.paid), 0);
  const remaining = state.expenses.reduce((total, item) => total + Number(item.amount) - Number(item.paid), 0);
  const attending = state.guests.filter(guest => guest.status === "Sẽ đến").length;
  const pending = state.guests.filter(guest => guest.status === "Chờ phản hồi").length;
  const estimatedTables = Math.max(1, Math.ceil(attending / 10));
  const days = Math.max(0, Math.ceil((new Date(`${state.date}T00:00:00`).getTime() - Date.now()) / 86_400_000));
  const upcoming = state.tasks.filter(task => !task.done).slice(0, 4);

  return <>
    <PageHeading eyebrow="KẾ HOẠCH CỦA HAI BẠN" title="Tổng quan" description="Mọi việc quan trọng, gói gọn trong một cuốn sổ."
      action={<div style={{ display: "flex", gap: "8px" }}>
        <Link className="btn secondary" href="/invitation" target="_blank">💌 Xem thiệp cưới digital</Link>
        <Link className="btn" href="/app/tasks">Xem việc cần làm</Link>
      </div>} />
    <div className="dashboard-hero">
      <section className="card count-card">
        <span className="eyebrow">ĐÁM CƯỚI CỦA</span><h2 className="couple-name">{state.couple}</h2>
        <span className="wedding-date">{shortDate(state.date)} · {state.region}</span>
        <div className="countdown">{[[days, "NGÀY"], ["06", "GIỜ"], ["42", "PHÚT"]].map(([number, label]) => <div key={label}><strong>{number}</strong><span>{label}</span></div>)}</div>
        <div className="count-caption">nữa là đến ngày chung đôi</div>
      </section>
      <section className="card progress-card">
        <div className="card-title"><h2>Tiến độ chuẩn bị</h2><span className="badge ok">Không có việc quá hạn</span></div>
        <div className="progress-main"><strong>{state.doneCount}/{state.totalTasks}</strong><span>việc đã xong</span></div>
        <div className="progress-track"><span style={{ width: `${Math.min(100, (state.doneCount / Math.max(1, state.totalTasks)) * 100)}%` }} /></div>
        <div className="progress-foot"><span>{Math.round((state.doneCount / Math.max(1, state.totalTasks)) * 100)}% hoàn thành</span><span>{Array.from(new Set(state.tasks.map(t => t.group))).length} hạng mục</span></div>
        <div className="progress-action"><Link className="btn secondary small-btn" href="/app/tasks">Tiếp tục chuẩn bị</Link></div>
      </section>
    </div>
    <section className="stats-grid">
      <StatCard label="Chi phí" value={million(paid)} detail={`đã trả · còn ${million(remaining)}`} />
      <StatCard label="Khách mời" value={state.guests.length} detail={`${attending} sẽ đến · ~${estimatedTables} mâm`} />
      <StatCard label="Chờ phản hồi" value={pending} detail="khách chưa xác nhận" />
      <StatCard label="Sổ tiền mừng" value={state.gifts.length} detail="món quà & phong bì" />
    </section>
    <div className="panel-grid">
      <section className="card card-pad"><CardTitle action={<Link href="/app/tasks">Xem tất cả →</Link>}>Việc sắp tới</CardTitle><TaskList tasks={upcoming} onToggle={toggleTask} /></section>
      <section className="card card-pad"><CardTitle action={<Link href="/app/expenses">Xem chi phí →</Link>}>Chi phí gần đến hạn</CardTitle>
        <div className="list">{state.expenses.slice(0, 3).map(item => <div className="list-row" key={item.id}><div className="row-main"><strong>{item.title}</strong><small>{item.payer} · hạn {shortDate(item.due)}</small></div><div className="row-value">{money(item.amount - item.paid)}</div></div>)}</div>
      </section>
    </div>
  </>;
}
