import { useState, useEffect, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { budgetService } from "../services/budgetService";
import { expenseService } from "../services/expenseService";
import { formatCurrency } from "../utils/formatCurrency";
import { CATEGORIES } from "../utils/constants";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import AppSidebar from "../components/AppSidebar";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function BudgetPlanner() {
  const [budgets, setBudgets] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [category, setCategory] = useState("");
  const [limit, setLimit] = useState("");
  const [carryForward, setCarryForward] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const [b, e] = await Promise.all([budgetService.getAll(), expenseService.getAll()]);
        setBudgets(b || []);
        setExpenses(e || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, [location]);

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const monthlyExpenses = useMemo(
    () =>
      expenses.filter((e) => {
        const d = new Date(e.date);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      }),
    [expenses, currentMonth, currentYear]
  );

  const spentByCategory = useMemo(
    () =>
      monthlyExpenses.reduce((acc, e) => {
        acc[e.category] = (acc[e.category] || 0) + Number(e.amount || 0);
        return acc;
      }, {}),
    [monthlyExpenses]
  );

  const rows = useMemo(
    () =>
      budgets
        .map((b) => {
          const spent = spentByCategory[b.category] || 0;
          const limitValue = Number(b.monthlyLimit || 0);
          const usedPct = limitValue > 0 ? Math.min((spent / limitValue) * 100, 100) : 0;
          const remaining = limitValue - spent;
          return {
            ...b,
            spent,
            remaining,
            usedPct,
            near: usedPct >= 80 && usedPct < 100,
            over: spent > limitValue,
          };
        })
        .sort((a, b) => b.usedPct - a.usedPct),
    [budgets, spentByCategory]
  );

  const totalBudget = rows.reduce((sum, r) => sum + Number(r.monthlyLimit || 0), 0);
  const totalSpent = rows.reduce((sum, r) => sum + r.spent, 0);
  const totalRemaining = totalBudget - totalSpent;
  const warningCount = rows.filter((r) => r.near || r.over).length;

  const availableCategories = CATEGORIES.filter((c) => !budgets.some((b) => b.category === c));

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await budgetService.set({ category, monthlyLimit: Number(limit), carryForward });
      const updated = await budgetService.getAll();
      setBudgets(updated || []);
      setCategory("");
      setLimit("");
      setCarryForward(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", minHeight: "100vh", background: "var(--app-bg)", fontFamily: "system-ui,sans-serif" }}>
        <AppSidebar user={user} onLogout={handleLogout} isDark={isDark} toggleTheme={toggleTheme} />
        <main style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <p style={{ color: "var(--text-subtle)", fontSize: 14 }}>Loading...</p>
        </main>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--app-bg)", fontFamily: "system-ui,sans-serif" }}>
      <AppSidebar user={user} onLogout={handleLogout} isDark={isDark} toggleTheme={toggleTheme} />

      <main style={{ flex: 1, overflowY: "auto", padding: "28px 32px", minWidth: 0 }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: "var(--text-primary)", margin: 0, letterSpacing: "-0.5px" }}>Budget Planner</h1>
          <p style={{ fontSize: 12, color: "var(--text-subtle)", margin: "4px 0 0" }}>
            {MONTHS[currentMonth]} {currentYear} category budgets and usage tracking
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 20 }}>
          <div style={{ background: "var(--surface-bg)", border: "1px solid var(--border-subtle)", borderRadius: 14, padding: "18px 20px" }}>
            <p style={{ fontSize: 11, color: "var(--text-muted)", margin: "0 0 10px", fontWeight: 500 }}>Total Budget</p>
            <p style={{ fontSize: 22, fontWeight: 700, margin: "0 0 3px", color: "var(--text-primary)", letterSpacing: "-0.5px" }}>{formatCurrency(totalBudget)}</p>
            <p style={{ fontSize: 10, color: "var(--text-faint)", margin: 0 }}>{rows.length} categories</p>
          </div>

          <div style={{ background: "var(--surface-bg)", border: "1px solid var(--border-subtle)", borderRadius: 14, padding: "18px 20px" }}>
            <p style={{ fontSize: 11, color: "var(--text-muted)", margin: "0 0 10px", fontWeight: 500 }}>Used This Month</p>
            <p style={{ fontSize: 22, fontWeight: 700, margin: "0 0 3px", color: "#f87171", letterSpacing: "-0.5px" }}>{formatCurrency(totalSpent)}</p>
            <p style={{ fontSize: 10, color: "var(--text-faint)", margin: 0 }}>{monthlyExpenses.length} transactions</p>
          </div>

          <div style={{ background: "var(--surface-bg)", border: "1px solid var(--border-subtle)", borderRadius: 14, padding: "18px 20px" }}>
            <p style={{ fontSize: 11, color: "var(--text-muted)", margin: "0 0 10px", fontWeight: 500 }}>Remaining</p>
            <p style={{ fontSize: 22, fontWeight: 700, margin: "0 0 3px", color: totalRemaining < 0 ? "#f87171" : "#34d399", letterSpacing: "-0.5px" }}>
              {formatCurrency(totalRemaining)}
            </p>
            <p style={{ fontSize: 10, color: "var(--text-faint)", margin: 0 }}>
              {totalRemaining < 0 ? "Budget exceeded" : "Still available"}
            </p>
          </div>

          <div style={{ background: "var(--surface-bg)", border: "1px solid var(--border-subtle)", borderRadius: 14, padding: "18px 20px" }}>
            <p style={{ fontSize: 11, color: "var(--text-muted)", margin: "0 0 10px", fontWeight: 500 }}>Warnings</p>
            <p style={{ fontSize: 22, fontWeight: 700, margin: "0 0 3px", color: warningCount > 0 ? "#f59e0b" : "#34d399", letterSpacing: "-0.5px" }}>
              {warningCount}
            </p>
            <p style={{ fontSize: 10, color: "var(--text-faint)", margin: 0 }}>Near or over 80%</p>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div style={{ background: "var(--surface-bg)", border: "1px solid var(--border-subtle)", borderRadius: 14, padding: "20px 22px" }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", margin: "0 0 16px" }}>Set Category Budget</p>

            <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: 10,
                  border: "1px solid var(--border-subtle)",
                  background: "var(--surface-inner)",
                  color: "var(--text-primary)",
                  fontSize: 13,
                  outline: "none",
                }}
              >
                <option value="" style={{ background: "var(--surface-inner)", color: "var(--text-subtle)" }}>
                  Select category
                </option>
                {(category ? CATEGORIES : availableCategories).map((c) => (
                  <option key={c} value={c} style={{ background: "var(--surface-inner)", color: "var(--text-primary)" }}>
                    {c}
                  </option>
                ))}
              </select>

              <input
                type="number"
                placeholder="Monthly limit (Rs.)"
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: 10,
                  border: "1px solid var(--border-subtle)",
                  background: "var(--surface-inner)",
                  color: "var(--text-primary)",
                  fontSize: 13,
                  outline: "none",
                }}
              />

              <button
                type="button"
                onClick={() => setCarryForward(!carryForward)}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "10px 12px",
                  borderRadius: 10,
                  border: "1px solid var(--border-subtle)",
                  background: "var(--surface-inner)",
                  color: "var(--text-primary)",
                  fontSize: 12,
                  cursor: "pointer",
                }}
              >
                Carry forward unused amount
                <span style={{ color: carryForward ? "#6366f1" : "var(--text-subtle)", fontWeight: 600 }}>
                  {carryForward ? "ON" : "OFF"}
                </span>
              </button>

              <button
                type="submit"
                disabled={saving}
                style={{
                  width: "100%",
                  padding: "10px 16px",
                  background: "#6366f1",
                  borderRadius: 10,
                  color: "#fff",
                  border: "none",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: saving ? "not-allowed" : "pointer",
                  opacity: saving ? 0.6 : 1,
                }}
              >
                {saving ? "Saving..." : "Set Budget"}
              </button>
            </form>
          </div>

          <div style={{ background: "var(--surface-bg)", border: "1px solid var(--border-subtle)", borderRadius: 14, padding: "20px 22px" }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", margin: "0 0 16px" }}>Budget Alerts</p>
            {rows.filter((r) => r.near || r.over).length === 0 ? (
              <p style={{ color: "var(--text-subtle)", fontSize: 12, margin: 0 }}>No alerts right now. Your budgets are healthy.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {rows
                  .filter((r) => r.near || r.over)
                  .map((r) => (
                    <div
                      key={r.category}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "9px 10px",
                        borderRadius: 10,
                        border: `1px solid ${r.over ? "rgba(248,113,113,0.3)" : "rgba(245,158,11,0.3)"}`,
                        background: r.over ? "rgba(248,113,113,0.08)" : "rgba(245,158,11,0.08)",
                      }}
                    >
                      <span style={{ fontSize: 12, color: "var(--text-primary)", fontWeight: 500 }}>{r.category}</span>
                      <span style={{ fontSize: 11, color: r.over ? "#f87171" : "#f59e0b", fontWeight: 700 }}>
                        {r.over ? "Exceeded" : `${Math.round(r.usedPct)}% used`}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>

        <div style={{ marginTop: 16, background: "var(--surface-bg)", border: "1px solid var(--border-subtle)", borderRadius: 14, padding: "20px 22px" }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", margin: "0 0 14px" }}>Budget by Category</p>

          {rows.length === 0 ? (
            <p style={{ color: "var(--text-faint)", textAlign: "center", padding: "26px 0", fontSize: 13 }}>No budgets set yet</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {rows.map((r) => (
                <div key={r.category} style={{ padding: "10px 12px", borderRadius: 10, border: "1px solid var(--border-soft)", background: "var(--surface-inner)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                    <span style={{ fontSize: 12, color: "var(--text-primary)", fontWeight: 600 }}>{r.category}</span>
                    <span style={{ fontSize: 11, color: "var(--text-subtle)" }}>
                      {formatCurrency(r.spent)} / {formatCurrency(r.monthlyLimit)}
                    </span>
                  </div>

                  <div style={{ height: 6, background: "var(--border-subtle)", borderRadius: 99, marginBottom: 6 }}>
                    <div
                      style={{
                        height: "100%",
                        borderRadius: 99,
                        width: `${r.usedPct}%`,
                        background: r.over
                          ? "linear-gradient(90deg,#f87171,#ef4444)"
                          : r.near
                            ? "linear-gradient(90deg,#f59e0b,#fbbf24)"
                            : "linear-gradient(90deg,#6366f1,#818cf8)",
                        transition: "width 0.6s ease",
                      }}
                    />
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 10, color: "var(--text-subtle)" }}>
                      {r.over ? "Over by" : "Remaining"} {formatCurrency(Math.abs(r.remaining))}
                    </span>
                    {r.near && !r.over && <span style={{ fontSize: 10, color: "#f59e0b" }}>Near limit</span>}
                    {r.over && <span style={{ fontSize: 10, color: "#f87171" }}>Exceeded</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
