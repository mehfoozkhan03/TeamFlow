import { useCallback, useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  ShieldCheck,
  Crown,
  UserCog,
  User,
  RefreshCw,
  AlertCircle,
  Users,
} from "lucide-react";

import { useTheme } from "../../../Context/ThemeContext";
import { getOwnerMembers } from "../../../Services/OwnerServices";

const LOADING_DURATION = 1000;

// ================= ROLE CONFIGURATION =================

const roles = [
  {
    name: "Owner",
    key: "owner",
    description: "Full organization access.",
    icon: Crown,
    lightColor: "bg-purple-50 text-purple-600",
    darkColor: "bg-purple-500/15 text-purple-400",
  },
  {
    name: "Admin",
    key: "admin",
    description: "Manage members, teams and projects.",
    icon: ShieldCheck,
    lightColor: "bg-blue-50 text-blue-600",
    darkColor: "bg-blue-500/15 text-blue-400",
  },
  {
    name: "Manager",
    key: "manager",
    description: "Manage assigned teams and projects.",
    icon: UserCog,
    lightColor: "bg-amber-50 text-amber-600",
    darkColor: "bg-amber-500/15 text-amber-400",
  },
  {
    name: "Member",
    key: "member",
    description: "Access assigned projects and tasks.",
    icon: User,
    lightColor: "bg-green-50 text-green-600",
    darkColor: "bg-green-500/15 text-green-400",
  },
];

// ================= SKELETON =================

const PermissionsSkeleton = ({ colors, cardStyle, innerCardStyle, barClass }) => (
  <div
    aria-busy="true"
    aria-label="Loading roles and permissions"
    className="min-h-full space-y-6 px-4 py-5 sm:px-5"
    style={{
      backgroundColor: colors.pageBg,
      color: colors.heading,
    }}
  >
    {/* Header skeleton */}
    <div className="space-y-2">
      <div className={`h-8 w-52 ${barClass}`} />
      <div className={`h-4 w-72 max-w-full ${barClass}`} />
    </div>

    {/* Role summary cards skeleton */}
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {roles.map((role) => (
        <div key={role.key} className="rounded-2xl border p-5" style={cardStyle}>
          <div className="flex items-center justify-between">
            <div className={`h-11 w-11 rounded-xl ${barClass}`} />
            <div className={`h-8 w-10 ${barClass}`} />
          </div>
          <div className={`mt-4 h-5 w-24 ${barClass}`} />
          <div className={`mt-2 h-4 w-full ${barClass}`} />
          <div className={`mt-4 h-3.5 w-28 ${barClass}`} />
        </div>
      ))}
    </div>

    {/* Overview card skeleton */}
    <div className="rounded-2xl border p-5 sm:p-6" style={cardStyle}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-2">
          <div className={`h-5 w-56 ${barClass}`} />
          <div className={`h-4 w-72 max-w-full ${barClass}`} />
        </div>
        <div className={`h-9 w-24 rounded-lg ${barClass}`} />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {[0, 1].map((idx) => (
          <div key={idx} className="rounded-xl p-5" style={innerCardStyle}>
            <div className={`h-4 w-36 ${barClass}`} />
            <div className={`mt-3 h-9 w-16 ${barClass}`} />
          </div>
        ))}
      </div>
    </div>

    {/* Role access levels skeleton */}
    <div className="rounded-2xl border p-5 sm:p-6" style={cardStyle}>
      <div className={`h-5 w-40 ${barClass}`} />
      <div className={`mt-2 h-4 w-72 max-w-full ${barClass}`} />

      <div className="mt-5 divide-y divide-slate-200/60 dark:divide-slate-700/60">
        {roles.map((role) => (
          <div
            key={role.key}
            className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-3">
              <div className={`h-10 w-10 rounded-lg ${barClass}`} />
              <div className="space-y-2">
                <div className={`h-4 w-28 ${barClass}`} />
                <div className={`h-3.5 w-60 ${barClass}`} />
              </div>
            </div>
            <div className={`h-4 w-16 ${barClass}`} />
          </div>
        ))}
      </div>
    </div>
  </div>
);

// ================= PERMISSIONS COMPONENT =================

export const Permissions = () => {
  const { organizationId } = useOutletContext() || {};
  const { theme } = useTheme();

  const isDark = theme === "dark";

  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadingTimeoutRef = useRef(null);
  const requestIdRef = useRef(0);

  // ================= THEME COLORS =================

  const colors = {
    pageBg: isDark ? "#020617" : "#f8fafc",

    cardBg: isDark ? "#0f172a" : "#ffffff",
    cardBorder: isDark ? "#334155" : "#e2e8f0",

    heading: isDark ? "#f8fafc" : "#0f172a",
    body: isDark ? "#cbd5e1" : "#334155",
    muted: isDark ? "#94a3b8" : "#64748b",
    subtle: isDark ? "#64748b" : "#94a3b8",

    innerBg: isDark ? "#1e293b" : "#f8fafc",
    divider: isDark ? "#334155" : "#f1f5f9",

    buttonBg: isDark ? "#1e293b" : "#ffffff",
    buttonBorder: isDark ? "#334155" : "#e2e8f0",
    buttonText: isDark ? "#cbd5e1" : "#475569",

    errorBg: isDark ? "#450a0a" : "#fef2f2",
    errorBorder: isDark ? "#7f1d1d" : "#fecaca",
    errorText: isDark ? "#fca5a5" : "#dc2626",
  };

  useEffect(() => {
    return () => {
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
    };
  }, []);

  // ================= FETCH MEMBERS =================

  const fetchMembers = useCallback(
    async ({ isRefresh = false } = {}) => {
      const currentRequestId = ++requestIdRef.current;

      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
        loadingTimeoutRef.current = null;
      }

      if (!organizationId) {
        setMembers([]);
        setLoading(false);
        setRefreshing(false);
        return;
      }

      const startTime = Date.now();

      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }
        setError("");

        const response = await getOwnerMembers(organizationId);
        if (currentRequestId !== requestIdRef.current) return;

        const data = response?.data;

        const memberList = Array.isArray(data)
          ? data
          : Array.isArray(data?.members)
            ? data.members
            : Array.isArray(response?.members)
              ? response.members
              : [];

        setMembers(memberList);
      } catch (err) {
        if (currentRequestId !== requestIdRef.current) return;

        setError(
          err?.response?.data?.message ||
            "Failed to load organization roles."
        );
      } finally {
        if (currentRequestId !== requestIdRef.current) return;

        setRefreshing(false);

        if (!isRefresh) {
          const elapsedTime = Date.now() - startTime;
          const remainingTime = Math.max(0, LOADING_DURATION - elapsedTime);

          loadingTimeoutRef.current = setTimeout(() => {
            setLoading(false);
            loadingTimeoutRef.current = null;
          }, remainingTime);
        } else {
          setLoading(false);
        }
      }
    },
    [organizationId]
  );

  useEffect(() => {
    fetchMembers({ isRefresh: false });
  }, [fetchMembers]);

  // ================= ROLE COUNTS =================

  const getRoleCount = (role) => {
    return members.filter(
      (member) =>
        member.role?.toLowerCase() === role &&
        member.status?.toLowerCase() === "active"
    ).length;
  };

  const totalActiveMembers = members.filter(
    (member) => member.status?.toLowerCase() === "active"
  ).length;

  // ================= SHARED CARD STYLE =================

  const cardStyle = {
    backgroundColor: colors.cardBg,
    border: `1px solid ${colors.cardBorder}`,
    borderRadius: "18px",
    transition: "background-color 200ms ease, border-color 200ms ease",
  };

  const innerCardStyle = {
    backgroundColor: colors.innerBg,
    borderRadius: "12px",
  };

  const skeletonBarClass = isDark
    ? "animate-pulse rounded bg-slate-600/75"
    : "animate-pulse rounded bg-slate-200/90";

  if (loading) {
    return (
      <PermissionsSkeleton
        colors={colors}
        cardStyle={cardStyle}
        innerCardStyle={innerCardStyle}
        barClass={skeletonBarClass}
      />
    );
  }

  // ================= UI =================

  return (
    <div
      className="min-h-full space-y-6 px-4 py-5 sm:px-5"
      style={{
        backgroundColor: colors.pageBg,
        color: colors.heading,
        transition: "background-color 200ms ease",
      }}
    >
      {/* ================= PAGE HEADER ================= */}

      <div>
        <h1
          className="text-2xl font-bold"
          style={{ color: colors.heading }}
        >
          Roles & Permissions
        </h1>

        <p
          className="mt-1 text-sm"
          style={{ color: colors.muted }}
        >
          Review organization roles and access levels.
        </p>
      </div>

      {/* ================= ERROR MESSAGE ================= */}

      {error && (
        <div
          className="flex items-center gap-3 rounded-xl border p-4 text-sm"
          style={{
            backgroundColor: colors.errorBg,
            borderColor: colors.errorBorder,
            color: colors.errorText,
          }}
        >
          <AlertCircle size={19} className="shrink-0" />
          {error}
        </div>
      )}

      {/* ================= ROLE SUMMARY ================= */}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {roles.map((role) => {
          const Icon = role.icon;

          return (
            <div
              key={role.key}
              className="rounded-2xl border p-5 transition-colors duration-200"
              style={cardStyle}
            >
              <div className="flex items-center justify-between">
                <div
                  className={`rounded-xl p-3 ${
                    isDark ? role.darkColor : role.lightColor
                  }`}
                >
                  <Icon size={22} />
                </div>

                <span
                  className="text-2xl font-bold"
                  style={{ color: colors.heading }}
                >
                  {getRoleCount(role.key)}
                </span>
              </div>

              <h2
                className="mt-4 font-bold"
                style={{ color: colors.heading }}
              >
                {role.name}
              </h2>

              <p
                className="mt-2 text-sm"
                style={{ color: colors.muted }}
              >
                {role.description}
              </p>

              <p
                className="mt-4 text-xs font-medium"
                style={{ color: colors.subtle }}
              >
                Active members
              </p>
            </div>
          );
        })}
      </div>

      {/* ================= ORGANIZATION ROLE OVERVIEW ================= */}

      <div
        className="rounded-2xl border p-5 sm:p-6"
        style={cardStyle}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              className="font-bold"
              style={{ color: colors.heading }}
            >
              Organization Role Overview
            </h2>

            <p
              className="mt-1 text-sm"
              style={{ color: colors.muted }}
            >
              Current distribution of active organization members.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchMembers({ isRefresh: true })}
            disabled={refreshing}
            style={{
              backgroundColor: colors.buttonBg,
              border: `1px solid ${colors.buttonBorder}`,
              color: colors.buttonText,
            }}
            className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* OVERVIEW STATS */}

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl p-5" style={innerCardStyle}>
            <div className="flex items-center gap-2">
              <Users size={18} style={{ color: colors.muted }} />

              <p
                className="text-sm"
                style={{ color: colors.muted }}
              >
                Total active members
              </p>
            </div>

            <p
              className="mt-3 text-3xl font-bold"
              style={{ color: colors.heading }}
            >
              {totalActiveMembers}
            </p>
          </div>

          <div className="rounded-xl p-5" style={innerCardStyle}>
            <div className="flex items-center gap-2">
              <ShieldCheck size={18} style={{ color: colors.muted }} />

              <p
                className="text-sm"
                style={{ color: colors.muted }}
              >
                Available organization roles
              </p>
            </div>

            <p
              className="mt-3 text-3xl font-bold"
              style={{ color: colors.heading }}
            >
              {roles.length}
            </p>
          </div>
        </div>

        {/* EMPTY STATE */}

        {members.length === 0 && !error && (
          <div className="mt-5 flex items-center gap-2">
            <User size={17} style={{ color: colors.subtle }} />

            <p
              className="text-sm"
              style={{ color: colors.muted }}
            >
              No organization members found.
            </p>
          </div>
        )}
      </div>

      {/* ================= ROLE ACCESS LEVELS ================= */}

      <div
        className="rounded-2xl border p-5 sm:p-6"
        style={cardStyle}
      >
        <h2
          className="font-bold"
          style={{ color: colors.heading }}
        >
          Role Access Levels
        </h2>

        <p
          className="mt-1 text-sm"
          style={{ color: colors.muted }}
        >
          Understand the responsibilities assigned to each organization role.
        </p>

        <div className="mt-5">
          {roles.map((role, index) => {
            const Icon = role.icon;

            return (
              <div
                key={role.key}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                style={{
                  borderBottom:
                    index !== roles.length - 1
                      ? `1px solid ${colors.divider}`
                      : "none",
                }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`rounded-lg p-2 ${
                      isDark ? role.darkColor : role.lightColor
                    }`}
                  >
                    <Icon size={19} />
                  </div>

                  <div>
                    <p
                      className="font-semibold"
                      style={{ color: colors.body }}
                    >
                      {role.name}
                    </p>

                    <p
                      className="mt-1 text-sm"
                      style={{ color: colors.muted }}
                    >
                      {role.description}
                    </p>
                  </div>
                </div>

                <span
                  className="text-sm font-medium"
                  style={{ color: colors.muted }}
                >
                  {`${getRoleCount(role.key)} active`}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Permissions;