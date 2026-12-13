
import { useState } from "react";
import { Menu, Bell, Search, UserPlus } from "lucide-react";

import InviteMembersModal from "../Components/Modals/InviteMembersModal";
import NotificationModal from "../Components/Modals/NotificationModal";

export const Topbar = ({
  role = "member",
  teamName = "My Team",
  organizationName,
  user = {},
  onMenuClick,
  onInviteSubmit,
  notifications = [],
  notificationLoading = false,
  onMarkAllRead,
  onNotificationClick,
}) => {
  const [inviteOpen, setInviteOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);

  const isOwner = role === "owner";

  const fullName = user?.name || "Team Member";

  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const roleLabel = {
    owner: "Organization Owner",
    leader: "Team Leader",
    member: "Team Member",
  }[role] || "Team Member";

  return (
    <>
      <header className="sticky top-0 z-40 flex h-[77px] w-full min-w-0 items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 sm:px-6 lg:px-8">

        {/* Mobile left side */}
        <div className="flex min-w-0 flex-1 items-center gap-3 lg:hidden">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open sidebar"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            <Menu size={24} />
          </button>

          <span className="min-w-0 truncate text-base font-bold text-slate-900">
            {teamName || "My Team"}
          </span>
        </div>

        {/* Desktop breadcrumb */}
        <div className="hidden items-center gap-3 text-sm lg:flex">
          <span className="text-slate-400">Workspace</span>
          <span className="text-slate-300">/</span>
          <span className="truncate text-slate-500">
            {isOwner ? organizationName : teamName}
          </span>
        </div>

        {/* Right side */}
        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">

          {/* Search */}
          <div className="hidden w-64 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 md:flex">
            <Search size={17} className="text-slate-400" />
            <input
              type="search"
              placeholder="Search tasks and projects..."
              className="w-full bg-transparent text-xs outline-none"
            />
          </div>

          {/* Notifications */}
          <button
            type="button"
            aria-label="Notifications"
            onClick={() => setNotificationOpen(true)}
            className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-50"
          >
            <Bell size={20} />

            {notifications.some((item) => !item.isRead) && (
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-purple-600" />
            )}
          </button>

          {/* Invite */}
          {(role === "owner" || role === "leader") && (
            <button
              type="button"
              onClick={() => setInviteOpen(true)}
              className="hidden items-center gap-2 rounded-xl bg-purple-600 px-4 py-3 text-xs font-bold text-white sm:flex"
            >
              <UserPlus size={17} />
              Invite Members
            </button>
          )}

          {/* Profile */}
          <button
            type="button"
            aria-label="User profile"
            className="flex shrink-0 items-center gap-2"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
              {initials}
            </div>

            <div className="hidden text-left lg:block">
              <p className="text-xs font-bold text-slate-800">
                {fullName}
              </p>
              <p className="text-[10px] text-slate-400">
                {roleLabel}
              </p>
            </div>
          </button>
        </div>
      </header>

      <InviteMembersModal
        isOpen={inviteOpen}
        onClose={() => setInviteOpen(false)}
        onSubmit={onInviteSubmit}
      />

      <NotificationModal
        isOpen={notificationOpen}
        onClose={() => setNotificationOpen(false)}
        notifications={notifications}
        loading={notificationLoading}
        onMarkAllRead={onMarkAllRead}
        onNotificationClick={onNotificationClick}
      />
    </>
  );
};
