import { useState, useEffect, useMemo } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { expenseService } from "../services/expenseService";
import { insightService } from "../services/insightService";
import { userService } from "../services/userService";
import { formatCurrency } from "../utils/formatCurrency";
import { CATEGORY_COLORS } from "../utils/constants";
import AppSidebar from "../components/AppSidebar";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const Icon = ({ d, size = 16, color = "currentColor" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ flexShrink: 0 }}
  >
    {(Array.isArray(d) ? d : [d]).map((p, i) => (
      <path key={i} d={p} />
    ))}
  </svg>
);

const IC = {
  dashboard: ["M3 3h7v7H3z", "M14 3h7v7h-7z", "M3 14h7v7H3z", "M14 14h7v7h-7z"],
  plus: ["M12 5v14", "M5 12h14"],
  bulb: [
    "M12 2a7 7 0 0 1 7 7c0 2-1 3.9-3 5.5S13.5 18 13 20.5c-.5-2.5-2-4.9-4-6.5C7 11.1 5 9 5 9a7 7 0 0 1 7-7z",
    "M9 21h6",
  ],
  wallet: [
    "M21 12V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5z",
    "M16 12a1 1 0 1 0 0 2 1 1 0 0 0 0-2z",
  ],
  user: ["M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2", "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"],
  trendUp: ["M22 7l-8.5 8.5-5-5L2 17", "M16 7h6v6"],
  trendDown: ["M22 17l-8.5-8.5-5 5L2 7", "M16 17h6v-6"],
  rupee: ["M6 3h12", "M6 8h12", "M9 3c0 5.4-3 9-3 9h12s-3-3.6-3-9", "M6 21l6-9"],
  arrowUR: ["M7 17L17 7", "M7 7h10v10"],
  logout: ["M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", "M16 17l5-5-5-5", "M21 12H9"],
  sun: "M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z",
  moon: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z",
};

const DarkTip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background: "var(--surface-inner)",
        border: "1px solid var(--border-subtle)",
        borderRadius: 8,
        padding: "8px 12px",
      }}
    >
      {label && <p style={{ fontSize: 10, color: "var(--text-muted)", margin: "0 0 2px" }}>{label}</p>}
      <p style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)", margin: 0 }}>{formatCurrency(payload[0].value)}</p>
    </div>
  );
};

export default function Insights() {
  const [expenses, setExpenses] = useState([]);
  const [profile, setProfile] = useState(null);
  const [insights, setInsights] = useState("");
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [rangeMode, setRangeMode] = useState("weekly");
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const [expenseData, userProfile] = await Promise.all([expenseService.getAll(), userService.getProfile()]);
        setExpenses(expenseData || []);
        setProfile(userProfile || {});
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
  const prevMonthDate = new Date(currentYear, currentMonth - 1, 1);

  const monthlyExpenses = useMemo(
    () =>
      expenses.filter((e) => {
        const d = new Date(e.date);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      }),
    [expenses, currentMonth, currentYear]
  );

  const previousMonthExpenses = useMemo(
    () =>
      expenses.filter((e) => {
        const d = new Date(e.date);
        return d.getMonth() === prevMonthDate.getMonth() && d.getFullYear() === prevMonthDate.getFullYear();
      }),
    [expenses, prevMonthDate]
  );

  const totalSpent = monthlyExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const previousSpent = previousMonthExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const momDelta = totalSpent - previousSpent;
  const momPct = previousSpent > 0 ? (momDelta / previousSpent) * 100 : null;

  const weeklyData = useMemo(() => {
    const buckets = [
      { label: "W1", value: 0 },
      { label: "W2", value: 0 },
      { label: "W3", value: 0 },
      { label: "W4", value: 0 },
      { label: "W5", value: 0 },
    ];

    monthlyExpenses.forEach((e) => {
      const day = new Date(e.date).getDate();
      const weekIdx = Math.min(Math.floor((day - 1) / 7), 4);
      buckets[weekIdx].value += Number(e.amount || 0);
    });

    return buckets;
  }, [monthlyExpenses]);

  const monthlyTrendData = useMemo(
    () =>
      Array.from({ length: 6 }, (_, i) => {
        const d = new Date(currentYear, currentMonth - (5 - i), 1);
        const m = d.getMonth();
        const y = d.getFullYear();
        const value = expenses
          .filter((e) => {
            const ed = new Date(e.date);
            return ed.getMonth() === m && ed.getFullYear() === y;
          })
          .reduce((sum, e) => sum + Number(e.amount || 0), 0);

        return {
          label: `${MONTHS[m]} ${String(y).slice(-2)}`,
          value,
        };
      }),
    [expenses, currentMonth, currentYear]
  );

  const categoryBreakdown = useMemo(
    () =>
      Object.entries(
        monthlyExpenses.reduce((acc, e) => {
          acc[e.category] = (acc[e.category] || 0) + Number(e.amount || 0);
          return acc;
        }, {})
      )
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value),
    [monthlyExpenses]
  );

  const topCategory = categoryBreakdown[0];
  const avgWeekly = weeklyData.reduce((sum, w) => sum + w.value, 0) / 5;

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const handleGenerateInsights = async () => {
    setGenerating(true);
    try {
      const result = await insightService.generate(monthlyExpenses, profile?.monthlyIncome || 10000);
      setInsights(result.insights || "");
    } catch (err) {
      console.error(err);
    } finally {
      setGenerating(false);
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
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: "var(--text-primary)", margin: 0, letterSpacing: "-0.5px" }}>Insights</h1>
            <p style={{ fontSize: 12, color: "var(--text-subtle)", margin: "4px 0 0" }}>
              {MONTHS[currentMonth]} {currentYear} spending intelligence and trends
            </p>
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              onClick={() => setRangeMode("weekly")}
              style={{
                border: "1px solid var(--border-subtle)",
                background: rangeMode === "weekly" ? "rgba(99,102,241,0.16)" : "var(--surface-inner)",
                color: rangeMode === "weekly" ? "var(--text-primary)" : "var(--text-subtle)",
                borderRadius: 10,
                padding: "7px 10px",
                fontSize: 11,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Weekly
            </button>
            <button
              type="button"
              onClick={() => setRangeMode("monthly")}
              style={{
                border: "1px solid var(--border-subtle)",
                background: rangeMode === "monthly" ? "rgba(99,102,241,0.16)" : "var(--surface-inner)",
                color: rangeMode === "monthly" ? "var(--text-primary)" : "var(--text-subtle)",
                borderRadius: 10,
                padding: "7px 10px",
                fontSize: 11,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Monthly
            </button>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 20 }}>
          <div style={{ background: "var(--surface-bg)", border: "1px solid var(--border-subtle)", borderRadius: 14, padding: "18px 20px" }}>
            <p style={{ fontSize: 11, color: "var(--text-muted)", margin: "0 0 10px", fontWeight: 500 }}>Total Spent</p>
            <p style={{ fontSize: 22, fontWeight: 700, margin: "0 0 3px", color: "var(--text-primary)", letterSpacing: "-0.5px" }}>{formatCurrency(totalSpent)}</p>
            <p style={{ fontSize: 10, color: "var(--text-faint)", margin: 0 }}>{monthlyExpenses.length} transactions</p>
          </div>

          <div style={{ background: "var(--surface-bg)", border: "1px solid var(--border-subtle)", borderRadius: 14, padding: "18px 20px" }}>
            <p style={{ fontSize: 11, color: "var(--text-muted)", margin: "0 0 10px", fontWeight: 500 }}>Month-over-Month</p>
            <p
              style={{
                fontSize: 22,
                fontWeight: 700,
                margin: "0 0 3px",
                color: momDelta <= 0 ? "#34d399" : "#f87171",
                letterSpacing: "-0.5px",
              }}
            >
              {momPct === null ? "N/A" : `${momPct > 0 ? "+" : ""}${momPct.toFixed(1)}%`}
            </p>
            <p style={{ fontSize: 10, color: "var(--text-faint)", margin: 0 }}>
              {momDelta > 0 ? "Higher" : "Lower"} by {formatCurrency(Math.abs(momDelta))}
            </p>
          </div>

          <div style={{ background: "var(--surface-bg)", border: "1px solid var(--border-subtle)", borderRadius: 14, padding: "18px 20px" }}>
            <p style={{ fontSize: 11, color: "var(--text-muted)", margin: "0 0 10px", fontWeight: 500 }}>Top Category</p>
            <p style={{ fontSize: 20, fontWeight: 700, margin: "0 0 3px", color: "var(--text-primary)", letterSpacing: "-0.5px" }}>
              {topCategory?.name || "-"}
            </p>
            <p style={{ fontSize: 10, color: "var(--text-faint)", margin: 0 }}>
              {topCategory ? formatCurrency(topCategory.value) : "No data this month"}
            </p>
          </div>

          <div style={{ background: "var(--surface-bg)", border: "1px solid var(--border-subtle)", borderRadius: 14, padding: "18px 20px" }}>
            <p style={{ fontSize: 11, color: "var(--text-muted)", margin: "0 0 10px", fontWeight: 500 }}>Average Weekly Spend</p>
            <p style={{ fontSize: 22, fontWeight: 700, margin: "0 0 3px", color: "var(--text-primary)", letterSpacing: "-0.5px" }}>{formatCurrency(avgWeekly)}</p>
            <p style={{ fontSize: 10, color: "var(--text-faint)", margin: 0 }}>Based on current month</p>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1.35fr 1fr", gap: 16, marginBottom: 18 }}>
          <div style={{ background: "var(--surface-bg)", border: "1px solid var(--border-subtle)", borderRadius: 14, padding: "20px 22px" }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", margin: "0 0 16px" }}>
              {rangeMode === "weekly" ? "Weekly Spending Trend" : "6-Month Spending Trend"}
            </p>

            <ResponsiveContainer width="100%" height={190}>
              <AreaChart data={rangeMode === "weekly" ? weeklyData : monthlyTrendData}>
                <defs>
                  <linearGradient id="insightGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="label" tick={{ fill: "var(--text-faint)", fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip content={<DarkTip />} />
                <Area type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={2} fill="url(#insightGradient)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>

            {(rangeMode === "weekly" ? weeklyData : monthlyTrendData).every((d) => d.value === 0) && (
              <p style={{ color: "var(--text-dim)", textAlign: "center", margin: "8px 0 0", fontSize: 12 }}>
                No expense data to chart yet
              </p>
            )}
          </div>

          <div style={{ background: "var(--surface-bg)", border: "1px solid var(--border-subtle)", borderRadius: 14, padding: "20px 22px" }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", margin: "0 0 16px" }}>Top Spending Categories</p>

            {categoryBreakdown.length > 0 ? (
              <ResponsiveContainer width="100%" height={190}>
                <BarChart data={categoryBreakdown.slice(0, 5).map((c) => ({ name: c.name.slice(0, 8), value: c.value }))} barSize={20}>
                  <XAxis dataKey="name" tick={{ fill: "var(--text-faint)", fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip content={<DarkTip />} />
                  <Bar dataKey="value" fill="#6366f1" radius={[5, 5, 0, 0]} opacity={0.85} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p style={{ color: "var(--text-dim)", textAlign: "center", padding: "64px 0", fontSize: 13 }}>
                No category data yet
              </p>
            )}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div style={{ background: "var(--surface-bg)", border: "1px solid var(--border-subtle)", borderRadius: 14, padding: "20px 22px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", margin: 0 }}>Category Breakdown</p>
              <span style={{ fontSize: 11, color: "var(--text-subtle)" }}>{MONTHS[currentMonth]} {currentYear}</span>
            </div>

            {categoryBreakdown.length > 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {categoryBreakdown.map((item) => {
                  const width = totalSpent > 0 ? (item.value / totalSpent) * 100 : 0;
                  return (
                    <div key={item.name} style={{ display: "grid", gridTemplateColumns: "90px 1fr 80px", gap: 10, alignItems: "center" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span
                          style={{
                            width: 7,
                            height: 7,
                            borderRadius: 2,
                            background: CATEGORY_COLORS[item.name] || "#8884d8",
                            flexShrink: 0,
                          }}
                        />
                        <span style={{ fontSize: 11, color: "var(--text-subtle)" }}>{item.name}</span>
                      </div>

                      <div style={{ height: 6, borderRadius: 99, background: "var(--border-subtle)" }}>
                        <div
                          style={{
                            width: `${Math.max(width, 3)}%`,
                            height: "100%",
                            borderRadius: 99,
                            background: CATEGORY_COLORS[item.name] || "#6366f1",
                          }}
                        />
                      </div>

                      <span style={{ fontSize: 11, color: "var(--text-primary)", textAlign: "right", fontWeight: 600 }}>{formatCurrency(item.value)}</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p style={{ color: "var(--text-dim)", textAlign: "center", padding: "36px 0", fontSize: 13 }}>
                No expenses this month
              </p>
            )}
          </div>

          <div style={{ background: "var(--surface-bg)", border: "1px solid var(--border-subtle)", borderRadius: 14, padding: "20px 22px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", margin: 0 }}>AI Saving Tips</p>
              <button
                onClick={handleGenerateInsights}
                disabled={generating || monthlyExpenses.length === 0}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 3,
                  fontSize: 11,
                  color: "#6366f1",
                  background: "transparent",
                  border: "none",
                  cursor: generating || monthlyExpenses.length === 0 ? "not-allowed" : "pointer",
                  opacity: generating || monthlyExpenses.length === 0 ? 0.5 : 1,
                  fontWeight: 600,
                }}
              >
                {generating ? "Generating..." : "Generate Tips"} <Icon d={IC.arrowUR} size={11} color="#6366f1" />
              </button>
            </div>

            {insights ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {insights
                  .split("\n")
                  .filter((tip) => tip.trim())
                  .map((tip, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: "flex",
                        gap: 8,
                        alignItems: "flex-start",
                        padding: "9px 10px",
                        borderRadius: 10,
                        border: "1px solid rgba(99,102,241,0.25)",
                        background: "rgba(99,102,241,0.08)",
                      }}
                    >
                      <span style={{ color: "#818cf8", fontSize: 12 }}>•</span>
                      <p style={{ margin: 0, fontSize: 12, color: "var(--text-primary)", lineHeight: 1.4 }}>
                        {tip.replace(/^[-\s]*/, "")}
                      </p>
                    </div>
                  ))}
              </div>
            ) : (
              <p style={{ color: "var(--text-faint)", fontSize: 12, margin: "24px 0", textAlign: "center" }}>
                Generate AI tips using this month&apos;s real expenses.
              </p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
