import { useNavigate } from "react-router-dom";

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
  logout: ["M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", "M16 17l5-5-5-5", "M21 12H9"],
  sun: "M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z",
  moon: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z",
};

const NAV = [
  { label: "Dashboard", icon: IC.dashboard, path: "/dashboard" },
  { label: "Add Expense", icon: IC.plus, path: "/add-expense" },
  { label: "Insights", icon: IC.bulb, path: "/insights" },
  { label: "Budget Planner", icon: IC.wallet, path: "/budget" },
  { label: "Profile", icon: IC.user, path: "/profile" },
];

export default function AppSidebar({ user, onLogout, isDark, toggleTheme }) {
  const navigate = useNavigate();
  const path = window.location.pathname;
  const initials = (user?.username || "U").slice(0, 2).toUpperCase();

  return (
    <aside
      style={{
        width: 220,
        minWidth: 220,
        background: "var(--surface-inner)",
        borderRight: "1px solid var(--border-subtle)",
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        position: "sticky",
        top: 0,
      }}
    >
      <div style={{ padding: "22px 20px 18px", borderBottom: "1px solid var(--border-soft)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 10,
              background: "rgba(99,102,241,0.15)",
              border: "1px solid rgba(99,102,241,0.3)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon d={IC.trendUp} size={15} color="#6366f1" />
          </div>
          <span style={{ fontSize: 16, fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.3px" }}>FinanceAI</span>
        </div>
      </div>

      <div style={{ flex: 1, padding: "14px 0", overflowY: "auto" }}>
        <p
          style={{
            fontSize: 9,
            fontWeight: 600,
            color: "var(--text-dim)",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            padding: "0 20px 10px",
          }}
        >
          App
        </p>
        {NAV.map(({ label, icon, path: p }) => {
          const active = path === p;
          return (
            <button
              key={p}
              onClick={() => navigate(p)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                width: "100%",
                padding: "10px 20px",
                background: active ? "rgba(99,102,241,0.12)" : "transparent",
                border: "none",
                borderLeft: `2px solid ${active ? "#6366f1" : "transparent"}`,
                color: active ? "var(--text-primary)" : "var(--text-muted)",
                fontSize: 13,
                fontWeight: active ? 600 : 400,
                cursor: "pointer",
                textAlign: "left",
                transition: "all 0.15s",
              }}
              onMouseEnter={(e) => {
                if (!active) e.currentTarget.style.color = "var(--text-primary)";
              }}
              onMouseLeave={(e) => {
                if (!active) e.currentTarget.style.color = "var(--text-muted)";
              }}
            >
              <Icon d={icon} size={14} color={active ? "#6366f1" : "var(--text-subtle)"} />
              {label}
            </button>
          );
        })}
      </div>

      <div style={{ padding: "12px 20px", borderTop: "1px solid var(--border-subtle)" }}>
        <button
          onClick={toggleTheme}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 9,
            width: "100%",
            padding: "7px 0",
            background: "none",
            border: "none",
            color: "var(--text-muted)",
            fontSize: 12,
            cursor: "pointer",
            marginBottom: 4,
          }}
        >
          <Icon d={isDark ? IC.sun : IC.moon} size={13} color="var(--text-muted)" />
          {isDark ? "Light mode" : "Dark mode"}
        </button>
        <button
          onClick={onLogout}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 9,
            width: "100%",
            padding: "7px 0",
            background: "none",
            border: "none",
            color: "rgba(248,113,113,0.7)",
            fontSize: 12,
            cursor: "pointer",
          }}
        >
          <Icon d={IC.logout} size={13} color="rgba(248,113,113,0.7)" />
          Sign out
        </button>
      </div>

      <div
        style={{
          padding: "14px 20px",
          borderTop: "1px solid var(--border-subtle)",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            background: "linear-gradient(135deg,#6366f1,#a855f7)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 11,
            fontWeight: 700,
            color: "#fff",
            flexShrink: 0,
          }}
        >
          {initials}
        </div>
        <div style={{ minWidth: 0 }}>
          <p
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: "var(--text-primary)",
              margin: 0,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {user?.username || "Student"}
          </p>
          <p style={{ fontSize: 10, color: "var(--text-subtle)", margin: 0 }}>Free plan</p>
        </div>
      </div>
    </aside>
  );
}
