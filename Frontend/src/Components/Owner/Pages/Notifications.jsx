
import { useEffect, useState } from "react";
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

import PageHeader from "../Components/PageHeader";

import {
  getOwnerNotifications,
  markOwnerNotificationRead,
  markAllOwnerNotificationsRead,
  deleteOwnerNotification,
} from "../../../Services/OwnerServices";

export const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getOwnerNotifications();

      setNotifications(response?.data || []);
      setUnreadCount(response?.unreadCount || 0);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to fetch notifications"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Get notification icon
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

  // Format notification time
  const formatTime = (date) => {
    if (!date) return "Time unavailable";

    const timestamp = new Date(date).getTime();

    if (Number.isNaN(timestamp)) return "Time unavailable";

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

  // Mark one notification as read
  const handleMarkRead = async (notificationId) => {
    try {
      setActionLoading(notificationId);

      await markOwnerNotificationRead(notificationId);

      setNotifications((previous) =>
        previous.map((notification) =>
          notification._id === notificationId
            ? { ...notification, readAt: new Date().toISOString() }
            : notification
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to mark notification as read"
      );
    } finally {
      setActionLoading("");
    }
  };

  // Mark all notifications as read
  const handleMarkAllRead = async () => {
    try {
      setActionLoading("all");

      await markAllOwnerNotificationsRead();

      const now = new Date().toISOString();

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          readAt: notification.readAt || now,
        }))
      );

      setUnreadCount(0);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to mark all notifications as read"
      );
    } finally {
      setActionLoading("");
    }
  };

  // Delete notification
  const handleDelete = async (notificationId) => {
    const notification = notifications.find(
      (item) => item._id === notificationId
    );

    try {
      setActionLoading(notificationId);

      await deleteOwnerNotification(notificationId);

      setNotifications((previous) =>
        previous.filter((item) => item._id !== notificationId)
      );

      if (notification && !notification.readAt) {
        setUnreadCount((previous) => Math.max(0, previous - 1));
      }
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to delete notification"
      );
    } finally {
      setActionLoading("");
    }
  };

  return (
    <div className="px-4 py-4">
      <PageHeader
        title="Notifications"
        description="Stay updated with organization notifications."
      />

      {/* Notification actions */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-slate-700">
            All Notifications
          </span>

          <span className="rounded-full bg-purple-100 px-2.5 py-1 text-xs font-semibold text-purple-700">
            {unreadCount} Unread
          </span>
        </div>

        <div className="flex gap-2">
          <button
            onClick={fetchNotifications}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={handleMarkAllRead}
            disabled={loading || unreadCount === 0 || actionLoading === "all"}
            className="flex items-center gap-2 rounded-lg bg-purple-600 px-3 py-2 text-sm font-medium text-white hover:bg-purple-700 disabled:opacity-50"
          >
            <CheckCheck size={16} />
            Mark all read
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Notifications list */}
      <div className="space-y-3">
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white py-12 text-center text-sm text-slate-500">
            Loading notifications...
          </div>
        ) : notifications.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white py-12 text-center">
            <Bell size={32} className="mx-auto text-slate-300" />

            <p className="mt-3 text-sm font-semibold text-slate-700">
              No notifications yet
            </p>

            <p className="mt-1 text-xs text-slate-400">
              You are all caught up.
            </p>
          </div>
        ) : (
          notifications.map((item) => {
            const Icon = getNotificationIcon(item.type);
            const isUnread = !item.readAt;

            return (
              <div
                key={item._id}
                className={`flex items-start gap-4 rounded-2xl border p-5 transition ${
                  isUnread
                    ? "border-purple-200 bg-purple-50/40"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                  <Icon size={20} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-800">
                      {item.title}
                    </h3>

                    {isUnread && (
                      <span className="h-2 w-2 rounded-full bg-purple-600" />
                    )}
                  </div>

                  <p className="mt-1 text-sm text-slate-500">
                    {item.message}
                  </p>

                  <p className="mt-2 text-xs text-slate-400">
                    {formatTime(item.createdAt)}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {isUnread && (
                    <button
                      onClick={() => handleMarkRead(item._id)}
                      disabled={actionLoading === item._id}
                      title="Mark as read"
                      className="rounded-lg p-2 text-slate-400 hover:bg-purple-100 hover:text-purple-600 disabled:opacity-50"
                    >
                      <CheckCheck size={18} />
                    </button>
                  )}

                  <button
                    onClick={() => handleDelete(item._id)}
                    disabled={actionLoading === item._id}
                    title="Delete notification"
                    className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                  >
                    <Trash2 size={18} />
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
