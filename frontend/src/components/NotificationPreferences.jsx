import { useState } from "react";
import axios from "axios";

export default function NotificationPreferences() {
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      setMessage("Please enter a valid email");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem("authToken");
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL || "http://localhost:3000"}/api/user/subscribe-notifications`,
        { email },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setIsSubscribed(true);
      setMessage("✓ Successfully subscribed! Check your email for confirmation.");
    } catch (err) {
      setMessage(err.response?.data?.error || "Failed to subscribe");
    } finally {
      setLoading(false);
    }
  };

  const handleUnsubscribe = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("authToken");
      await axios.post(
        `${import.meta.env.VITE_API_URL || "http://localhost:3000"}/api/user/unsubscribe-notifications`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setIsSubscribed(false);
      setEmail("");
      setMessage("✓ Unsubscribed from notifications");
    } catch (err) {
      setMessage(err.response?.data?.error || "Failed to unsubscribe");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: "var(--surface-bg)", border: "1px solid var(--border-subtle)", borderRadius: 14, padding: "22px" }}>
      <h3 style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)", margin: "0 0 16px" }}>Monthly Spending Notifications</h3>

      {!isSubscribed ? (
        <form onSubmit={handleSubscribe} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <p style={{ fontSize: 12, color: "var(--text-subtle)", margin: 0 }}>
            Get a detailed summary of your monthly spending on the 1st of each month
          </p>

          <div>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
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
                boxSizing: "border-box",
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              padding: "10px 16px",
              background: "var(--accent-color)",
              border: "none",
              borderRadius: 10,
              color: "white",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
              opacity: loading ? 0.6 : 1,
            }}
          >
            {loading ? "Subscribing..." : "Subscribe to Notifications"}
          </button>
        </form>
      ) : (
        <div style={{ padding: "12px", background: "var(--surface-inner)", borderRadius: 10 }}>
          <p style={{ fontSize: 12, color: "var(--text-success)", margin: "0 0 12px" }}>
            ✓ You're subscribed to monthly notifications at {email}
          </p>
          <button
            onClick={handleUnsubscribe}
            disabled={loading}
            style={{
              padding: "8px 14px",
              background: "transparent",
              border: "1px solid var(--border-subtle)",
              borderRadius: 8,
              color: "var(--text-primary)",
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
              opacity: loading ? 0.6 : 1,
            }}
          >
            {loading ? "Unsubscribing..." : "Unsubscribe"}
          </button>
        </div>
      )}

      {message && (
        <p style={{
          fontSize: 12,
          color: message.includes("✓") ? "var(--text-success)" : "#f87171",
          margin: "12px 0 0",
        }}>
          {message}
        </p>
      )}
    </div>
  );
}
