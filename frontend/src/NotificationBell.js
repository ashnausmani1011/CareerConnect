
import { useEffect, useState } from "react";

const API = "http://localhost:5000/api";

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch {
    user = null;
  }

  const isRecruiter =
    String(user?.role || "").trim().toLowerCase() === "recruiter";

  const endpoint = isRecruiter
    ? `${API}/recruiter/notifications`
    : `${API}/notifications`;

  async function loadNotifications() {
    if (!user?.email) return;

    try {
      const response = await fetch(
        `${endpoint}?email=${encodeURIComponent(user.email)}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not load notifications."
        );
      }

      setNotifications(
        Array.isArray(data)
          ? data
          : Array.isArray(data.notifications)
          ? data.notifications
          : []
      );

      setError("");
    } catch (err) {
      setError(err.message || "Could not load notifications.");
    }
  }

  useEffect(() => {
    loadNotifications();

    const interval = setInterval(loadNotifications, 20000);

    return () => clearInterval(interval);
  }, [user?.email, endpoint]);

  async function markAsRead(notification) {
    if (notification.isRead) return;

    try {
      const response = await fetch(
        `${endpoint}/${notification._id}/read`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: user.email,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not mark as read."
        );
      }

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === notification._id
            ? { ...item, isRead: true }
            : item
        )
      );

      setError("");
    } catch (err) {
      setError(err.message || "Could not mark as read.");
    }
  }

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  const styles = {
    wrapper: {
      position: "relative",
      display: "inline-block",
    },

    button: {
      position: "relative",
      border: "1px solid #e2e8f0",
      borderRadius: "12px",
      background: "#ffffff",
      color: "#172554",
      padding: "9px 12px",
      cursor: "pointer",
      fontSize: "22px",
      lineHeight: 1,
    },

    badge: {
      position: "absolute",
      top: "-7px",
      right: "-7px",
      minWidth: "18px",
      height: "18px",
      padding: "0 4px",
      borderRadius: "20px",
      background: "#ef4444",
      color: "#ffffff",
      fontSize: "11px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontWeight: "bold",
    },

    panel: {
      position: "absolute",
      top: "48px",
      right: 0,
      width: "320px",
      maxWidth: "85vw",
      background: "#ffffff",
      border: "1px solid #e2e8f0",
      borderRadius: "14px",
      boxShadow: "0 12px 35px rgba(15, 23, 42, 0.16)",
      zIndex: 1000,
      overflow: "hidden",
      color: "#172554",
    },

    heading: {
      padding: "15px 16px",
      borderBottom: "1px solid #e2e8f0",
      fontWeight: "bold",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    },

    list: {
      maxHeight: "350px",
      overflowY: "auto",
    },

    item: {
      padding: "13px 16px",
      borderBottom: "1px solid #f1f5f9",
      cursor: "pointer",
      textAlign: "left",
      width: "100%",
      display: "block",
      color: "#334155",
      background: "#ffffff",
      fontSize: "14px",
    },

    unreadItem: {
      background: "#eff6ff",
    },

    empty: {
      padding: "22px 16px",
      textAlign: "center",
      color: "#64748b",
      fontSize: "14px",
    },

    error: {
      padding: "10px 16px",
      color: "#b91c1c",
      fontSize: "12px",
    },

    refresh: {
      border: 0,
      background: "transparent",
      color: "#2563eb",
      cursor: "pointer",
      fontSize: "12px",
    },
  };

  return (
    <div style={styles.wrapper}>
      <button
        type="button"
        style={styles.button}
        aria-label="Notifications"
        aria-expanded={open}
        onClick={() => setOpen((previous) => !previous)}
      >
        🔔

        {unreadCount > 0 && (
          <span style={styles.badge}>
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div style={styles.panel}>
          <div style={styles.heading}>
            <span>Notifications</span>

            <button
              type="button"
              style={styles.refresh}
              onClick={loadNotifications}
            >
              Refresh
            </button>
          </div>

          {error && (
            <div style={styles.error} role="alert">
              {error}
            </div>
          )}

          <div style={styles.list}>
            {notifications.length === 0 ? (
              <div style={styles.empty}>
                No notifications yet.
              </div>
            ) : (
              notifications.map((notification) => (
                <button
                  type="button"
                  key={notification._id}
                  onClick={() => markAsRead(notification)}
                  style={{
                    ...styles.item,
                    ...(notification.isRead
                      ? {}
                      : styles.unreadItem),
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      gap: "8px",
                      alignItems: "flex-start",
                    }}
                  >
                    <span>
                      {notification.isRead ? "○" : "●"}
                    </span>

                    <span>
                      <strong>
                        {notification.title ||
                          notification.type ||
                          "Notification"}
                      </strong>

                      <span
                        style={{
                          display: "block",
                          marginTop: "5px",
                          lineHeight: 1.5,
                        }}
                      >
                        {notification.message ||
                          notification.text ||
                          "You have a new update."}
                      </span>

                      {notification.createdAt && (
                        <small
                          style={{
                            display: "block",
                            marginTop: "6px",
                            color: "#64748b",
                          }}
                        >
                          {new Date(
                            notification.createdAt
                          ).toLocaleString()}
                        </small>
                      )}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
