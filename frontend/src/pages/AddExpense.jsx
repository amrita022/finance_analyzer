import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { expenseService } from "../services/expenseService";
import { budgetService } from "../services/budgetService";
import { CATEGORIES } from "../utils/constants";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import AppSidebar from "../components/AppSidebar";

const requestNotificationPermission = async () => {
  if (!("Notification" in window)) return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission !== "denied") {
    const permission = await Notification.requestPermission();
    return permission === "granted";
  }
  return false;
};

const sendBudgetNotification = (category, spent, limit) => {
  if (Notification.permission !== "granted") return;
  const pct = Math.round((spent / limit) * 100);
  const icon = "https://cdn-icons-png.flaticon.com/512/2645/2645890.png";
  if (pct >= 100) {
    new Notification("Budget Exceeded!", {
      body: `You've exceeded your ${category} budget! Spent Rs.${spent} of Rs.${limit}.`,
      icon,
    });
  } else if (pct >= 80) {
    new Notification(`${category} Budget Alert ⚠️`, {
      body: `You've used ${pct}% of your ${category} budget. Rs.${limit - spent} remaining.`,
      icon,
    });
  }
};

export default function AddExpense() {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [category, setCategory] = useState("");
  const [categorizing, setCategorizing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notifEnabled, setNotifEnabled] = useState(false);
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "granted") {
      setNotifEnabled(true);
    }
  }, []);

  const handleEnableNotifications = async () => {
    const granted = await requestNotificationPermission();
    setNotifEnabled(granted);
  };

  const handleDescriptionBlur = async () => {
    if (!description) return;
    setCategorizing(true);
    try {
      const cat = await expenseService.categorize(description);
      setCategory(cat);
    } catch {
      setCategory("Other");
    } finally {
      setCategorizing(false);
    }
  };

  const checkBudgetAndNotify = async (savedCategory, savedAmount) => {
    try {
      const [budgets, expenses] = await Promise.all([
        budgetService.getAll(),
        expenseService.getAll(),
      ]);
      const budget = budgets?.find((b) => b.category === savedCategory);
      if (!budget) return;
      const currentMonth = new Date().getMonth();
      const totalSpent = expenses
        ?.filter((e) => e.category === savedCategory && new Date(e.date).getMonth() === currentMonth)
        .reduce((sum, e) => sum + e.amount, 0) || 0;
      sendBudgetNotification(savedCategory, totalSpent + savedAmount, budget.monthlyLimit);
    } catch (err) {
      console.error("Budget check failed:", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await expenseService.create({ amount: Number(amount), description, category, date });
      if (notifEnabled) await checkBudgetAndNotify(category, Number(amount));
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--app-bg)", fontFamily: "system-ui,sans-serif" }}>
      <AppSidebar user={user} onLogout={handleLogout} isDark={isDark} toggleTheme={toggleTheme} />

      <main style={{ flex: 1, overflowY: "auto", padding: "28px 32px", minWidth: 0 }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: "var(--text-primary)", margin: 0, letterSpacing: "-0.5px" }}>Add Expense</h1>
          <p style={{ fontSize: 12, color: "var(--text-subtle)", margin: "4px 0 0" }}>Record a new expense with AI-powered categorization</p>
        </div>

        <div style={{ maxWidth: 500 }}>
          {!notifEnabled && "Notification" in window && (
            <div style={{ background: "var(--surface-accent)", border: "1px solid var(--border-accent)", borderRadius: 12, padding: "14px 16px", marginBottom: 16, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
              <div>
                <p style={{ fontSize: 12, fontWeight: 600, color: "var(--text-primary)", margin: 0 }}>Enable budget alerts</p>
                <p style={{ fontSize: 11, color: "var(--text-subtle)", margin: "2px 0 0" }}>Get notified at 80% budget usage</p>
              </div>
              <button onClick={handleEnableNotifications}
                style={{ padding: "8px 14px", background: "var(--accent-color)", border: "none", borderRadius: 8, color: "white", fontSize: 12, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" }}>
                Enable
              </button>
            </div>
          )}

          {notifEnabled && (
            <div style={{ background: "var(--surface-success)", border: "1px solid var(--border-success)", borderRadius: 12, padding: "12px 14px", marginBottom: 16 }}>
              <p style={{ fontSize: 11, color: "var(--text-success)", margin: 0 }}>✓ Budget alerts enabled</p>
            </div>
          )}

          <div style={{ background: "var(--surface-bg)", border: "1px solid var(--border-subtle)", borderRadius: 14, padding: "22px" }}>
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--text-primary)", marginBottom: 6 }}>Amount (Rs.)</label>
                <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} required
                  style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid var(--border-subtle)", background: "var(--surface-inner)", color: "var(--text-primary)", fontSize: 13, outline: "none", boxSizing: "border-box" }}
                  placeholder="0" />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--text-primary)", marginBottom: 6 }}>Description</label>
                <input type="text" value={description} onChange={(e) => setDescription(e.target.value)}
                  onBlur={handleDescriptionBlur} required
                  style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid var(--border-subtle)", background: "var(--surface-inner)", color: "var(--text-primary)", fontSize: 13, outline: "none", boxSizing: "border-box" }}
                  placeholder="e.g. Swiggy biryani, Metro card" />
                {categorizing && <p style={{ fontSize: 11, color: "var(--accent-color)", margin: "4px 0 0" }}>AI is categorizing...</p>}
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--text-primary)", marginBottom: 6 }}>Category {categorizing && <span style={{ color: "var(--accent-color)" }}>(detecting...)</span>}</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} required
                  style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid var(--border-subtle)", background: "var(--surface-inner)", color: "var(--text-primary)", fontSize: 13, outline: "none", boxSizing: "border-box" }}>
                  <option value="">Select category</option>
                  {CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--text-primary)", marginBottom: 6 }}>Date</label>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required
                  style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid var(--border-subtle)", background: "var(--surface-inner)", color: "var(--text-primary)", fontSize: 13, outline: "none", boxSizing: "border-box" }} />
              </div>

              {error && <p style={{ color: "#f87171", fontSize: 12, margin: 0 }}>{error}</p>}

              <button type="submit" disabled={saving}
                style={{ padding: "12px 16px", background: "var(--accent-color)", border: "none", borderRadius: 10, color: "white", fontSize: 13, fontWeight: 600, cursor: "pointer", opacity: saving ? 0.6 : 1 }}>
                {saving ? "Saving..." : "Save Expense"}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
