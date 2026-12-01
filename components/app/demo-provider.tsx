"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { demoSeed } from "@/lib/demo-seed";
import { VIETNAM_WEDDING_CHECKLIST } from "@/lib/wedding-templates";
import { InvitationConfig } from "@/lib/invitation-templates";
import { generateVietQrUrl } from "@/lib/vietqr";

const STORAGE_KEY = "minmin-local-demo-v2";

export type DemoState = typeof demoSeed;
export type ModalType = "task" | "expense" | "guest" | "gift" | "import-guests" | "vietqr";

export type NewTask = { title: string; group: string; date: string };
export type NewExpense = { title: string; vendor: string; amount: number; payer: string; due: string };
export type NewGuest = {
  name: string;
  group: string;
  side: string;
  status: string;
  tables?: number;
  phone?: string;
  note?: string;
};
export type NewGift = { guest: string; kind: string; amount: number; event: string; note: string };

type DemoContextValue = {
  state: DemoState;
  ready: boolean;
  modal: ModalType | null;
  toast: string;
  openModal: (type: ModalType) => void;
  closeModal: () => void;
  openUpgradeModal: (featureLabel?: string) => void;
  loginDemo: (email: string, name?: string) => void;
  logoutDemo: () => void;
  upgradeToPro: () => void;
  showToast: (message: string) => void;
  toggleTask: (id: string) => void;
  addTask: (task: NewTask) => void;
  deleteTask: (id: string) => void;
  addExpense: (expense: NewExpense) => void;
  addGuest: (guest: NewGuest) => void;
  deleteGuest: (id: string) => void;
  addGift: (gift: NewGift) => void;
  deleteGift: (id: string) => void;
  addGuests: (names: string[]) => void;
  importGuests: (guests: NewGuest[]) => void;
  addSuggestedTask: () => void;
  applyVietnameseWeddingTemplate: () => void;
  updateWedding: (values: Pick<DemoState, "couple" | "date" | "region">) => void;
  updateVenue: (values: DemoState["venue"]) => void;
  updateInvitation: (values: InvitationConfig) => void;
  updateBankInfo: (values: DemoState["bankInfo"]) => void;
  addWish: (wish: { name: string; message: string }) => void;
  submitRsvp: (data: { name: string; side: string; group: string; status: string; guestsCount?: number; phone?: string; note?: string }) => void;
  createInvite: () => string;
  resetDemo: () => void;
};

const DemoContext = createContext<DemoContextValue | null>(null);

export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) throw new Error("useDemo must be used inside DemoProvider");
  return context;
}

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DemoState>(() => structuredClone(demoSeed));
  const [ready, setReady] = useState(false);
  const [modal, setModal] = useState<ModalType | null>(null);
  const [upgradeFeature, setUpgradeFeature] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem("minmin-local-demo-v1");
      if (saved) {
        const parsed = JSON.parse(saved);
        setState(current => ({
          ...structuredClone(demoSeed),
          ...parsed,
          bankInfo: parsed.bankInfo || demoSeed.bankInfo,
          venue: parsed.venue || demoSeed.venue,
          wishes: parsed.wishes || demoSeed.wishes,
          invitation: parsed.invitation ? { ...demoSeed.invitation, ...parsed.invitation } : demoSeed.invitation,
        }));
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [ready, state]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback((message: string) => setToast(message), []);

  const toggleTask = useCallback((id: string) => {
    setState(current => {
      const task = current.tasks.find(item => item.id === id);
      if (!task) return current;
      const done = !task.done;
      const updatedTasks = current.tasks.map(item => item.id === id ? { ...item, done } : item);
      const doneCount = updatedTasks.filter(item => item.done).length;
      return {
        ...current,
        doneCount,
        totalTasks: updatedTasks.length,
        tasks: updatedTasks,
      };
    });
  }, []);

  const addTask = useCallback((task: NewTask) => {
    setState(current => {
      const tasks = [{ id: `t${Date.now()}`, ...task, status: "Chưa bắt đầu", done: false }, ...current.tasks];
      return {
        ...current,
        totalTasks: tasks.length,
        doneCount: tasks.filter(t => t.done).length,
        tasks,
      };
    });
    setModal(null);
    showToast("Đã lưu việc vào kế hoạch");
  }, [showToast]);

  const deleteTask = useCallback((id: string) => {
    setState(current => {
      const tasks = current.tasks.filter(t => t.id !== id);
      return {
        ...current,
        totalTasks: tasks.length,
        doneCount: tasks.filter(t => t.done).length,
        tasks,
      };
    });
    showToast("Đã xoá việc");
  }, [showToast]);

  const addExpense = useCallback((expense: NewExpense) => {
    setState(current => ({
      ...current,
      expenses: [{ id: `e${Date.now()}`, ...expense, paid: 0 }, ...current.expenses],
    }));
    setModal(null);
    showToast("Đã lưu vào danh sách chi phí");
  }, [showToast]);

  const addGuest = useCallback((guest: NewGuest) => {
    setState(current => ({
      ...current,
      guests: [{
        id: `g${Date.now()}`,
        name: guest.name,
        group: guest.group || "Chưa phân nhóm",
        side: guest.side || "Nhà trai",
        status: guest.status || "Chưa mời",
        tables: guest.tables || 0,
        phone: guest.phone || "",
        note: guest.note || "",
      }, ...current.guests],
    }));
    setModal(null);
    showToast("Đã thêm khách mời");
  }, [showToast]);

  const deleteGuest = useCallback((id: string) => {
    setState(current => ({
      ...current,
      guests: current.guests.filter(g => g.id !== id),
    }));
    showToast("Đã xoá khách mời");
  }, [showToast]);

  const addGift = useCallback((gift: NewGift) => {
    setState(current => ({
      ...current,
      gifts: [{ id: `m${Date.now()}`, ...gift }, ...current.gifts],
    }));
    setModal(null);
    showToast("Đã ghi vào sổ mừng");
  }, [showToast]);

  const deleteGift = useCallback((id: string) => {
    setState(current => ({
      ...current,
      gifts: current.gifts.filter(g => g.id !== id),
    }));
    showToast("Đã xoá khoản mừng");
  }, [showToast]);

  const addGuests = useCallback((names: string[]) => {
    setState(current => ({
      ...current,
      guests: [
        ...names.map((name, index) => ({
          id: `g${Date.now()}-${index}`,
          name,
          side: "Nhà gái",
          group: "Bạn bè",
          status: "Chưa mời",
          tables: 0,
          phone: "",
          note: "",
        })),
        ...current.guests,
      ],
    }));
    showToast(`Đã thêm ${names.length} khách mời`);
  }, [showToast]);

  const importGuests = useCallback((imported: NewGuest[]) => {
    setState(current => ({
      ...current,
      guests: [
        ...imported.map((g, idx) => ({
          id: `g${Date.now()}-${idx}`,
          name: g.name,
          side: g.side || "Nhà trai",
          group: g.group || "Khách mời",
          status: g.status || "Chưa mời",
          tables: Number(g.tables) || 0,
          phone: g.phone || "",
          note: g.note || "",
        })),
        ...current.guests,
      ],
    }));
    setModal(null);
    showToast(`Đã nhập thành công ${imported.length} khách mời!`);
  }, [showToast]);

  const addSuggestedTask = useCallback(() => {
    setState(current => {
      const newTasks = [{
        id: `t${Date.now()}`,
        title: "Chốt danh sách khách mời chính thức",
        group: "Khách mời",
        date: current.date,
        status: "Chưa bắt đầu",
        done: false,
      }, ...current.tasks];
      return {
        ...current,
        totalTasks: newTasks.length,
        doneCount: newTasks.filter(t => t.done).length,
        tasks: newTasks,
      };
    });
    showToast("Đã thêm việc gợi ý");
  }, [showToast]);

  const applyVietnameseWeddingTemplate = useCallback(() => {
    setState(current => {
      // Calculate target dates based on wedding date
      const weddingTs = new Date(current.date).getTime() || (Date.now() + 180 * 86400000);
      const generatedTasks = VIETNAM_WEDDING_CHECKLIST.map((tpl, idx) => {
        const dueDate = new Date(weddingTs + tpl.suggestedDueOffsetDays * 86400000);
        const dateStr = dueDate.toISOString().slice(0, 10);
        return {
          id: `tpl-${Date.now()}-${idx}`,
          title: tpl.title,
          group: `${tpl.stage} · ${tpl.group}`,
          date: dateStr,
          status: "Chưa bắt đầu",
          done: false,
        };
      });

      // Avoid duplicate tasks with exact same title
      const existingTitles = new Set(current.tasks.map(t => t.title.toLowerCase().trim()));
      const uniqueNewTasks = generatedTasks.filter(t => !existingTitles.has(t.title.toLowerCase().trim()));

      const finalTasks = [...current.tasks, ...uniqueNewTasks];
      return {
        ...current,
        tasks: finalTasks,
        totalTasks: finalTasks.length,
        doneCount: finalTasks.filter(t => t.done).length,
      };
    });
    showToast("Đã áp dụng toàn bộ lộ trình cưới chuẩn 3 miền!");
  }, [showToast]);

  const addWish = useCallback((wish: { name: string; message: string }) => {
    setState(current => ({
      ...current,
      wishes: [
        {
          id: `w-${Date.now()}`,
          name: wish.name,
          message: wish.message,
          time: "Vừa xong",
        },
        ...(current.wishes || []),
      ],
    }));
  }, []);

  const updateWedding = useCallback((values: Pick<DemoState, "couple" | "date" | "region">) => {
    setState(current => ({ ...current, ...values }));
    showToast("Đã lưu thông tin kế hoạch");
  }, [showToast]);

  const updateVenue = useCallback((venue: DemoState["venue"]) => {
    setState(current => ({ ...current, venue }));
  }, []);

  const updateInvitation = useCallback((invitation: InvitationConfig) => {
    setState(current => ({ ...current, invitation }));
    showToast("Đã lưu mẫu & thông tin thiệp cưới!");
  }, [showToast]);

  const updateBankInfo = useCallback((bankInfo: DemoState["bankInfo"]) => {
    setState(current => ({ ...current, bankInfo }));
    showToast("Đã cập nhật thông tin VietQR");
  }, [showToast]);

  const submitRsvp = useCallback((data: { name: string; side: string; group: string; status: string; guestsCount?: number; phone?: string; note?: string }) => {
    setState(current => {
      const existing = current.guests.find(g => g.name.trim().toLowerCase() === data.name.trim().toLowerCase());
      if (existing) {
        return {
          ...current,
          guests: current.guests.map(g => g.id === existing.id ? {
            ...g,
            status: data.status,
            side: data.side || g.side,
            tables: data.guestsCount ? Math.max(1, Math.ceil(data.guestsCount / 10)) : g.tables,
            phone: data.phone || g.phone,
            note: data.note || g.note,
          } : g),
        };
      }
      return {
        ...current,
        guests: [{
          id: `rsvp-${Date.now()}`,
          name: data.name,
          side: data.side || "Nhà gái",
          group: data.group || "Bạn bè",
          status: data.status || "Sẽ đến",
          tables: data.guestsCount ? Math.max(1, Math.ceil(data.guestsCount / 10)) : 0,
          phone: data.phone || "",
          note: data.note || "",
        }, ...current.guests],
      };
    });
    showToast(`Đã ghi nhận phản hồi từ ${data.name}!`);
  }, [showToast]);

  const createInvite = useCallback(() => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const code = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
    setState(current => ({ ...current, inviteCode: code }));
    showToast(`Mã mời mới: ${code}`);
    return code;
  }, [showToast]);

  const resetDemo = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem("minmin-local-demo-v1");
    setState(structuredClone(demoSeed));
    showToast("Đã đặt lại dữ liệu demo");
  }, [showToast]);

  const loginDemo = useCallback((email: string, name?: string) => {
    const displayName = name?.trim() || email.split("@")[0] || "Nam & An";
    setState(current => ({
      ...current,
      authUser: { email, name: displayName },
    }));
    showToast(`Chào mừng ${displayName} đến với Min Min!`);
  }, [showToast]);

  const logoutDemo = useCallback(() => {
    setState(current => ({
      ...current,
      authUser: null,
    }));
    showToast("Đã đăng xuất khỏi tài khoản");
  }, [showToast]);

  const upgradeToPro = useCallback(() => {
    setState(current => ({
      ...current,
      plan: "pro",
    }));
    setUpgradeFeature(null);
    showToast("🎉 Đã kích hoạt Gói Cưới Trọn Vẹn (29.000đ)! Đã mở khóa toàn bộ tính năng.");
  }, [showToast]);

  const openUpgradeModal = useCallback((featureLabel?: string) => {
    setUpgradeFeature(featureLabel || "Mở khóa toàn bộ 24 mẫu thiệp & tính năng Pro");
  }, []);

  const value = useMemo<DemoContextValue>(() => ({
    state,
    ready,
    modal,
    toast,
    openModal: setModal,
    closeModal: () => setModal(null),
    openUpgradeModal,
    loginDemo,
    logoutDemo,
    upgradeToPro,
    showToast,
    toggleTask,
    addTask,
    deleteTask,
    addExpense,
    addGuest,
    deleteGuest,
    addGift,
    deleteGift,
    addGuests,
    importGuests,
    addSuggestedTask,
    applyVietnameseWeddingTemplate,
    updateWedding,
    updateVenue,
    updateInvitation,
    updateBankInfo,
    addWish,
    submitRsvp,
    createInvite,
    resetDemo,
  }), [state, ready, modal, toast, openUpgradeModal, loginDemo, logoutDemo, upgradeToPro, showToast, toggleTask, addTask, deleteTask, addExpense, addGuest, deleteGuest, addGift, deleteGift, addGuests, importGuests, addSuggestedTask, applyVietnameseWeddingTemplate, updateWedding, updateVenue, updateInvitation, updateBankInfo, addWish, submitRsvp, createInvite, resetDemo]);

  return (
    <DemoContext.Provider value={value}>
      {children}
      <ModalHost />
      {upgradeFeature !== null && (
        <UpgradeProModal
          featureLabel={upgradeFeature}
          onClose={() => setUpgradeFeature(null)}
          onUpgrade={upgradeToPro}
        />
      )}
      {toast && <div className="toast-viewport" role="status">{toast}</div>}
    </DemoContext.Provider>
  );
}

function ModalHost() {
  const { modal, closeModal, addTask, addExpense, addGuest, addGift } = useDemo();
  if (!modal || modal === "import-guests" || modal === "vietqr") return null;

  const config = {
    task: {
      title: "Thêm việc cần làm",
      submit: "Lưu việc",
      fields: <>
        <Field label="Tên việc" name="title" required placeholder="Ví dụ: Chốt hoa cưới & xe rước dâu" />
        <Field label="Hạng mục / Giai đoạn" name="group" required placeholder="Ví dụ: Lễ ăn hỏi hoặc Tiệc cưới" />
        <Field label="Hạn hoàn thành" name="date" type="date" />
      </>,
    },
    expense: {
      title: "Thêm khoản chi",
      submit: "Lưu khoản chi",
      fields: <>
        <Field label="Tên khoản chi" name="title" required placeholder="Ví dụ: Trang trí tiệc & hoa tươi" />
        <Field label="Nhà cung cấp" name="vendor" placeholder="Chưa chốt" />
        <Field label="Giá chốt (VNĐ)" name="amount" type="number" min="0" required placeholder="0" />
        <SelectField label="Ai chi" name="payer" options={["Hai bạn", "Nhà trai", "Nhà gái"]} />
        <Field label="Hạn thanh toán" name="due" type="date" />
      </>,
    },
    guest: {
      title: "Thêm khách mời",
      submit: "Lưu khách",
      fields: <>
        <Field label="Tên khách" name="name" required placeholder="Ví dụ: Bác Thành (Bên nội)" />
        <Field label="Số điện thoại" name="phone" placeholder="09xxxxxxxx" />
        <Field label="Nhóm khách" name="group" placeholder="Họ hàng, Bạn bè, Cơ quan, Đồng nghiệp..." />
        <SelectField label="Khách của bên nào" name="side" options={["Nhà trai", "Nhà gái", "Cô dâu", "Chú rể"]} />
        <SelectField label="Trạng thái phản hồi" name="status" options={["Chưa mời", "Chờ phản hồi", "Sẽ đến"]} />
        <Field label="Số mâm / bàn dự kiến" name="tables" type="number" min="0" defaultValue="0" />
        <Field label="Ghi chú" name="note" placeholder="Ví dụ: Đại biểu VIP, đi kèm 2 người..." />
      </>,
    },
    gift: {
      title: "Ghi tiền mừng",
      submit: "Lưu vào sổ",
      fields: <>
        <Field label="Người tặng" name="guest" required placeholder="Ví dụ: Anh Tuấn & Chị Linh" />
        <SelectField label="Hình thức" name="kind" options={["Phong bì", "Chuyển khoản VietQR", "Vàng", "Quà"]} />
        <Field label="Số tiền mừng (VNĐ)" name="amount" type="number" min="0" placeholder="0" />
        <SelectField label="Tiệc" name="event" options={["Tiệc nhà trai", "Tiệc nhà gái", "Lễ ăn hỏi"]} />
        <Field label="Ghi chú" name="note" placeholder="Ví dụ: 1 chỉ vàng 9999, Lời chúc..." />
      </>,
    },
  }[modal];

  if (!config) return null;

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    if (modal === "task") addTask({ title: String(values.title), group: String(values.group), date: String(values.date || "") });
    if (modal === "expense") addExpense({
      title: String(values.title), vendor: String(values.vendor || "Chưa chốt"), amount: Number(values.amount || 0),
      payer: String(values.payer), due: String(values.due || ""),
    });
    if (modal === "guest") addGuest({
      name: String(values.name),
      group: String(values.group || "Chưa phân nhóm"),
      side: String(values.side),
      status: String(values.status),
      tables: Number(values.tables || 0),
      phone: String(values.phone || ""),
      note: String(values.note || ""),
    });
    if (modal === "gift") addGift({
      guest: String(values.guest), kind: String(values.kind), amount: Number(values.amount || 0),
      event: String(values.event), note: String(values.note || ""),
    });
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={event => event.target === event.currentTarget && closeModal()}>
      <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="add-item-title">
        <h2 id="add-item-title">{config.title}</h2>
        <p className="small muted">Dữ liệu được lưu trữ an toàn trong trình duyệt.</p>
        <form onSubmit={submit}>
          {config.fields}
          <div className="modal-actions">
            <button className="btn secondary" type="button" onClick={closeModal}>Huỷ</button>
            <button className="btn" type="submit">{config.submit}</button>
          </div>
        </form>
      </section>
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return <div className="field"><label htmlFor={`modal-${name}`}>{label}</label><input id={`modal-${name}`} name={name} type={type} {...props} /></div>;
}

function SelectField({ label, name, options }: { label: string; name: string; options: string[] }) {
  return <div className="field"><label htmlFor={`modal-${name}`}>{label}</label><select id={`modal-${name}`} name={name}>{options.map(option => <option key={option}>{option}</option>)}</select></div>;
}

function UpgradeProModal({
  featureLabel,
  onClose,
  onUpgrade,
}: {
  featureLabel: string;
  onClose: () => void;
  onUpgrade: () => void;
}) {
  const qrUrl = generateVietQrUrl({
    bankId: "MB",
    accountNumber: "0987654321",
    accountName: "MIN MIN WEDDING",
    amount: 29000,
    addInfo: "MINMIN PRO 29K",
    template: "compact2",
  });

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <section className="modal-card" role="dialog" aria-modal="true" style={{ maxWidth: "560px", width: "95%" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
          <span style={{ background: "#fef3c7", color: "#92400e", padding: "3px 10px", borderRadius: "999px", fontSize: "11px", fontWeight: "700" }}>
            👑 GÓI CƯỚI TRỌN VẸN · SIÊU TIẾT KIỆM
          </span>
        </div>
        <h2 style={{ margin: "0 0 6px 0", color: "#792338" }}>Mở khóa toàn bộ chỉ với 29.000đ</h2>
        <p className="small muted" style={{ margin: "0 0 14px 0" }}>
          Tính năng bạn vừa chọn (<strong>{featureLabel}</strong>) thuộc Gói Trọn Vẹn. Trả 1 lần duy nhất cho cả đám cưới, không gia hạn hàng tháng!
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "1.1fr 0.9fr", gap: "16px", background: "#fcf8f7", padding: "14px", borderRadius: "12px", border: "1px solid #eedcd8", marginBottom: "16px" }}>
          <div>
            <strong style={{ fontSize: "13px", color: "#4a1523", display: "block", marginBottom: "8px" }}>
              Quyền lợi mở khóa ngay:
            </strong>
            <ul style={{ margin: 0, paddingLeft: "16px", fontSize: "12.5px", color: "#374151", lineHeight: "1.65" }}>
              <li>Toàn bộ <strong>24 mẫu thiệp Premium</strong> (Chung Đôi, CineLove, ZenLove)</li>
              <li><strong>Gỡ chữ ký</strong> watermark trên thiệp cưới</li>
              <li><strong>Cá nhân hóa tên khách</strong> + Hộp mừng VietQR</li>
              <li><strong>Nhạc nền cưới</strong> &amp; Hiệu ứng mở phong bì</li>
              <li><strong>Nhập/Xuất Excel</strong> khách mời &amp; tiền mừng</li>
              <li><strong>Mẫu checklist 3 miền</strong> &amp; Mời bố mẹ cùng xem</li>
            </ul>
          </div>
          <div style={{ textAlign: "center", background: "#fff", padding: "10px", borderRadius: "10px", border: "1px dashed #d6b6ae" }}>
            <div style={{ fontSize: "11px", fontWeight: "700", color: "#792338", marginBottom: "6px" }}>
              QUÉT VIETQR · 29.000Đ
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qrUrl} alt="VietQR 29.000đ" style={{ width: "140px", height: "auto", margin: "0 auto", display: "block" }} />
          </div>
        </div>

        <div className="modal-actions" style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
          <button className="btn secondary" type="button" onClick={onClose}>
            Để sau (dùng gói Miễn phí)
          </button>
          <button
            className="btn"
            type="button"
            onClick={onUpgrade}
            style={{ background: "linear-gradient(135deg, #b45309 0%, #792338 100%)", border: "none" }}
          >
            ✨ Kích hoạt Gói 29.000đ ngay
          </button>
        </div>
      </section>
    </div>
  );
}
