import { useEffect, useMemo, useState } from "react";
import "./App.css";

const STORAGE_KEY = "pocket-planner-expenses";
const CATEGORIES = [
    { key: "food", label: "อาหาร", icon: "🍜", color: "#e38b62" },
    { key: "travel", label: "เดินทาง", icon: "🚕", color: "#6f9bb4" },
    { key: "shopping", label: "ช้อปปิ้ง", icon: "🛍", color: "#c28bb4" },
    { key: "bills", label: "บิล/บ้าน", icon: "⌂", color: "#88a477" },
    { key: "other", label: "อื่นๆ", icon: "＋", color: "#b0a188" },
];

const localDateKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};
const today = () => localDateKey(new Date());
const monthKey = (date) => date.slice(0, 7);
const makeId = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`;

function readExpenses() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        if (!Array.isArray(saved)) return [];
        return saved.filter(
            (item) => item && Number.isFinite(Number(item.amount)) && item.date,
        );
    } catch {
        return [];
    }
}

function formatMoney(value) {
    return new Intl.NumberFormat("th-TH", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(value);
}

function formatDate(date) {
    return new Intl.DateTimeFormat("th-TH", {
        day: "numeric",
        month: "short",
    }).format(new Date(`${date}T00:00:00`));
}

function formatMonth(value) {
    return new Intl.DateTimeFormat("th-TH", {
        month: "long",
        year: "numeric",
    }).format(new Date(`${value}-01T00:00:00`));
}

function Icon({ name, size = 20 }) {
    const paths = {
        chart: (
            <>
                <path d="M4 19V5" />
                <path d="M4 19h16" />
                <path d="m7 15 3-4 3 2 5-7" />
            </>
        ),
        list: (
            <>
                <path d="M8 6h12M8 12h12M8 18h12" />
                <path d="M4 6h.01M4 12h.01M4 18h.01" />
            </>
        ),
        plus: (
            <>
                <path d="M12 5v14M5 12h14" />
            </>
        ),
        chevron: <path d="m9 18 6-6-6-6" />,
        back: <path d="m15 18-6-6 6-6" />,
        trash: (
            <>
                <path d="M4 7h16M10 11v5M14 11v5" />
                <path d="M6 7l1 13h10l1-13M9 7V4h6v3" />
            </>
        ),
        close: (
            <>
                <path d="m6 6 12 12M18 6 6 18" />
            </>
        ),
        pencil: (
            <>
                <path d="m4 16-.7 4.7L8 20l11-11-4-4L4 16Z" />
                <path d="m13 6 4 4" />
            </>
        ),
    };
    return (
        <svg
            aria-hidden="true"
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            {paths[name]}
        </svg>
    );
}

function App() {
    const [expenses, setExpenses] = useState(readExpenses);
    const [selectedMonth, setSelectedMonth] = useState(monthKey(today()));
    const [modal, setModal] = useState(null);
    const [activeTab, setActiveTab] = useState("summary");

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
        } catch {
            /* storage may be blocked */
        }
    }, [expenses]);

    const monthExpenses = useMemo(
        () =>
            expenses
                .filter((item) => monthKey(item.date) === selectedMonth)
                .sort((a, b) => b.date.localeCompare(a.date)),
        [expenses, selectedMonth],
    );
    const total = monthExpenses.reduce(
        (sum, item) => sum + Number(item.amount),
        0,
    );
    const categoryTotals = CATEGORIES.map((category) => ({
        ...category,
        total: monthExpenses
            .filter((item) => item.category === category.key)
            .reduce((sum, item) => sum + Number(item.amount), 0),
    })).filter((category) => category.total > 0);

    const shiftMonth = (amount) => {
        const [year, month] = selectedMonth.split("-").map(Number);
        const date = new Date(year, month - 1 + amount, 1);
        setSelectedMonth(
            `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
        );
    };

    const saveExpense = (data) => {
        const next = {
            ...data,
            amount: Number(data.amount),
            id: data.id || makeId(),
        };
        setExpenses((current) =>
            data.id
                ? current.map((item) => (item.id === data.id ? next : item))
                : [...current, next],
        );
        setSelectedMonth(monthKey(data.date));
        setModal(null);
    };

    const removeExpense = (id) => {
        if (window.confirm("ลบรายการนี้ใช่ไหม รายการจะหายไปจากเครื่อง"))
            setExpenses((current) => current.filter((item) => item.id !== id));
    };

    return (
        <main className="app-shell">
            <header className="topbar">
                <div>
                    <p className="eyebrow">บันทึกให้เป็นนิสัย</p>
                    <h1>กระเป๋าของฉัน</h1>
                </div>
            </header>

            <section className="month-picker" aria-label="เลือกเดือน">
                <button
                    className="icon-button"
                    onClick={() => shiftMonth(-1)}
                    aria-label="เดือนก่อนหน้า"
                >
                    <Icon name="back" />
                </button>
                <div>
                    <span className="month-label">สรุปค่าใช้จ่าย</span>
                    <strong>{formatMonth(selectedMonth)}</strong>
                </div>
                <button
                    className="icon-button"
                    onClick={() => shiftMonth(1)}
                    aria-label="เดือนถัดไป"
                >
                    <Icon name="chevron" />
                </button>
            </section>

            <section className="total-card">
                <div className="card-kicker">ใช้ไปแล้วเดือนนี้</div>
                <div className="total-amount">
                    <span>฿</span>
                    {formatMoney(total)}
                </div>
                <div className="total-note">
                    {monthExpenses.length
                        ? `${monthExpenses.length} รายการที่บันทึกไว้`
                        : "ยังไม่มีรายการในเดือนนี้"}
                </div>
                <div className="sun-mark" aria-hidden="true">
                    ✦
                </div>
            </section>

            <section className="category-section">
                <div className="section-heading">
                    <h2>ใช้จ่ายตามหมวด</h2>
                    <span>{categoryTotals.length} หมวด</span>
                </div>
                {categoryTotals.length ? (
                    <div className="category-list">
                        {categoryTotals.map((category) => (
                            <div className="category-row" key={category.key}>
                                <div
                                    className="category-icon"
                                    style={{
                                        backgroundColor: `${category.color}22`,
                                        color: category.color,
                                    }}
                                >
                                    {category.icon}
                                </div>
                                <div className="category-name">
                                    <strong>{category.label}</strong>
                                    <div className="progress">
                                        <i
                                            style={{
                                                width: `${Math.max(8, (category.total / total) * 100)}%`,
                                                backgroundColor: category.color,
                                            }}
                                        />
                                    </div>
                                </div>
                                <strong className="category-value">
                                    ฿{formatMoney(category.total)}
                                </strong>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="empty-card">
                        บันทึกรายจ่ายรายการแรกเพื่อดูสรุปตรงนี้
                    </div>
                )}
            </section>

            <section className="recent-section">
                <div className="section-heading">
                    <h2>รายการล่าสุด</h2>
                    <button
                        className="text-button"
                        onClick={() => setActiveTab("all")}
                    >
                        ดูทั้งหมด <Icon name="chevron" size={15} />
                    </button>
                </div>
                {monthExpenses.length ? (
                    <div className="expense-list">
                        {monthExpenses.slice(0, 4).map((item) => {
                            const category =
                                CATEGORIES.find(
                                    (entry) => entry.key === item.category,
                                ) || CATEGORIES[4];
                            return (
                                <button
                                    className="expense-row"
                                    key={item.id}
                                    onClick={() => setModal(item)}
                                >
                                    <div
                                        className="category-icon"
                                        style={{
                                            backgroundColor: `${category.color}22`,
                                            color: category.color,
                                        }}
                                    >
                                        {category.icon}
                                    </div>
                                    <div className="expense-info">
                                        <strong>
                                            {item.note || category.label}
                                        </strong>
                                        <span>
                                            {category.label} ·{" "}
                                            {formatDate(item.date)}
                                        </span>
                                    </div>
                                    <strong className="expense-value">
                                        -฿{formatMoney(item.amount)}
                                    </strong>
                                </button>
                            );
                        })}
                    </div>
                ) : (
                    <div className="empty-card">รายการที่เพิ่มจะแสดงที่นี่</div>
                )}
            </section>

            <button
                className="add-button"
                onClick={() =>
                    setModal({
                        date: today(),
                        category: "food",
                        amount: "",
                        note: "",
                    })
                }
            >
                <Icon name="plus" size={21} /> เพิ่มรายจ่าย
            </button>
            <p className="privacy-note">
                ข้อมูลเก็บอยู่ในเบราว์เซอร์ของเครื่องนี้เท่านั้น
                <br />
                การล้างข้อมูลเบราว์เซอร์อาจทำให้รายการหายได้
            </p>

            <nav className="bottom-nav" aria-label="เมนูหลัก">
                <button
                    className={activeTab === "summary" ? "active" : ""}
                    onClick={() => setActiveTab("summary")}
                >
                    <Icon name="chart" />
                    <span>ภาพรวม</span>
                </button>
                <button
                    className={activeTab === "all" ? "active" : ""}
                    onClick={() => setActiveTab("all")}
                >
                    <Icon name="list" />
                    <span>รายการทั้งหมด</span>
                </button>
            </nav>
            {activeTab === "all" && (
                <div className="all-overlay">
                    <div className="all-panel">
                        <button
                            className="close-button"
                            onClick={() => setActiveTab("summary")}
                            aria-label="ปิด"
                        >
                            <Icon name="close" />
                        </button>
                        <p className="eyebrow">ประวัติการใช้จ่าย</p>
                        <h2>{formatMonth(selectedMonth)}</h2>
                        {monthExpenses.length ? (
                            monthExpenses.map((item) => {
                                const category =
                                    CATEGORIES.find(
                                        (entry) => entry.key === item.category,
                                    ) || CATEGORIES[4];
                                return (
                                    <div className="all-row" key={item.id}>
                                        <div
                                            className="category-icon"
                                            style={{
                                                backgroundColor: `${category.color}22`,
                                                color: category.color,
                                            }}
                                        >
                                            {category.icon}
                                        </div>
                                        <div className="expense-info">
                                            <strong>
                                                {item.note || category.label}
                                            </strong>
                                            <span>
                                                {category.label} ·{" "}
                                                {formatDate(item.date)}
                                            </span>
                                        </div>
                                        <strong className="expense-value">
                                            -฿{formatMoney(item.amount)}
                                        </strong>
                                        <button
                                            className="small-delete"
                                            onClick={() =>
                                                removeExpense(item.id)
                                            }
                                            aria-label="ลบรายการ"
                                        >
                                            <Icon name="trash" size={17} />
                                        </button>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="empty-card">
                                เดือนนี้ยังไม่มีรายการ
                            </div>
                        )}
                    </div>
                </div>
            )}
            {modal && (
                <ExpenseModal
                    expense={modal}
                    onClose={() => setModal(null)}
                    onSave={saveExpense}
                    onDelete={
                        modal.id
                            ? () => {
                                  removeExpense(modal.id);
                                  setModal(null);
                              }
                            : null
                    }
                />
            )}
        </main>
    );
}

function ExpenseModal({ expense, onClose, onSave, onDelete }) {
    const [form, setForm] = useState(expense);
    const [error, setError] = useState("");
    const update = (key, value) =>
        setForm((current) => ({ ...current, [key]: value }));
    const submit = (event) => {
        event.preventDefault();
        if (!Number.isFinite(Number(form.amount)) || Number(form.amount) <= 0)
            return setError("กรุณาใส่จำนวนเงินที่มากกว่า 0");
        if (!form.date) return setError("กรุณาเลือกวันที่");
        onSave(form);
    };
    return (
        <div
            className="modal-backdrop"
            role="presentation"
            onMouseDown={(event) =>
                event.target === event.currentTarget && onClose()
            }
        >
            <form className="expense-modal" onSubmit={submit}>
                <div className="modal-top">
                    <div>
                        <p className="eyebrow">
                            {expense.id ? "แก้ไขรายการ" : "รายการใหม่"}
                        </p>
                        <h2>
                            {expense.id ? "ปรับรายละเอียด" : "เพิ่มรายจ่าย"}
                        </h2>
                    </div>
                    <button
                        type="button"
                        className="close-button"
                        onClick={onClose}
                        aria-label="ปิด"
                    >
                        <Icon name="close" />
                    </button>
                </div>
                <label>
                    จำนวนเงิน (บาท)
                    <input
                        className="amount-input"
                        type="number"
                        min="0.01"
                        step="0.01"
                        inputMode="decimal"
                        placeholder="0.00"
                        value={form.amount}
                        onChange={(event) =>
                            update("amount", event.target.value)
                        }
                    />
                </label>
                <label>
                    หมวดหมู่
                    <div className="category-picker">
                        {CATEGORIES.map((category) => (
                            <button
                                type="button"
                                className={
                                    form.category === category.key
                                        ? "selected"
                                        : ""
                                }
                                key={category.key}
                                onClick={() => update("category", category.key)}
                            >
                                <span>{category.icon}</span>
                                {category.label}
                            </button>
                        ))}
                    </div>
                </label>
                <label>
                    วันที่
                    <input
                        type="date"
                        value={form.date}
                        onChange={(event) => update("date", event.target.value)}
                    />
                </label>
                <label>
                    หมายเหตุ <span className="optional">(ไม่บังคับ)</span>
                    <input
                        type="text"
                        placeholder="เช่น ข้าวกลางวัน"
                        maxLength="60"
                        value={form.note || ""}
                        onChange={(event) => update("note", event.target.value)}
                    />
                </label>
                {error && <p className="form-error">{error}</p>}
                <button className="save-button" type="submit">
                    บันทึกรายการ
                </button>
                {onDelete && (
                    <button
                        type="button"
                        className="delete-button"
                        onClick={onDelete}
                    >
                        <Icon name="trash" size={17} /> ลบรายการนี้
                    </button>
                )}
            </form>
        </div>
    );
}

export default App;
