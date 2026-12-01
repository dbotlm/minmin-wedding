import type { ReactNode } from "react";
import { shortDate } from "@/lib/format";

export function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <header className="page-head">
      <div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>
      {action && <div className="page-actions">{action}</div>}
    </header>
  );
}

export function StatCard({ label, value, detail }: { label: string; value: ReactNode; detail: string }) {
  return <article className="card stat-card"><span className="stat-label">{label}</span><strong>{value}</strong><p>{detail}</p></article>;
}

export function StatusBadge({ status }: { status: string }) {
  const className = /đến|xong|đã chốt/i.test(status)
    ? "badge ok"
    : /chờ|sắp/i.test(status)
      ? "badge warn"
      : /quá hạn/i.test(status)
        ? "badge bad"
        : "badge";
  return <span className={className}>{status}</span>;
}

export function CardTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return <div className="card-title"><h2>{children}</h2>{action}</div>;
}

export function TaskList({
  tasks,
  onToggle,
}: {
  tasks: Array<{ id: string; title: string; group: string; date: string; status: string; done: boolean }>;
  onToggle?: (id: string) => void;
}) {
  return (
    <div className="list">
      {tasks.map(task => (
        <div className="list-row" key={task.id}>
          {onToggle && <button className={`check ${task.done ? "done" : ""}`} aria-label={task.done ? "Đánh dấu chưa xong" : "Đánh dấu đã xong"} onClick={() => onToggle(task.id)}>{task.done ? "✓" : ""}</button>}
          <div className="row-main"><strong className={task.done ? "task-done" : ""}>{task.title}</strong><small>{task.group} · {shortDate(task.date)}</small></div>
          <StatusBadge status={task.status} />
        </div>
      ))}
    </div>
  );
}
