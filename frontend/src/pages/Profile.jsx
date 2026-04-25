import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { userService } from "../services/userService";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import AppSidebar from "../components/AppSidebar";

export default function Profile() {
  const [name, setName] = useState("");
  const [college, setCollege] = useState("");
  const [monthlyIncome, setMonthlyIncome] = useState("");
  const [notifications, setNotifications] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const { isDark, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    userService.getProfile().then((p) => {
      if (p) {
        setName(p.name || "");
        setCollege(p.college || "");
        setMonthlyIncome(p.monthlyIncome || "");
        setNotifications(Notification.permission === "granted");
      }
      setLoading(false);
    });
  }, []);

  const handleNotificationToggle = async () => {
    if (notifications) {
      setNotifications(false);
      return;
    }
    if (!("Notification" in window)) {
      alert("Your browser doesn't support notifications");
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      setNotifications(true);
      new Notification("FinanceAI Alerts Enabled!", {
        body: "You'll be notified when spending crosses 80% of any budget.",
        icon: "https://cdn-icons-png.flaticon.com/512/2645/2645890.png",
      });
    } else {
      setNotifications(false);
      alert("Please enable notifications in your browser settings.");
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await userService.updateProfile({
        name,
        college,
        monthlyIncome: Number(monthlyIncome),
        notifications,
        currency: "INR",
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  if (loading)
    return (
      <div style={{ display: "flex", minHeight: "100vh", background: "var(--app-bg)", fontFamily: "system-ui,sans-serif" }}>
        <AppSidebar user={user} onLogout={handleLogout} isDark={isDark} toggleTheme={toggleTheme} />
        <main style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <p style={{ color: "var(--text-subtle)", fontSize: 14 }}>Loading...</p>
        </main>
      </div>
    );

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--app-bg)", fontFamily: "system-ui,sans-serif" }}>
      <AppSidebar user={user} onLogout={handleLogout} isDark={isDark} toggleTheme={toggleTheme} />

      <main style={{ flex: 1, overflowY: "auto", padding: "28px 32px", minWidth: 0 }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: "var(--text-primary)", margin: 0, letterSpacing: "-0.5px" }}>Profile & Settings</h1>
          <p style={{ fontSize: 12, color: "var(--text-subtle)", margin: "4px 0 0" }}>Manage your profile and preferences</p>
        </div>

        <div style={{ maxWidth: 500 }}>
          <div style={{ background: "var(--surface-bg)", border: "1px solid var(--border-subtle)", borderRadius: 14, padding: "22px" }}>
            <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--text-primary)", marginBottom: 6 }}>Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid var(--border-subtle)", background: "var(--surface-inner)", color: "var(--text-primary)", fontSize: 13, outline: "none", boxSizing: "border-box" }}
                  placeholder="Your name"
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--text-primary)", marginBottom: 6 }}>College</label>
                <input
                  type="text"
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid var(--border-subtle)", background: "var(--surface-inner)", color: "var(--text-primary)", fontSize: 13, outline: "none", boxSizing: "border-box" }}
                  placeholder="Your college name"
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--text-primary)", marginBottom: 6 }}>Monthly Income / Budget (Rs.)</label>
                <input
                  type="number"
                  value={monthlyIncome}
                  onChange={(e) => setMonthlyIncome(e.target.value)}
                  style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid var(--border-subtle)", background: "var(--surface-inner)", color: "var(--text-primary)", fontSize: 13, outline: "none", boxSizing: "border-box" }}
                  placeholder="e.g. 10000"
                />
              </div>

              <hr style={{ border: "none", borderTop: "1px solid var(--border-subtle)", margin: "8px 0" }} />

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: 8 }}>
                <div>
                  <p style={{ fontSize: 12, fontWeight: 600, color: "var(--text-primary)", margin: 0 }}>Dark Mode</p>
                </div>
                <button
                  type="button"
                  onClick={toggleTheme}
                  style={{
                    width: 48,
                    height: 24,
                    borderRadius: 12,
                    background: isDark ? "var(--accent-color)" : "var(--border-subtle)",
                    border: "none",
                    cursor: "pointer",
                    position: "relative",
                    transition: "background-color 0.2s"
                  }}
                >
                  <span style={{
                    position: "absolute",
                    top: 2,
                    left: isDark ? 26 : 2,
                    width: 20,
                    height: 20,
                    background: "white",
                    borderRadius: "50%",
                    transition: "left 0.2s"
                  }} />
                </button>
              </div>

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: 8 }}>
                <div>
                  <p style={{ fontSize: 12, fontWeight: 600, color: "var(--text-primary)", margin: 0 }}>Budget Notifications</p>
                  <p style={{ fontSize: 11, color: "var(--text-subtle)", margin: "3px 0 0" }}>Alert at 80% budget usage</p>
                </div>
                <button
                  type="button"
                  onClick={handleNotificationToggle}
                  style={{
                    width: 48,
                    height: 24,
                    borderRadius: 12,
                    background: notifications ? "var(--accent-color)" : "var(--border-subtle)",
                    border: "none",
                    cursor: "pointer",
                    position: "relative",
                    transition: "background-color 0.2s"
                  }}
                >
                  <span style={{
                    position: "absolute",
                    top: 2,
                    left: notifications ? 26 : 2,
                    width: 20,
                    height: 20,
                    background: "white",
                    borderRadius: "50%",
                    transition: "left 0.2s"
                  }} />
                </button>
              </div>

              {Notification.permission === "denied" && (
                <p style={{ fontSize: 11, color: "#f87171", margin: 0 }}>
                  Notifications are blocked in your browser. Go to browser settings → Site Settings → Notifications to allow them.
                </p>
              )}

              <div style={{ paddingTop: 8 }}>
                <p style={{ fontSize: 11, color: "var(--text-subtle)", margin: 0 }}>Currency</p>
                <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", margin: "4px 0 0" }}>Indian Rupee (Rs.)</p>
              </div>

              {saved && (
                <p style={{ color: "#34d399", fontSize: 12, textAlign: "center", margin: 0 }}>✓ Profile saved successfully!</p>
              )}

              <button
                type="submit"
                disabled={saving}
                style={{
                  padding: "12px 16px",
                  background: "var(--accent-color)",
                  border: "none",
                  borderRadius: 10,
                  color: "white",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                  opacity: saving ? 0.6 : 1,
                  transition: "opacity 0.2s"
                }}
              >
                {saving ? "Saving..." : "Save Profile"}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
