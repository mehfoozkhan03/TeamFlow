
import {
  X,
  Bell,
  CheckCheck,
  Inbox,
  Clock,
} from "lucide-react";

const NotificationModal = ({
  isOpen,
  onClose,
  notifications = [],
  loading = false,
  onMarkAllRead,
  onNotificationClick,
}) => {
  if (!isOpen) return null;

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  const formatDate = (date) => {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "";

    return parsedDate.toLocaleString([], {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="notification-title"
        className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-purple-100 text-purple-600">
              <Bell size={21} />

              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </div>

            <div>
              <h2
                id="notification-title"
                className="text-xl font-bold text-slate-900"
              >
                Notifications
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Stay updated with your organization.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            aria-label="Close notifications"
          >
            <X size={20} />
          </button>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-3">
          <p className="text-sm font-semibold text-slate-700">
            All notifications
            <span className="ml-2 text-xs font-normal text-slate-400">
              ({notifications.length})
            </span>
          </p>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="flex items-center gap-1.5 text-xs font-semibold text-purple-600 hover:text-purple-800"
            >
              <CheckCheck size={15} />
              Mark all as read
            </button>
          )}
        </div>

        {/* Notification List */}
        <div className="min-h-[250px] flex-1 overflow-y-auto">

          {loading ? (
            <div className="flex justify-center py-16">
              <div className="h-7 w-7 animate-spin rounded-full border-2 border-purple-600 border-t-transparent" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <Inbox size={30} />
              </div>

              <h3 className="text-base font-semibold text-slate-800">
                You're all caught up!
              </h3>

              <p className="mt-2 max-w-xs text-sm text-slate-500">
                You don't have any notifications right now.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {notifications.map((notification) => (
                <button
                  key={notification._id}
                  type="button"
                  onClick={() =>
                    onNotificationClick?.(notification)
                  }
                  className={`flex w-full gap-3 px-6 py-4 text-left transition hover:bg-slate-50 ${
                    !notification.isRead ? "bg-purple-50/40" : ""
                  }`}
                >
                  <div className="relative mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-purple-600">
                    <Bell size={18} />

                    {!notification.isRead && (
                      <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-purple-600" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-800">
                        {notification.title || "Notification"}
                      </p>
                    </div>

                    <p className="mt-1 text-sm leading-5 text-slate-500">
                      {notification.message || notification.description}
                    </p>

                    <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                      <Clock size={12} />
                      {formatDate(notification.createdAt)}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-100 px-6 py-4 text-center">
          <button
            type="button"
            onClick={onClose}
            className="text-sm font-semibold text-purple-600 hover:text-purple-800"
          >
            Close notifications
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationModal;
