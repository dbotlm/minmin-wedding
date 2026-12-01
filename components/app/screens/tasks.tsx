"use client";

import { useMemo, useState } from "react";
import { useDemo } from "@/components/app/demo-provider";
import { PageHeading, TaskList } from "@/components/app/ui";

const filters = ["Tất cả", "Chưa hoàn thành", "Tuần này", "Đã xong"] as const;
type TaskFilter = (typeof filters)[number];

export function TasksScreen() {
  const { state, toggleTask, openModal, applyVietnameseWeddingTemplate, openUpgradeModal } = useDemo();
  const isPro = state.plan === "pro";
  const [filter, setFilter] = useState<TaskFilter>("Tất cả");

  const tasks = useMemo(() => {
    if (filter === "Đã xong") return state.tasks.filter(task => task.done);
    if (filter === "Chưa hoàn thành") return state.tasks.filter(task => !task.done);
    if (filter === "Tuần này") return state.tasks.filter(task => !task.done).slice(0, 5);
    return state.tasks;
  }, [filter, state.tasks]);

  const groups = Array.from(new Set(tasks.map(task => task.group)));
  const progressPercent = state.totalTasks > 0 ? Math.round((state.doneCount / state.totalTasks) * 100) : 0;

  return (
    <>
      <PageHeading
        eyebrow="LỘ TRÌNH PHONG TỤC 3 MIỀN"
        title="Công việc cưới"
        description="Lộ trình chi tiết từ Dạm ngõ, Ăn hỏi, Rước dâu đến Tiệc cưới theo chuẩn phong tục Việt Nam."
        action={
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <button
              className="btn secondary"
              type="button"
              onClick={() => (isPro ? applyVietnameseWeddingTemplate() : openUpgradeModal("Áp dụng bộ Checklist cưới 3 miền"))}
              title="Tự động thêm danh mục việc chuẩn phong tục 3 miền vào kế hoạch"
            >
              {isPro ? "🇻🇳 Áp dụng mẫu cưới chuẩn VN" : "🔒 Mẫu chuẩn VN (29k)"}
            </button>
            <button className="btn" type="button" onClick={() => openModal("task")}>
              + Thêm việc mới
            </button>
          </div>
        }
      />

      <section className="card card-pad" style={{ marginBottom: "16px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
          <span style={{ fontSize: "14px", fontWeight: "600", color: "#374151" }}>
            Tiến độ chuẩn bị: {state.doneCount}/{state.totalTasks} việc ({progressPercent}%)
          </span>
          <span className="badge plum">{progressPercent === 100 ? "Hoàn tất xuất sắc 🎉" : `${state.totalTasks - state.doneCount} việc còn lại`}</span>
        </div>
        <div style={{ width: "100%", height: "8px", background: "#f3f4f6", borderRadius: "999px", overflow: "hidden" }}>
          <div
            style={{
              width: `${progressPercent}%`,
              height: "100%",
              background: "linear-gradient(90deg, #b45309, #8b263e)",
              transition: "width 0.3s ease",
            }}
          />
        </div>
      </section>

      <section className="card card-pad">
        <div className="toolbar">
          <div className="toolbar-left">
            {filters.map(item => (
              <button
                key={item}
                className={`chip ${filter === item ? "active" : ""}`}
                type="button"
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="toolbar-right">
            <span className="badge plum" style={{ marginRight: "8px" }}>
              {tasks.length} đầu việc
            </span>
          </div>
        </div>

        {groups.length ? (
          groups.map(group => (
            <section key={group} style={{ marginTop: "16px" }}>
              <div className="section-label" style={{ fontWeight: "700", color: "#8b263e", borderBottom: "1px solid #f3e8e6", paddingBottom: "4px" }}>
                {group}
              </div>
              <TaskList tasks={tasks.filter(task => task.group === group)} onToggle={toggleTask} />
            </section>
          ))
        ) : (
          <div className="empty-state">
            Chưa có công việc nào trong bộ lọc này. Hãy bấm &quot;Áp dụng mẫu cưới chuẩn VN&quot; để nạp danh sách công việc gợi ý tự động!
          </div>
        )}
      </section>
    </>
  );
}
