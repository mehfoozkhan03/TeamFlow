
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

import InviteMembersModal from "../Components/Modals/InviteMembersModal";
import NotificationModal from "../Components/Modals/NotificationModal";

import { useTheme } from "../Context/ThemeContext";
import { logout } from "../Store/User/User";
import { logoutUser } from "../Services/authUtils";

export const Topbar = ({
  role = "member",
  teamName = "Nova Studio",
  organizationName,
  orgId,
  user = {},
  onInviteSubmit,
  notifications = [],
  notificationLoading = false,
  onMarkAllRead,
  onNotificationClick,
  compact = false,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { theme, toggleTheme } = useTheme();

  const [inviteOpen, setInviteOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const profileRef = useRef(null);

  const isOwner = role === "owner";
  const isDark = theme === "dark";

  // Workspace name
  const workspaceName = isOwner
    ? organizationName || teamName
    : teamName;

  // Current page
  const pageName = location.pathname
    .split("/")
    .filter(Boolean)
    .pop()
    ?.replace(/([A-Z])/g, " $1")
    .replace(/[-_]/g, " ");

  const title = pageName
    ? pageName.charAt(0).toUpperCase() + pageName.slice(1)
    : "Overview";

  // User details
  const fullName =
    user.name ||
    user.fullName ||
    user.username ||
    user.email ||
    "Team Member";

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

  // ================= CLOSE PROFILE ON OUTSIDE CLICK =================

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

  // Close dropdown on route change
  useEffect(() => {
    setProfileOpen(false);
  }, [location.pathname]);

  // ================= THEME TOGGLE =================

  const handleThemeToggle = () => {
    toggleTheme();
  };

  // ================= LOGOUT =================

  const handleLogout = () => {
    logoutUser();
    dispatch(logout());

    setProfileOpen(false);

    navigate("/login", { replace: true });
  };

  const HeaderTag = compact ? "div" : "header";

  // ================= THEME CLASSES =================

  const headerTheme = isDark
    ? "border-slate-800 bg-slate-920 text-slate-100"
    : "border-slate-200 bg-white text-slate-800";

  const dropdownTheme = isDark
    ? "border-slate-700 bg-slate-900 text-slate-100"
    : "border-slate-200 bg-white text-slate-800";

  return (
    <>
      <HeaderTag
        className={
          compact
            ? "relative flex h-auto w-auto shrink-0 items-center justify-end border-0 bg-transparent p-0"
            : `sticky top-0 z-30 flex h-[77px] w-full items-center justify-between gap-4 border-b px-5 sm:px-8 transition-colors duration-200 ${headerTheme}`
        }
      >
        {/* ================= BREADCRUMB ================= */}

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
                isDark
                  ? "text-white"
                  : "text-slate-800"
              }`}
            >
              {title}
            </span>
          </div>
        )}

        {/* ================= RIGHT ACTIONS ================= */}

        <div
          className={`ml-auto flex min-w-0 shrink-0 items-center ${
            compact ? "gap-2" : "gap-3"
          }`}
        >
          {/* SEARCH */}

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

          {/* NOTIFICATIONS */}

          <button
            type="button"
            aria-label="Notifications"
            onClick={() => setNotificationOpen(true)}
            className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition ${
              isDark
                ? "border-slate-700 text-slate-300 hover:bg-slate-800"
                : "border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Bell size={19} />

            {notifications.some((item) => !item.isRead) && (
              <span className="absolute right-2 top-2 h-2 w-2 animate-pulse rounded-full border border-white bg-purple-600" />
            )}
          </button>

          {/* INVITE MEMBERS */}

          {!compact &&
            (role === "owner" || role === "leader") && (
              <button
                type="button"
                onClick={() => setInviteOpen(true)}
                className="hidden items-center gap-2 rounded-xl bg-purple-600 px-4 py-3 text-xs font-bold text-white shadow-lg transition hover:bg-purple-700 sm:flex"
              >
                <UserPlus size={17} />
                Invite Members
              </button>
            )}

          {/* ================= USER PROFILE ================= */}

          <div className="relative shrink-0" ref={profileRef}>
            <button
              type="button"
              onClick={() =>
                setProfileOpen((prev) => !prev)
              }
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
                    isDark
                      ? "text-white"
                      : "text-slate-800"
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
                    isDark
                      ? "text-slate-400"
                      : "text-slate-500"
                  } ${
                    profileOpen ? "rotate-180" : ""
                  }`}
                />
              )}
            </button>

            {/* ================= PROFILE DROPDOWN ================= */}

            {profileOpen && (
              <div
                className={`absolute right-0 top-full z-[60] mt-3 w-64 overflow-hidden rounded-2xl border shadow-xl ${dropdownTheme}`}
              >
                {/* USER DETAILS */}

                <div
                  className={`border-b px-4 py-4 ${
                    isDark
                      ? "border-slate-700"
                      : "border-slate-100"
                  }`}
                >
                  <p
                    className={`text-sm font-bold ${
                      isDark
                        ? "text-white"
                        : "text-slate-800"
                    }`}
                  >
                    {fullName}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {roleLabel}
                  </p>
                </div>

                {/* THEME TOGGLE */}

                <div className="p-2">
                  <button
                    type="button"
                    onClick={handleThemeToggle}
                    aria-label="Toggle color theme"
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-3 text-sm transition ${
                      isDark
                        ? "text-slate-200 hover:bg-slate-800"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      {isDark ? (
                        <Sun
                          size={18}
                          className="text-amber-400"
                        />
                      ) : (
                        <Moon
                          size={18}
                          className="text-slate-500"
                        />
                      )}

                      {isDark ? "Light Mode" : "Dark Mode"}
                    </span>

                    {/* SWITCH */}

                    <span
                      className={`relative h-5 w-9 rounded-full transition ${
                        isDark
                          ? "bg-purple-600"
                          : "bg-slate-300"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${
                          isDark
                            ? "left-[18px]"
                            : "left-0.5"
                        }`}
                      />
                    </span>
                  </button>

                  {/* DIVIDER */}

                  <div
                    className={`my-2 border-t ${
                      isDark
                        ? "border-slate-700"
                        : "border-slate-100"
                    }`}
                  />

                  {/* LOGOUT */}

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
        </div>
      </HeaderTag>

      {/* ================= INVITE MODAL ================= */}

      <InviteMembersModal
        isOpen={inviteOpen}
        onClose={() => setInviteOpen(false)}
        onSubmit={onInviteSubmit}
      />

      {/* ================= NOTIFICATION MODAL ================= */}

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
