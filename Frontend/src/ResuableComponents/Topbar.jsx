
<<<<<<< HEAD
import { useState } from "react";
import { Menu, Bell, Search, UserPlus } from "lucide-react";
=======
import { useEffect, useRef, useState } from "react";
import {
  Search,
  Bell,
  UserPlus,
  ChevronDown,
  Moon,
  Sun,
  LogOut,
} from "lucide-react";

import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
>>>>>>> 8e8b4c8ad9ea7cb7fd418f0d98bff50e740f1929

import InviteMembersModal from "../Components/Modals/InviteMembersModal";
import NotificationModal from "../Components/Modals/NotificationModal";

import { useTheme } from "../Context/ThemeContext";
import { logout } from "../Store/User/User";
import { logoutUser } from "../Services/authUtils";

export const Topbar = ({
  role = "member",
  teamName = "My Team",
  organizationName,
  user = {},
<<<<<<< HEAD
  onMenuClick,
=======
>>>>>>> 8e8b4c8ad9ea7cb7fd418f0d98bff50e740f1929
  onInviteSubmit,
  notifications = [],
  notificationLoading = false,
  onMarkAllRead,
  onNotificationClick,
  compact = false,
}) => {
<<<<<<< HEAD
=======
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { theme, toggleTheme } = useTheme();

>>>>>>> 8e8b4c8ad9ea7cb7fd418f0d98bff50e740f1929
  const [inviteOpen, setInviteOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const profileRef = useRef(null);

  const isOwner = role === "owner";
  const isDark = theme === "dark";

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

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, []);

  // Theme toggle
  const handleThemeToggle = () => {
    toggleTheme();
  };

  // Logout
  const handleLogout = () => {
    logoutUser();
    dispatch(logout());

    setProfileOpen(false);

    navigate("/login", { replace: true });
  };

  // Compact mobile layout uses a div instead of another header
  const HeaderTag = compact ? "div" : "header";

  return (
    <>
<<<<<<< HEAD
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
=======
      <HeaderTag
        className={
          compact
            ? "relative flex h-auto w-auto shrink-0 items-center justify-end border-0 bg-transparent p-0"
            : `sticky top-0 z-30 flex h-[77px] w-full items-center justify-between gap-4 border-b px-5 sm:px-8 transition-colors duration-200 ${
                isDark
                  ? "border-slate-700 bg-slate-50 text-white"
                  : "border-slate-200 bg-white text-slate-800"
              }`
        }
      >
        {/* Breadcrumb - Desktop only */}
        {!compact && (
          <div className="hidden min-w-0 items-center gap-3 text-sm sm:flex">
            <span className="shrink-0 text-slate-400">
              Workspace
            </span>

            <span className="text-slate-500">/</span>

            <span className="max-w-[160px] truncate text-slate-400">
              {workspaceName}
            </span>

            <span className="text-slate-500">/</span>

            <span
              className={`truncate font-semibold capitalize ${
                isDark ? "text-white" : "text-slate-800"
              }`}
            >
              {title}
            </span>
          </div>
        )}

        {/* Right Actions */}
        <div
          className={`ml-auto flex min-w-0 shrink-0 items-center ${
            compact ? "gap-2" : "gap-3"
          }`}
        >
          {/* Search - Desktop only */}
          {!compact && (
            <div
              className={`hidden w-64 items-center gap-2 rounded-xl border px-3 py-3 md:flex ${
                isDark
                  ? "border-slate-700 bg-slate-900"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <Search
                size={17}
                className="shrink-0 text-slate-400"
              />

              <input
                type="search"
                placeholder={
                  isOwner
                    ? "Search organization..."
                    : "Search tasks and projects..."
                }
                className={`w-full min-w-0 appearance-none border-0 !bg-transparent p-0 text-xs shadow-none outline-none focus:!bg-transparent focus:ring-0 ${
                  isDark
                    ? "text-white placeholder:text-slate-400"
                    : "text-slate-800 placeholder:text-slate-400"
                }`}
              />
            </div>
          )}
>>>>>>> 8e8b4c8ad9ea7cb7fd418f0d98bff50e740f1929

          {/* Notifications */}
          <button
            type="button"
            aria-label="Notifications"
            onClick={() => setNotificationOpen(true)}
<<<<<<< HEAD
            className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-50"
=======
            className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition ${
              isDark
                ? "border-slate-700 text-slate-300 hover:bg-slate-800"
                : "border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
>>>>>>> 8e8b4c8ad9ea7cb7fd418f0d98bff50e740f1929
          >
            <Bell size={20} />

            {notifications.some((item) => !item.isRead) && (
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-purple-600" />
            )}
          </button>

<<<<<<< HEAD
          {/* Invite */}
          {(role === "owner" || role === "leader") && (
            <button
              type="button"
              onClick={() => setInviteOpen(true)}
              className="hidden items-center gap-2 rounded-xl bg-purple-600 px-4 py-3 text-xs font-bold text-white sm:flex"
=======
          {/* Invite Members - Desktop only */}
          {!compact && (role === "owner" || role === "leader") && (
            <button
              type="button"
              onClick={() => setInviteOpen(true)}
              className="hidden items-center gap-2 rounded-xl bg-purple-600 px-4 py-3 text-xs font-bold text-white shadow-lg transition hover:bg-purple-700 sm:flex"
>>>>>>> 8e8b4c8ad9ea7cb7fd418f0d98bff50e740f1929
            >
              <UserPlus size={17} />
              Invite Members
            </button>
          )}

<<<<<<< HEAD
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
=======
          {/* User Profile */}
          <div className="relative shrink-0" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileOpen((prev) => !prev)}
              aria-expanded={profileOpen}
              aria-label="Open profile menu"
              className={`flex shrink-0 items-center gap-2 rounded-xl transition ${
                compact ? "p-0" : "p-1.5"
              } ${
                isDark
                  ? "hover:bg-slate-800"
                  : "hover:bg-slate-50"
              }`}
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple-600 text-xs font-bold text-white">
                {initials}
              </div>

              <div className="hidden text-left lg:block">
                <p
                  className={`text-xs font-bold ${
                    isDark ? "text-white" : "text-slate-800"
                  }`}
                >
                  {fullName}
                </p>

                <p className="text-[10px] text-slate-400">
                  {roleLabel}
                </p>
              </div>

              {!compact && (
                <ChevronDown
                  size={16}
                  className={`hidden transition-transform lg:block ${
                    isDark ? "text-slate-400" : "text-slate-500"
                  } ${profileOpen ? "rotate-180" : ""}`}
                />
              )}
            </button>

            {/* Profile Dropdown */}
            {profileOpen && (
              <div
                className={`absolute right-0 top-full z-[60] mt-3 w-64 overflow-hidden rounded-2xl border shadow-xl ${
                  isDark
                    ? "border-slate-700 bg-slate-900"
                    : "border-slate-200 bg-white"
                }`}
              >
                {/* User Details */}
                <div
                  className={`border-b px-4 py-4 ${
                    isDark
                      ? "border-slate-700"
                      : "border-slate-100"
                  }`}
                >
                  <p
                    className={`text-sm font-bold ${
                      isDark ? "text-white" : "text-slate-800"
                    }`}
                  >
                    {fullName}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {roleLabel}
                  </p>
                </div>

                {/* Theme Toggle */}
                <div className="p-2">
                  <button
                    type="button"
                    onClick={handleThemeToggle}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-3 text-sm transition ${
                      isDark
                        ? "text-slate-200 hover:bg-slate-800"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      {isDark ? (
                        <Sun size={18} className="text-amber-400" />
                      ) : (
                        <Moon size={18} className="text-slate-500" />
                      )}

                      {isDark ? "Light Mode" : "Dark Mode"}
                    </span>

                    <span
                      className={`relative h-5 w-9 rounded-full transition ${
                        isDark ? "bg-purple-600" : "bg-slate-300"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${
                          isDark ? "left-[18px]" : "left-0.5"
                        }`}
                      />
                    </span>
                  </button>

                  <div
                    className={`my-2 border-t ${
                      isDark
                        ? "border-slate-700"
                        : "border-slate-100"
                    }`}
                  />

                  {/* Logout */}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-red-500 transition hover:bg-red-500/10"
                  >
                    <LogOut size={18} />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
>>>>>>> 8e8b4c8ad9ea7cb7fd418f0d98bff50e740f1929
        </div>
      </HeaderTag>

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
