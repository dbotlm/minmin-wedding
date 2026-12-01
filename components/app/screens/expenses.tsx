"use client";

import { useDemo } from "@/components/app/demo-provider";
import { CardTitle, PageHeading, StatCard } from "@/components/app/ui";
import { downloadCsv, million, money, shortDate } from "@/lib/format";

export function ExpensesScreen() {
  const { state, openModal } = useDemo();
  const total = state.expenses.reduce((sum, item) => sum + Number(item.amount), 0);
  const paid = state.expenses.reduce((sum, item) => sum + Number(item.paid), 0);

  function exportExpenses() {
    downloadCsv("chi-phi-cuoi.csv", [
      ["Khoản chi", "Nhà cung cấp", "Ai chi", "Giá chốt", "Đã trả", "Hạn"],
      ...state.expenses.map(item => [item.title, item.vendor, item.payer, item.amount, item.paid, item.due]),
    ]);
  }

  return <>
    <PageHeading eyebrow="NGÂN SÁCH & ĐẶT CỌC" title="Chi phí" description="Theo dõi giá chốt, các đợt trả và người phụ trách."
      action={<button className="btn" type="button" onClick={() => openModal("expense")}>+ Thêm khoản chi</button>} />
    <section className="stats-grid">
      <StatCard label="Ngân sách" value="250 tr" detail="ngân sách hai bạn đặt ra" />
      <StatCard label="Dự kiến" value={million(total)} detail="tổng các khoản đã ghi" />
      <StatCard label="Đã trả" value={million(paid)} detail="đã thanh toán" />
      <StatCard label="Còn phải trả" value={million(total - paid)} detail="theo các khoản hiện có" />
    </section>
    <section className="card card-pad"><CardTitle action={<button className="btn secondary small-btn" type="button" onClick={exportExpenses}>Tải CSV</button>}>Các khoản chi</CardTitle>
      <div className="table-wrap"><table><thead><tr><th>Khoản chi</th><th>Ai chi</th><th>Giá chốt</th><th>Đã trả</th><th>Còn lại</th><th>Hạn tiếp theo</th></tr></thead>
        <tbody>{state.expenses.map(item => <tr key={item.id}><td><strong>{item.title}</strong><br /><span className="muted small">{item.vendor}</span></td><td>{item.payer}</td><td>{money(item.amount)}</td><td>{money(item.paid)}</td><td>{money(item.amount - item.paid)}</td><td>{shortDate(item.due)}</td></tr>)}</tbody>
      </table></div>
    </section>
  </>;
}
