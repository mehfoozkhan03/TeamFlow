
import React, { useCallback, useEffect, useState } from "react";
import { useTheme } from "../../../Context/ThemeContext";

// Correct export name: NotificationsSkeleton (plural).
import { NotificationsSkeleton } from "../../../ResuableComponents/DashboardSkeleton/DashboardSkeleton";

import {
  Check,
  CheckCheck,
  ClipboardList,
  Clock3,
  MessageSquare,
  Megaphone,
  Folder,
  UserPlus,
  Bell,
} from "lucide-react";

import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from "../../../Services/NotificationServices";

// Backend notification type -> UI icon.
const notificationIcon = {
  task_assigned: [ClipboardList, "bg-violet-50 text-violet-600"],
  task_updated: [Check, "bg-emerald-50 text-emerald-600"],
  comment_added: [MessageSquare, "bg-sky-50 text-sky-600"],
  due_date_reminder: [Clock3, "bg-orange-50 text-orange-600"],
  project_invitation: [Folder, "bg-violet-50 text-violet-600"],
  invitation_accepted: [UserPlus, "bg-emerald-50 text-emerald-600"],
  system: [Megaphone, "bg-indigo-50 text-indigo-600"],
};

const getRelativeTime = (date) => {
  if (!date) return "";

  const timestamp = new Date(date).getTime();

  if (Number.isNaN(timestamp)) return "";

  const minutes = Math.floor(
    Math.max(0, Date.now() - timestamp) / 60000
  );

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours} hr ago`;

  const days = Math.floor(hours / 24);

  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export const Notification = () => {
  const [tab, setTab] = useState("All");

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [markingAll, setMarkingAll] = useState(false);

  const { theme } = useTheme();
  const isDark = theme === "dark";

  const cardStyle = isDark
    ? "border-slate-700 bg-[#202433]"
    : "border-slate-200 bg-white";

  const headingStyle = isDark
    ? "text-slate-100"
    : "text-slate-900";

  const descriptionStyle = isDark
    ? "text-slate-400"
    : "text-slate-500";

    const LOADING_DURATION = 1000;

  // Fetch notifications from MongoDB.

const fetchNotifications = useCallback(async () => {
  const startTime = Date.now();

  try {
    setLoading(true);
    setError("");

    const response = await getNotifications();

    setNotifications(
      Array.isArray(response?.data) ? response.data : []
    );
  } catch (err) {
    console.error(
      "Fetch Notifications Error:",
      err.response?.data || err
    );

    setError(
      err.response?.data?.message ||
        "Failed to load notifications."
    );
  } finally {
    const elapsedTime = Date.now() - startTime;

    const remainingTime = Math.max(
      0,
      LOADING_DURATION - elapsedTime
    );

    setTimeout(() => {
      setLoading(false);
    }, remainingTime);
  }
}, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Show skeleton while notifications are loading.
  if (loading) {
    return <NotificationsSkeleton />;
  }

  // readAt === null means unread.
  const unreadCount = notifications.filter(
    (item) => !item.readAt
  ).length;

  const visible = notifications.filter(
    (item) => tab === "All" || !item.readAt
  );

  // Mark one notification as read.
  const handleMarkRead = async (notificationId) => {
    const selectedNotification = notifications.find(
      (item) => item._id === notificationId
    );

    if (
      !selectedNotification ||
      selectedNotification.readAt ||
      updatingId
    ) {
      return;
    }

    try {
      setUpdatingId(notificationId);

      await markNotificationRead(notificationId);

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
    } catch (err) {
      console.error(
        "Mark Notification Read Error:",
        err.response?.data || err
      );

      setError(
        err.response?.data?.message ||
          "Failed to mark notification as read."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Mark all notifications as read.
  const handleMarkAllRead = async () => {
    if (unreadCount === 0 || markingAll) return;

    try {
      setMarkingAll(true);
      setError("");

      await markAllNotificationsRead();

      const readTime = new Date().toISOString();

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          readAt: item.readAt || readTime,
        }))
      );
    } catch (err) {
      console.error(
        "Mark All Notifications Read Error:",
        err.response?.data || err
      );

      setError(
        err.response?.data?.message ||
          "Failed to mark all notifications as read."
      );
    } finally {
      setMarkingAll(false);
    }
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-200 ${
        isDark ? "bg-[#171923]" : "bg-[#f7f8fc]"
      }`}
    >
      <main className="p-[30px] max-md:p-4">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 max-sm:flex-col max-sm:items-start">
          <div>
            <h1
              className={`text-[30px] font-medium ${headingStyle}`}
            >
              Notifications
            </h1>

            <p className={`mt-2 text-sm ${descriptionStyle}`}>
              Stay up to date with your assignments and team.
            </p>
          </div>

          <button
            onClick={handleMarkAllRead}
            disabled={unreadCount === 0 || markingAll}
            className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${
              isDark
                ? "border-slate-700 bg-[#202433] text-slate-300 hover:bg-[#2a3040]"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            <CheckCheck size={16} />

            {markingAll ? "Updating..." : "Mark all as read"}
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mt-5 flex items-center justify-between rounded-xl border border-rose-300 bg-rose-50 p-3 text-sm text-rose-600">
            <span>{error}</span>

            <button
              onClick={fetchNotifications}
              className="font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        <section
          className={`mt-7 max-w-[1090px] overflow-hidden rounded-2xl border transition-colors duration-200 ${cardStyle}`}
        >
          {/* Notification tabs */}
          <div
            className={`flex gap-6 border-b px-6 ${
              isDark ? "border-slate-700" : "border-slate-200"
            }`}
          >
            {["All", "Unread"].map((item) => (
              <button
                key={item}
                onClick={() => setTab(item)}
                className={`relative py-4 text-xs font-semibold ${
                  tab === item
                    ? "text-violet-500"
                    : isDark
                      ? "text-slate-400 hover:text-slate-200"
                      : "text-slate-500"
                }`}
              >
                {item}

                <span
                  className={`ml-1 rounded-full px-1.5 py-0.5 text-[9px] ${
                    isDark
                      ? "bg-slate-700 text-slate-300"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {item === "All"
                    ? notifications.length
                    : unreadCount}
                </span>

                {tab === item && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 bg-violet-600" />
                )}
              </button>
            ))}
          </div>

          {/* Notification list */}
          <div
            className={`divide-y ${
              isDark ? "divide-slate-700" : "divide-slate-100"
            }`}
          >
            {visible.length > 0 ? (
              visible.map((item) => {
                const [Icon, style] =
                  notificationIcon[item.type] ||
                  [Bell, "bg-slate-100 text-slate-600"];

                const unread = !item.readAt;

                return (
                  <button
                    key={item._id}
                    onClick={() => handleMarkRead(item._id)}
                    disabled={!unread || updatingId === item._id}
                    className={`flex w-full items-center gap-4 px-6 py-5 text-left transition-colors duration-200 ${
                      isDark
                        ? unread
                          ? "bg-violet-500/10 hover:bg-violet-500/15"
                          : "bg-[#202433] hover:bg-[#293142]"
                        : unread
                          ? "bg-violet-50/30 hover:bg-violet-50/70"
                          : "bg-white hover:bg-slate-50"
                    }`}
                  >
                    <span
                      className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl p-3 ${style}`}
                    >
                      <Icon size={21} />
                    </span>

                    <span className="min-w-0 flex-1">
                      <b
                        className={`block text-xs ${headingStyle}`}
                      >
                        {item.title}
                      </b>

                      <span
                        className={`mt-2 block text-xs ${descriptionStyle}`}
                      >
                        {item.message}
                      </span>

                      <span
                        className={`mt-1 block text-[9px] ${
                          isDark ? "text-slate-500" : "text-slate-400"
                        }`}
                      >
                        {item.actor?.name
                          ? `${item.actor.name} · `
                          : ""}
                        {getRelativeTime(item.createdAt)}
                      </span>
                    </span>

                    {unread && (
                      <span className="h-2 w-2 shrink-0 rounded-full bg-violet-600" />
                    )}

                    {updatingId === item._id && (
                      <span className="text-[10px] text-violet-500">
                        Updating...
                      </span>
                    )}
                  </button>
                );
              })
            ) : (
              <div className="p-10 text-center">
                <Bell
                  size={32}
                  className="mx-auto text-slate-400"
                />

                <p className={`mt-3 text-sm ${descriptionStyle}`}>
                  {tab === "Unread"
                    ? "No unread notifications."
                    : "You don't have any notifications yet."}
                </p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};
