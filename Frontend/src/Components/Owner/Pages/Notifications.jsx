
import { useCallback, useEffect, useState } from "react";
import {
  Bell,
  CheckCheck,
  Trash2,
  RefreshCw,
  CheckCircle,
  MessageSquare,
  UserPlus,
  CalendarClock,
  Settings,
} from "lucide-react";

import { useTheme } from "../../../Context/ThemeContext";

import {
  getOwnerNotifications,
  markOwnerNotificationRead,
  markAllOwnerNotificationsRead,
  deleteOwnerNotification,
} from "../../../Services/OwnerServices";

export const Notifications = () => {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  // ================= THEME COLORS =================

  const colors = {
    pageBg: isDark ? "#020617" : "#f8fafc",

    cardBg: isDark ? "#0f172a" : "#ffffff",
    cardBorder: isDark ? "#334155" : "#e2e8f0",

    heading: isDark ? "#f8fafc" : "#1e293b",
    text: isDark ? "#cbd5e1" : "#64748b",
    muted: isDark ? "#94a3b8" : "#94a3b8",

    unreadBg: isDark ? "#1e1635" : "#faf5ff",
    unreadBorder: isDark ? "#6b21a8" : "#e9d5ff",

    iconBg: isDark ? "#581c87" : "#f3e8ff",
    iconColor: isDark ? "#d8b4fe" : "#9333ea",

    buttonBg: isDark ? "#1e293b" : "#ffffff",
    buttonBorder: isDark ? "#334155" : "#e2e8f0",
    buttonText: isDark ? "#cbd5e1" : "#475569",

    divider: isDark ? "#334155" : "#f1f5f9",

    errorBg: isDark ? "#450a0a" : "#fef2f2",
    errorBorder: isDark ? "#7f1d1d" : "#fecaca",
    errorText: isDark ? "#fca5a5" : "#dc2626",
  };

  // ================= FETCH NOTIFICATIONS =================

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getOwnerNotifications();
      const data = response?.data;

      const notificationList = Array.isArray(data)
        ? data
        : Array.isArray(data?.notifications)
          ? data.notifications
          : Array.isArray(response?.notifications)
            ? response.notifications
            : [];

      setNotifications(notificationList);

      setUnreadCount(
        response?.unreadCount ??
          data?.unreadCount ??
          notificationList.filter((item) => !item.readAt).length
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to fetch notifications."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // ================= NOTIFICATION ICON =================

  const getNotificationIcon = (type) => {
    switch (type) {
      case "task_assigned":
      case "task_updated":
        return CheckCircle;

      case "comment_added":
        return MessageSquare;

      case "project_invitation":
      case "invitation_accepted":
        return UserPlus;

      case "due_date_reminder":
        return CalendarClock;

      case "system":
        return Settings;

      default:
        return Bell;
    }
  };

  // ================= FORMAT TIME =================

  const formatTime = (date) => {
    if (!date) return "Time unavailable";

    const timestamp = new Date(date).getTime();

    if (Number.isNaN(timestamp)) {
      return "Time unavailable";
    }

    const diff = Math.max(0, Date.now() - timestamp);

    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes} minutes ago`;
    if (hours < 24) return `${hours} hours ago`;
    if (days < 7) return `${days} days ago`;

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // ================= MARK ONE AS READ =================

  const handleMarkRead = async (notificationId) => {
    const notification = notifications.find(
      (item) => item._id === notificationId
    );

    if (!notification || notification.readAt || actionLoading) {
      return;
    }

    try {
      setActionLoading(notificationId);
      setError("");

      await markOwnerNotificationRead(notificationId);

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === notificationId
            ? {
                ...item,
                readAt: new Date().toISOString(),
              }
            : item
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to mark notification as read."
      );
    } finally {
      setActionLoading("");
    }
  };

  // ================= MARK ALL AS READ =================

  const handleMarkAllRead = async () => {
    if (unreadCount === 0 || actionLoading) return;

    try {
      setActionLoading("all");
      setError("");

      await markAllOwnerNotificationsRead();

      const now = new Date().toISOString();

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          readAt: item.readAt || now,
        }))
      );

      setUnreadCount(0);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to mark all notifications as read."
      );
    } finally {
      setActionLoading("");
    }
  };

  // ================= DELETE NOTIFICATION =================

  const handleDelete = async (notificationId) => {
    const notification = notifications.find(
      (item) => item._id === notificationId
    );

    if (!notification || actionLoading) return;

    try {
      setActionLoading(notificationId);
      setError("");

      await deleteOwnerNotification(notificationId);

      setNotifications((previous) =>
        previous.filter((item) => item._id !== notificationId)
      );

      if (!notification.readAt) {
        setUnreadCount((previous) => Math.max(0, previous - 1));
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete notification."
      );
    } finally {
      setActionLoading("");
    }
  };

  // ================= COMPONENT STYLES =================

  const cardStyle = {
    backgroundColor: colors.cardBg,
    border: `1px solid ${colors.cardBorder}`,
    borderRadius: "20px",
    transition: "background-color 200ms ease, border-color 200ms ease",
  };

  const refreshButtonStyle = {
    backgroundColor: colors.buttonBg,
    border: `1px solid ${colors.buttonBorder}`,
    color: colors.buttonText,
  };

  // ================= UI =================

  return (
    <div
      className="min-h-full px-4 py-5 sm:px-5"
      style={{
        backgroundColor: colors.pageBg,
        color: colors.heading,
        transition: "background-color 200ms ease",
      }}
    >
      {/* PAGE HEADER */}

      <div className="mb-7">
        <h1
          className="text-2xl font-bold"
          style={{ color: colors.heading }}
        >
          Notifications
        </h1>

        <p
          className="mt-1 text-sm"
          style={{ color: colors.text }}
        >
          Stay updated with organization notifications.
        </p>
      </div>

      {/* TOOLBAR */}

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

        <div className="flex items-center gap-2">
          <span
            className="text-sm font-semibold"
            style={{ color: colors.heading }}
          >
            All Notifications
          </span>

          <span className="rounded-full bg-purple-500/10 px-3 py-1 text-xs font-semibold text-purple-500">
            {unreadCount} Unread
          </span>
        </div>

        <div className="flex flex-wrap gap-2">

          {/* REFRESH */}

          <button
            onClick={fetchNotifications}
            disabled={loading || actionLoading !== ""}
            style={refreshButtonStyle}
            className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          {/* MARK ALL READ */}

          <button
            onClick={handleMarkAllRead}
            disabled={
              loading ||
              unreadCount === 0 ||
              actionLoading !== ""
            }
            className="flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CheckCheck size={16} />

            {actionLoading === "all"
              ? "Updating..."
              : "Mark all read"}
          </button>

        </div>
      </div>

      {/* ERROR */}

      {error && (
        <div
          className="mb-4 rounded-xl border p-4 text-sm"
          style={{
            backgroundColor: colors.errorBg,
            borderColor: colors.errorBorder,
            color: colors.errorText,
          }}
        >
          {error}
        </div>
      )}

      {/* NOTIFICATION LIST */}

      <div className="space-y-3">

        {/* LOADING */}

        {loading ? (
          <div
            style={cardStyle}
            className="flex min-h-[190px] flex-col items-center justify-center text-sm"
          >
            <RefreshCw
              size={25}
              className="mb-3 animate-spin text-purple-500"
            />

            <p style={{ color: colors.text }}>
              Loading notifications...
            </p>
          </div>

        ) : notifications.length === 0 ? (

          /* EMPTY STATE */

          <div
            style={cardStyle}
            className="flex min-h-[260px] flex-col items-center justify-center px-5 py-12 text-center"
          >
            <div
              className="mb-4 rounded-full p-5"
              style={{
                backgroundColor: colors.iconBg,
                color: colors.iconColor,
              }}
            >
              <Bell size={30} />
            </div>

            <h3
              className="text-base font-bold"
              style={{ color: colors.heading }}
            >
              No notifications yet
            </h3>

            <p
              className="mt-2 text-sm"
              style={{ color: colors.text }}
            >
              You are all caught up.
            </p>
          </div>

        ) : (

          /* NOTIFICATION ITEMS */

          notifications.map((item) => {
            const Icon = getNotificationIcon(item.type);
            const isUnread = !item.readAt;
            const isProcessing = actionLoading === item._id;

            return (
              <div
                key={item._id}
                className="flex flex-col gap-4 rounded-2xl border p-4 transition-colors sm:flex-row sm:items-start sm:p-5"
                style={{
                  backgroundColor: isUnread
                    ? colors.unreadBg
                    : colors.cardBg,

                  borderColor: isUnread
                    ? colors.unreadBorder
                    : colors.cardBorder,
                }}
              >
                {/* ICON */}

                <div
                  className="w-fit shrink-0 rounded-xl p-3"
                  style={{
                    backgroundColor: colors.iconBg,
                    color: colors.iconColor,
                  }}
                >
                  <Icon size={21} />
                </div>

                {/* CONTENT */}

                <div className="min-w-0 flex-1">

                  <div className="flex flex-wrap items-center gap-2">

                    <h3
                      className="text-sm font-bold"
                      style={{ color: colors.heading }}
                    >
                      {item.title || "Notification"}
                    </h3>

                    {isUnread && (
                      <>
                        <span className="h-2 w-2 rounded-full bg-purple-500" />

                        <span className="text-[10px] font-semibold uppercase tracking-wide text-purple-500">
                          New
                        </span>
                      </>
                    )}

                  </div>

                  <p
                    className="mt-1 text-sm leading-6"
                    style={{ color: colors.text }}
                  >
                    {item.message || "No additional details."}
                  </p>

                  <p
                    className="mt-2 text-xs"
                    style={{ color: colors.muted }}
                  >
                    {formatTime(item.createdAt)}
                  </p>

                </div>

                {/* ACTIONS */}

                <div className="flex shrink-0 items-center gap-2">

                  {isUnread && (
                    <button
                      onClick={() => handleMarkRead(item._id)}
                      disabled={isProcessing || actionLoading !== ""}
                      title="Mark as read"
                      aria-label="Mark notification as read"
                      className="rounded-lg p-2 text-purple-500 transition hover:bg-purple-500/10 disabled:opacity-50"
                    >
                      <CheckCheck size={19} />
                    </button>
                  )}

                  <button
                    onClick={() => handleDelete(item._id)}
                    disabled={isProcessing || actionLoading !== ""}
                    title="Delete notification"
                    aria-label="Delete notification"
                    className="rounded-lg p-2 text-red-500 transition hover:bg-red-500/10 disabled:opacity-50"
                  >
                    {isProcessing ? (
                      <RefreshCw
                        size={19}
                        className="animate-spin"
                      />
                    ) : (
                      <Trash2 size={19} />
                    )}
                  </button>

                </div>
              </div>
            );
          })
        )}

      </div>
    </div>
  );
};

export default Notifications;
