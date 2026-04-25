import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  PieChart, Pie, Cell, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer,
  AreaChart, Area
} from "recharts";
import { expenseService } from "../services/expenseService";
import { budgetService } from "../services/budgetService";
import { formatCurrency } from "../utils/formatCurrency";
import { CATEGORY_COLORS } from "../utils/constants";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import AppSidebar from "../components/AppSidebar";

// ─── Tiny inline SVG icon helper ─────────────────────────────────────────────
const Icon = ({ d, size = 16, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
    style={{ flexShrink: 0 }}>
    {(Array.isArray(d) ? d : [d]).map((p, i) => <path key={i} d={p} />)}
  </svg>
);

const IC = {
  dashboard: ["M3 3h7v7H3z","M14 3h7v7h-7z","M3 14h7v7H3z","M14 14h7v7h-7z"],
  plus:      ["M12 5v14","M5 12h14"],
  bulb:      ["M12 2a7 7 0 0 1 7 7c0 2-1 3.9-3 5.5S13.5 18 13 20.5c-.5-2.5-2-4.9-4-6.5C7 11.1 5 9 5 9a7 7 0 0 1 7-7z","M9 21h6"],
  wallet:    ["M21 12V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5z","M16 12a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"],
  user:      ["M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2","M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"],
  trendUp:   ["M22 7l-8.5 8.5-5-5L2 17","M16 7h6v6"],
  trendDown: ["M22 17l-8.5-8.5-5 5L2 7","M16 17h6v-6"],
  rupee:     ["M6 3h12","M6 8h12","M9 3c0 5.4-3 9-3 9h12s-3-3.6-3-9","M6 21l6-9"],
  arrowUR:   ["M7 17L17 7","M7 7h10v10"],
  logout:    ["M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4","M16 17l5-5-5-5","M21 12H9"],
  sun:       "M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z",
  moon:      "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z",
  food:      ["M18 8h1a4 4 0 0 1 0 8h-1","M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z","M6 1v3","M10 1v3","M14 1v3"],
  travel:    ["M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v9a2 2 0 0 1-2 2h-2","M14 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0","M7 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0"],
  shopping:  ["M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z","M3 6h18","M16 10a4 4 0 0 1-8 0"],
  education: ["M4 19.5A2.5 2.5 0 0 1 6.5 17H20","M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"],
  entertain: ["M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"],
  health:    "M22 12h-4l-3 9L9 3l-3 9H2",
  other:     ["M12 12h.01","M19 12h.01","M5 12h.01"],
};

const CAT_ICON = {
  Food: IC.food, Travel: IC.travel, Shopping: IC.shopping,
  Education: IC.education, Entertainment: IC.entertain,
  Health: IC.health, Other: IC.other,
};

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

// ─── Dark tooltip ─────────────────────────────────────────────────────────────
const DarkTip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:"var(--surface-inner)", border:"1px solid var(--border-subtle)", borderRadius:8, padding:"8px 12px" }}>
      {label && <p style={{ fontSize:10, color: "var(--text-muted)", margin:"0 0 2px" }}>{label}</p>}
      <p style={{ fontSize:13, fontWeight:700, color:"var(--text-primary)", margin:0 }}>{formatCurrency(payload[0].value)}</p>
    </div>
  );
};

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, iconD, iconColor, iconBg }) {
  return (
    <div style={{ background: "var(--surface-bg)", border: "1px solid var(--border-subtle)", borderRadius:14, padding:"18px 20px" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12 }}>
        <p style={{ fontSize:11, color: "var(--text-muted)", margin:0, fontWeight:500 }}>{label}</p>
        <div style={{ width:30, height:30, borderRadius:8, background:iconBg, display:"flex", alignItems:"center", justifyContent:"center" }}>
          <Icon d={iconD} size={13} color={iconColor} />
        </div>
      </div>
      <p style={{ fontSize:22, fontWeight:700, margin:"0 0 3px", letterSpacing:"-0.5px", color:"var(--text-primary)" }}>{value}</p>
      <p style={{ fontSize:10, color: "var(--text-faint)", margin:0 }}>{sub}</p>
    </div>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────
export default function Dashboard() {
  const [expenses, setExpenses]   = useState([]);
  const [budgets, setBudgets]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const { user, logout }          = useAuth();
  const { isDark, toggleTheme }   = useTheme();
  const navigate                  = useNavigate();
  const location                  = useLocation();

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const [exp, bud] = await Promise.all([expenseService.getAll(), budgetService.getAll()]);
        setExpenses(exp || []);
        setBudgets(bud || []);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    })();
  }, [location]);

  const currentMonth    = new Date().getMonth();
  const monthlyExpenses = expenses.filter(e => new Date(e.date).getMonth() === currentMonth);
  const totalSpent      = monthlyExpenses.reduce((s, e) => s + e.amount, 0);

  const categoryData = Object.entries(
    monthlyExpenses.reduce((acc, e) => { acc[e.category] = (acc[e.category] || 0) + e.amount; return acc; }, {})
  ).map(([name, value]) => ({ name, value }));

  const areaData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(); d.setMonth(d.getMonth() - (5 - i));
    const m = d.getMonth();
    return {
      month: MONTHS[m],
      amount: expenses.filter(e => new Date(e.date).getMonth() === m).reduce((s, e) => s + e.amount, 0),
    };
  });

  const recent       = [...expenses].sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date)).slice(0, 5);
  const totalBudget  = budgets.reduce((s, b) => s + (b.monthlyLimit || 0), 0);
  const budgetPct    = totalBudget > 0 ? Math.min(Math.round((totalSpent / totalBudget) * 100), 100) : 0;
  const budgetOver   = budgetPct >= 80;

  const handleLogout = async () => { await logout(); navigate("/"); };

  const shell = (children) => (
    <div style={{ display:"flex", minHeight:"100vh", background: "var(--app-bg)", fontFamily:"system-ui,sans-serif" }}>
      <AppSidebar user={user} onLogout={handleLogout} isDark={isDark} toggleTheme={toggleTheme} />
      <main style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center" }}>
        {children}
      </main>
    </div>
  );

  if (loading) return shell(<p style={{ color: "var(--text-faint)", fontSize:14 }}>Loading...</p>);

  return (
    <div style={{ display:"flex", minHeight:"100vh", background: "var(--app-bg)", fontFamily:"system-ui,sans-serif" }}>
      <AppSidebar user={user} onLogout={handleLogout} isDark={isDark} toggleTheme={toggleTheme} />

      <main style={{ flex:1, overflowY:"auto", padding:"28px 32px", minWidth:0 }}>

        {/* Header */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:28 }}>
          <div>
            <h1 style={{ fontSize:22, fontWeight:700, color:"var(--text-primary)", margin:0, letterSpacing:"-0.5px" }}>Dashboard</h1>
            <p style={{ fontSize:12, color: "var(--text-subtle)", margin:"4px 0 0" }}>
              {MONTHS[currentMonth]} {new Date().getFullYear()} · Welcome back 👋
            </p>
          </div>
          <Link to="/add-expense" style={{ display:"flex", alignItems:"center", gap:7, padding:"9px 16px", background:"#6366f1", borderRadius:10, color:"#fff", textDecoration:"none", fontSize:12, fontWeight:600 }}>
            <Icon d={IC.plus} size={13} color="#fff" /> Add Expense
          </Link>
        </div>

        {/* Stat cards */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14, marginBottom:20 }}>
          <StatCard label="Total Spent This Month" value={formatCurrency(totalSpent)}  sub={`${monthlyExpenses.length} transactions`} iconD={IC.trendDown} iconColor="#f87171" iconBg="rgba(248,113,113,0.12)" />
          <StatCard label="Total Transactions"     value={monthlyExpenses.length}       sub="This month"        iconD={IC.rupee}     iconColor="#6366f1"   iconBg="rgba(99,102,241,0.15)" />
          <StatCard label="Categories Used"        value={categoryData.length}           sub="Active categories" iconD={IC.dashboard} iconColor="#a78bfa"   iconBg="rgba(167,139,250,0.12)" />
        </div>

        {/* Budget progress */}
        {totalBudget > 0 && (
          <div style={{ background: "var(--surface-bg)", border: "1px solid var(--border-subtle)", borderRadius:14, padding:"16px 22px", marginBottom:20 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
              <div>
                <p style={{ fontSize:13, fontWeight:600, color:"var(--text-primary)", margin:0 }}>Monthly Budget</p>
                <p style={{ fontSize:11, color: "var(--text-subtle)", margin:"2px 0 0" }}>{formatCurrency(totalSpent)} of {formatCurrency(totalBudget)} used</p>
              </div>
              <span style={{ fontSize:13, fontWeight:700, color: budgetOver ? "#f87171" : "#34d399" }}>{budgetPct}%</span>
            </div>
            <div style={{ height:6, background:"var(--border-subtle)", borderRadius:99 }}>
              <div style={{ height:"100%", borderRadius:99, width:`${budgetPct}%`, background: budgetOver ? "linear-gradient(90deg,#f87171,#ef4444)" : "linear-gradient(90deg,#6366f1,#818cf8)", transition:"width 0.6s ease" }} />
            </div>
            {budgetOver && <p style={{ fontSize:10, color:"#f87171", margin:"6px 0 0" }}>⚠️ Above 80% of your budget!</p>}
          </div>
        )}

        {/* Charts */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:18 }}>

          {/* Donut */}
          <div style={{ background: "var(--surface-bg)", border: "1px solid var(--border-subtle)", borderRadius:14, padding:"20px 22px" }}>
            <p style={{ fontSize:13, fontWeight:600, color:"var(--text-primary)", margin:"0 0 16px" }}>Spending by Category</p>
            {categoryData.length > 0 ? (
              <div style={{ display:"flex", gap:16, alignItems:"center" }}>
                <ResponsiveContainer width={130} height={130}>
                  <PieChart>
                    <Pie data={categoryData} cx="50%" cy="50%" innerRadius={36} outerRadius={56} dataKey="value" paddingAngle={3}>
                      {categoryData.map((e, i) => <Cell key={i} fill={CATEGORY_COLORS[e.name] || "#8884d8"} />)}
                    </Pie>
                    <Tooltip content={<DarkTip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ flex:1, display:"flex", flexDirection:"column", gap:7 }}>
                  {categoryData.slice(0,5).map(({ name, value }) => (
                    <div key={name} style={{ display:"flex", alignItems:"center", gap:7 }}>
                      <div style={{ width:7, height:7, borderRadius:2, flexShrink:0, background: CATEGORY_COLORS[name] || "#8884d8" }} />
                      <span style={{ fontSize:11, color:"var(--text-subtle)", flex:1 }}>{name}</span>
                      <span style={{ fontSize:11, fontWeight:600, color:"var(--text-primary)" }}>{formatCurrency(value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : <p style={{ color: "var(--text-dim)", textAlign:"center", padding:"40px 0", fontSize:13 }}>No expenses this month</p>}
          </div>

          {/* Area trend */}
          <div style={{ background: "var(--surface-bg)", border: "1px solid var(--border-subtle)", borderRadius:14, padding:"20px 22px" }}>
            <p style={{ fontSize:13, fontWeight:600, color:"var(--text-primary)", margin:"0 0 16px" }}>6-Month Trend</p>
            <ResponsiveContainer width="100%" height={130}>
              <AreaChart data={areaData}>
                <defs>
                  <linearGradient id="ig" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" tick={{ fill:"var(--text-faint)", fontSize:10 }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip content={<DarkTip />} />
                <Area type="monotone" dataKey="amount" stroke="#6366f1" strokeWidth={2} fill="url(#ig)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar + Transactions */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1.4fr", gap:16 }}>

          {/* Bar chart */}
          <div style={{ background: "var(--surface-bg)", border: "1px solid var(--border-subtle)", borderRadius:14, padding:"20px 22px" }}>
            <p style={{ fontSize:13, fontWeight:600, color:"var(--text-primary)", margin:"0 0 16px" }}>Category Breakdown</p>
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={categoryData.map(d => ({ name: d.name.slice(0,3), value: d.value }))} barSize={22}>
                  <XAxis dataKey="name" tick={{ fill:"var(--text-faint)", fontSize:10 }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip content={<DarkTip />} />
                  <Bar dataKey="value" fill="#6366f1" radius={[5,5,0,0]} opacity={0.85} />
                </BarChart>
              </ResponsiveContainer>
            ) : <p style={{ color: "var(--text-dim)", textAlign:"center", padding:"40px 0", fontSize:13 }}>No data yet</p>}
          </div>

          {/* Recent transactions */}
          <div style={{ background: "var(--surface-bg)", border: "1px solid var(--border-subtle)", borderRadius:14, padding:"20px 22px" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
              <p style={{ fontSize:13, fontWeight:600, color:"var(--text-primary)", margin:0 }}>Recent Transactions</p>
              <Link to="/history" style={{ fontSize:11, color:"#6366f1", textDecoration:"none", display:"flex", alignItems:"center", gap:3, fontWeight:500 }}>
                View all <Icon d={IC.arrowUR} size={11} color="#6366f1" />
              </Link>
            </div>
            {recent.length > 0 ? (
              <div style={{ display:"flex", flexDirection:"column", gap:2 }}>
                {recent.map((e) => {
                  const cc = CATEGORY_COLORS[e.category] || "#8884d8";
                  const ci = CAT_ICON[e.category] || IC.other;
                  return (
                    <div key={e.expenseId} style={{ display:"flex", alignItems:"center", gap:11, padding:"8px 10px", borderRadius:10 }}
                      onMouseEnter={ev => ev.currentTarget.style.background = "var(--border-soft)"}
                      onMouseLeave={ev => ev.currentTarget.style.background = "transparent"}
                    >
                      <div style={{ width:34, height:34, borderRadius:9, flexShrink:0, background:`${cc}18`, display:"flex", alignItems:"center", justifyContent:"center" }}>
                        <Icon d={ci} size={14} color={cc} />
                      </div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <p style={{ fontSize:12, fontWeight:500, color:"var(--text-primary)", margin:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{e.description}</p>
                        <p style={{ fontSize:10, color: "var(--text-faint)", margin:"2px 0 0" }}>
                          {e.category} · {new Date(e.date).toLocaleDateString("en-IN", { day:"numeric", month:"short" })}
                        </p>
                      </div>
                      <p style={{ fontSize:13, fontWeight:700, color:"#f87171", margin:0, flexShrink:0 }}>-{formatCurrency(e.amount)}</p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ textAlign:"center", padding:"32px 0" }}>
                <p style={{ color: "var(--text-faint)", fontSize:13, marginBottom:14 }}>No expenses yet</p>
                <Link to="/add-expense" style={{ padding:"8px 16px", background:"#6366f1", color:"#fff", borderRadius:8, textDecoration:"none", fontSize:12, fontWeight:600 }}>
                  Add your first expense
                </Link>
              </div>
            )}
          </div>
        </div>

      </main>
    </div>
  );
}