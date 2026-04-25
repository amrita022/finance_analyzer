import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { expenseService } from "../services/expenseService";
import { formatCurrency } from "../utils/formatCurrency";
import { CATEGORIES, CATEGORY_COLORS } from "../utils/constants";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import AppSidebar from "../components/AppSidebar";

export default function ExpenseHistory() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterFrom, setFilterFrom] = useState("");
  const [filterTo, setFilterTo] = useState("");
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    expenseService.getAll().then((data) => {
      setExpenses(data || []);
      setLoading(false);
    });
  }, []);

  const filtered = expenses
    .filter((e) => e.description.toLowerCase().includes(search.toLowerCase()))
    .filter((e) => filterCategory ? e.category === filterCategory : true)
    .filter((e) => filterFrom ? new Date(e.date) >= new Date(filterFrom) : true)
    .filter((e) => filterTo ? new Date(e.date) <= new Date(filterTo) : true)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const handleDelete = async (expenseId) => {
    if (!confirm("Delete this expense?")) return;
    await expenseService.delete(expenseId);
    setExpenses(expenses.filter((e) => e.expenseId !== expenseId));
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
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
          <h1 style={{ fontSize: 22, fontWeight: 700, color: "var(--text-primary)", margin: 0, letterSpacing: "-0.5px" }}>Expense History</h1>
          <p style={{ fontSize: 12, color: "var(--text-subtle)", margin: "4px 0 0" }}>View and manage all your expenses</p>
        </div>

        <div style={{ background: "var(--surface-bg)", border: "1px solid var(--border-subtle)", borderRadius: 14, padding: "14px", marginBottom: 16, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10 }}>
          <input type="text" placeholder="Search description..." value={search} onChange={(e) => setSearch(e.target.value)}
            style={{ padding: "10px 12px", borderRadius: 10, border: "1px solid var(--border-subtle)", background: "var(--surface-inner)", color: "var(--text-primary)", fontSize: 13, outline: "none" }} />
          <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}
            style={{ padding: "10px 12px", borderRadius: 10, border: "1px solid var(--border-subtle)", background: "var(--surface-inner)", color: "var(--text-primary)", fontSize: 13, outline: "none" }}>
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input type="date" value={filterFrom} onChange={(e) => setFilterFrom(e.target.value)}
            style={{ padding: "10px 12px", borderRadius: 10, border: "1px solid var(--border-subtle)", background: "var(--surface-inner)", color: "var(--text-primary)", fontSize: 13, outline: "none" }} />
          <input type="date" value={filterTo} onChange={(e) => setFilterTo(e.target.value)}
            style={{ padding: "10px 12px", borderRadius: 10, border: "1px solid var(--border-subtle)", background: "var(--surface-inner)", color: "var(--text-primary)", fontSize: 13, outline: "none" }} />
        </div>

        <div style={{ background: "var(--surface-bg)", border: "1px solid var(--border-subtle)", borderRadius: 14, overflow: "hidden" }}>
          {filtered.length === 0 ? (
            <p style={{ textAlign: "center", color: "var(--text-subtle)", padding: "40px 20px", margin: 0 }}>No expenses found</p>
          ) : (
            <div>
              {filtered.map((e) => (
                <div key={e.expenseId} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 18px", borderBottom: "1px solid var(--border-subtle)", transition: "background-color 0.2s" }} onMouseEnter={(el) => el.currentTarget.style.backgroundColor = "var(--surface-hover)"} onMouseLeave={(el) => el.currentTarget.style.backgroundColor = "transparent"}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: CATEGORY_COLORS[e.category] || "#ccc", flexShrink: 0 }} />
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", margin: 0 }}>{e.description}</p>
                      <p style={{ fontSize: 11, color: "var(--text-subtle)", margin: "3px 0 0" }}>{e.category} · {new Date(e.date).toLocaleDateString("en-IN")}</p>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                    <p style={{ fontSize: 13, fontWeight: 700, color: "#f87171", margin: 0 }}>-{formatCurrency(e.amount)}</p>
                    <button onClick={() => handleDelete(e.expenseId)} style={{ background: "none", border: "none", color: "#f87171", fontSize: 11, cursor: "pointer", padding: 0, opacity: 0.8 }} onMouseEnter={(el) => el.currentTarget.style.opacity = "1"} onMouseLeave={(el) => el.currentTarget.style.opacity = "0.8"}>Delete</button>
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
