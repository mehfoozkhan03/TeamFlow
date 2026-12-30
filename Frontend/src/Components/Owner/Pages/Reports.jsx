import { useCallback, useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  BarChart3,
  TrendingUp,
  FolderKanban,
  CheckCircle,
  Users,
  RefreshCw,
  AlertCircle,
  ClipboardList,
} from "lucide-react";

import { useTheme } from "../../../Context/ThemeContext";

import {
  getOwnerProjects,
  getOwnerTasks,
  getOwnerMembers,
} from "../../../Services/OwnerServices";

const LOADING_DURATION = 1000;

// ================= STAT CARD CONFIGURATION =================

const statCards = [
  {
    title: "Project Completion",
    key: "projectCompletion",
    icon: FolderKanban,
    color: "purple",
  },
  {
    title: "Task Completion",
    key: "taskCompletion",
    icon: CheckCircle,
    color: "blue",
  },
  {
    title: "Team Productivity",
    key: "teamProductivity",
    icon: TrendingUp,
    color: "green",
  },
  {
    title: "Active Members",
    key: "activeMembers",
    icon: Users,
    color: "amber",
  },
];

const iconColors = {
  purple: {
    light: "bg-purple-50 text-purple-600",
    dark: "bg-purple-500/15 text-purple-400",
  },
  blue: {
    light: "bg-blue-50 text-blue-600",
    dark: "bg-blue-500/15 text-blue-400",
  },
  green: {
    light: "bg-green-50 text-green-600",
    dark: "bg-green-500/15 text-green-400",
  },
  amber: {
    light: "bg-amber-50 text-amber-600",
    dark: "bg-amber-500/15 text-amber-400",
  },
};

// ================= RESPONSE NORMALIZER =================

const normalizeList = (response, keys = []) => {
  if (Array.isArray(response)) return response;

  if (Array.isArray(response?.data)) return response.data;

  if (Array.isArray(response?.data?.data)) {
    return response.data.data;
  }

  for (const key of keys) {
    if (Array.isArray(response?.[key])) {
      return response[key];
    }

    if (Array.isArray(response?.data?.[key])) {
      return response.data[key];
    }
  }

  return [];
};

// ================= ID HELPER =================

const getId = (value) => {
  if (!value) return "";

  if (typeof value === "object") {
    return String(value._id || value.id || "");
  }

  return String(value);
};

// ================= SKELETONS =================

const PerformanceSkeleton = ({ isDark }) => {
  const bar = isDark ? "bg-slate-600/75" : "bg-slate-200/90";

  return (
    <div className="mt-7 space-y-6">
      {[0, 1, 2, 3].map((item) => (
        <div key={item} className="space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className={`h-4 w-40 animate-pulse rounded ${bar}`} />
            <div className={`h-4 w-10 animate-pulse rounded ${bar}`} />
          </div>
          <div className={`h-2.5 w-full animate-pulse rounded-full ${bar}`} />
        </div>
      ))}
    </div>
  );
};

const ReportsSkeleton = ({ colors, cardStyle, isDark }) => {
  const bar = isDark ? "bg-slate-600/75" : "bg-slate-200/90";

  return (
    <div
      aria-busy="true"
      aria-label="Loading reports and analytics"
      className="min-h-full space-y-6 px-4 py-5 sm:px-5"
      style={{
        backgroundColor: colors.pageBg,
        color: colors.heading,
      }}
    >
      {/* Header skeleton */}
      <div className="space-y-2">
        <div className={`h-8 w-56 animate-pulse rounded-lg ${bar}`} />
        <div className={`h-4 w-80 max-w-full animate-pulse rounded ${bar}`} />
      </div>

      {/* Toolbar skeleton */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-2">
          <div className={`h-4 w-44 animate-pulse rounded ${bar}`} />
          <div className={`h-3 w-64 animate-pulse rounded ${bar}`} />
        </div>
        <div className={`h-9 w-24 animate-pulse rounded-lg ${bar}`} />
      </div>

      {/* Stat cards skeleton */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((idx) => (
          <div key={idx} className="rounded-2xl border p-5" style={cardStyle}>
            <div className="flex items-center justify-between">
              <div className={`h-11 w-11 animate-pulse rounded-xl ${bar}`} />
              <div className={`h-8 w-16 animate-pulse rounded-lg ${bar}`} />
            </div>
            <div className={`mt-4 h-4 w-32 animate-pulse rounded ${bar}`} />
            <div className={`mt-2 h-3 w-36 animate-pulse rounded ${bar}`} />
          </div>
        ))}
      </div>

      {/* Analytics cards skeleton */}
      <div className="grid gap-6 lg:grid-cols-2">
        {[0, 1].map((idx) => (
          <div key={idx} className="rounded-2xl border p-5 sm:p-6" style={cardStyle}>
            <div className="flex items-center gap-3">
              <div className={`h-10 w-10 animate-pulse rounded-lg ${bar}`} />
              <div className="space-y-2">
                <div className={`h-5 w-40 animate-pulse rounded ${bar}`} />
                <div className={`h-3.5 w-52 animate-pulse rounded ${bar}`} />
              </div>
            </div>
            <PerformanceSkeleton isDark={isDark} />
          </div>
        ))}
      </div>
    </div>
  );
};

// ================= REPORTS COMPONENT =================

export const Reports = () => {
  const { organizationId } = useOutletContext() || {};
  const { theme } = useTheme();

  const isDark = theme === "dark";

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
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

    progressBg: isDark ? "#334155" : "#f1f5f9",

    buttonBg: isDark ? "#1e293b" : "#ffffff",
    buttonBorder: isDark ? "#334155" : "#e2e8f0",
    buttonText: isDark ? "#cbd5e1" : "#475569",

    errorBg: isDark ? "#450a0a" : "#fef2f2",
    errorBorder: isDark ? "#7f1d1d" : "#fecaca",
    errorText: isDark ? "#fca5a5" : "#dc2626",
  };

  // ================= SHARED CARD STYLE =================

  const cardStyle = {
    backgroundColor: colors.cardBg,
    border: `1px solid ${colors.cardBorder}`,
    borderRadius: "18px",
    transition: "background-color 200ms ease, border-color 200ms ease",
  };

  useEffect(() => {
    return () => {
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
    };
  }, []);

  // ================= FETCH REPORTS =================

  const fetchReports = useCallback(
    async ({ isRefresh = false } = {}) => {
      const currentRequestId = ++requestIdRef.current;

      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
        loadingTimeoutRef.current = null;
      }

      if (!organizationId) {
        setProjects([]);
        setTasks([]);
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

        const [
          projectResponse,
          taskResponse,
          memberResponse,
        ] = await Promise.all([
          getOwnerProjects(organizationId),
          getOwnerTasks(organizationId),
          getOwnerMembers(organizationId),
        ]);

        if (currentRequestId !== requestIdRef.current) return;

        const projectList = normalizeList(projectResponse, ["projects"]);
        const taskList = normalizeList(taskResponse, ["tasks"]);
        const memberList = normalizeList(memberResponse, ["members"]);

        setProjects(projectList);
        setTasks(taskList);
        setMembers(memberList);
      } catch (err) {
        if (currentRequestId !== requestIdRef.current) return;

        setError(
          err?.response?.data?.message ||
            "Unable to fetch organization reports."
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
    fetchReports({ isRefresh: false });
  }, [fetchReports]);

  if (loading) {
    return (
      <ReportsSkeleton
        colors={colors}
        cardStyle={cardStyle}
        isDark={isDark}
      />
    );
  }

  // ================= STATISTICS =================

  const totalProjects = projects.length;
  const totalTasks = tasks.length;

  const completedProjects = projects.filter(
    (project) => project.status?.toLowerCase() === "completed"
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status?.toLowerCase() === "done"
  ).length;

  const activeMembers = members.filter(
    (member) => member.status?.toLowerCase() === "active"
  ).length;

  const projectCompletion = totalProjects
    ? Math.round((completedProjects / totalProjects) * 100)
    : 0;

  const taskCompletion = totalTasks
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;

  // ================= MEMBER PRODUCTIVITY =================

  const getAssignedTasks = (member) => {
    const userId = getId(member.user);

    if (!userId) return [];

    return tasks.filter(
      (task) =>
        Array.isArray(task.assignees) &&
        task.assignees.some((assignee) => getId(assignee) === userId)
    );
  };

  const memberRates = members
    .map((member) => {
      const assignedTasks = getAssignedTasks(member);

      if (!assignedTasks.length) return null;

      const completed = assignedTasks.filter(
        (task) => task.status?.toLowerCase() === "done"
      ).length;

      return (completed / assignedTasks.length) * 100;
    })
    .filter((rate) => rate !== null);

  const teamProductivity = memberRates.length
    ? Math.round(
        memberRates.reduce((total, rate) => total + rate, 0) /
          memberRates.length
      )
    : 0;

  // ================= PROJECT PERFORMANCE =================

  const projectPerformance = projects.map((project) => {
    const projectId = getId(project);

    const projectTasks = tasks.filter(
      (task) => getId(task.project) === projectId
    );

    const completed = projectTasks.filter(
      (task) => task.status?.toLowerCase() === "done"
    ).length;

    const progress = projectTasks.length
      ? Math.round((completed / projectTasks.length) * 100)
      : project.status?.toLowerCase() === "completed"
        ? 100
        : 0;

    return {
      id: projectId,
      name: project.name || "Untitled Project",
      progress,
    };
  });

  // ================= TEAM PERFORMANCE =================

  const teamPerformance = members
    .map((member) => {
      const assignedTasks = getAssignedTasks(member);

      const completed = assignedTasks.filter(
        (task) => task.status?.toLowerCase() === "done"
      ).length;

      const productivity = assignedTasks.length
        ? Math.round((completed / assignedTasks.length) * 100)
        : 0;

      return {
        id: getId(member),
        name: member.user?.name || member.name || "Unknown Member",
        totalTasks: assignedTasks.length,
        productivity,
      };
    })
    .filter((member) => member.totalTasks > 0)
    .sort((a, b) => b.productivity - a.productivity)
    .slice(0, 5);

  // ================= STAT VALUES =================

  const statValues = {
    projectCompletion: `${projectCompletion}%`,
    taskCompletion: `${taskCompletion}%`,
    teamProductivity: `${teamProductivity}%`,
    activeMembers,
  };

  // ================= PROGRESS BAR =================

  const ProgressBar = ({ value }) => (
    <div
      className="h-2.5 w-full overflow-hidden rounded-full"
      style={{ backgroundColor: colors.progressBg }}
    >
      <div
        className="h-full rounded-full bg-purple-600 transition-all duration-500"
        style={{
          width: `${Math.min(100, Math.max(0, value))}%`,
        }}
      />
    </div>
  );

  // ================= EMPTY STATE =================

  const EmptyState = ({ message }) => (
    <div className="flex min-h-[150px] flex-col items-center justify-center text-center">
      <div
        className="mb-3 rounded-full p-3"
        style={{
          backgroundColor: isDark ? "#1e293b" : "#f1f5f9",
          color: colors.subtle,
        }}
      >
        <ClipboardList size={24} />
      </div>

      <p className="text-sm" style={{ color: colors.muted }}>
        {message}
      </p>
    </div>
  );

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
        <h1 className="text-2xl font-bold" style={{ color: colors.heading }}>
          Reports & Analytics
        </h1>

        <p className="mt-1 text-sm" style={{ color: colors.muted }}>
          Analyze organization performance and productivity.
        </p>
      </div>

      {/* ================= TOOLBAR ================= */}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium" style={{ color: colors.body }}>
            Organization Performance
          </p>

          <p className="mt-1 text-xs" style={{ color: colors.subtle }}>
            Overview of projects, tasks and team activity.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchReports({ isRefresh: true })}
          disabled={refreshing}
          style={{
            backgroundColor: colors.buttonBg,
            border: `1px solid ${colors.buttonBorder}`,
            color: colors.buttonText,
          }}
          className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* ================= ERROR ================= */}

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

      {/* ================= STATISTICS ================= */}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.key}
              className="rounded-2xl border p-5 transition-colors duration-200"
              style={cardStyle}
            >
              <div className="flex items-center justify-between">
                <div
                  className={`rounded-xl p-3 ${
                    isDark
                      ? iconColors[card.color].dark
                      : iconColors[card.color].light
                  }`}
                >
                  <Icon size={22} />
                </div>

                <span
                  className="text-2xl font-bold"
                  style={{ color: colors.heading }}
                >
                  {statValues[card.key]}
                </span>
              </div>

              <h3
                className="mt-4 text-sm font-semibold"
                style={{ color: colors.body }}
              >
                {card.title}
              </h3>

              <p className="mt-1 text-xs" style={{ color: colors.subtle }}>
                Organization statistics
              </p>
            </div>
          );
        })}
      </div>

      {/* ================= ANALYTICS ================= */}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* PROJECT PERFORMANCE */}

        <div className="rounded-2xl border p-5 sm:p-6" style={cardStyle}>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-purple-500/10 p-2 text-purple-500">
              <BarChart3 size={21} />
            </div>

            <div>
              <h2 className="font-bold" style={{ color: colors.heading }}>
                Project Performance
              </h2>

              <p className="mt-1 text-xs" style={{ color: colors.muted }}>
                Completion progress by project.
              </p>
            </div>
          </div>

          {projectPerformance.length === 0 ? (
            <EmptyState message="No project data available." />
          ) : (
            <div className="mt-7 space-y-6">
              {projectPerformance.map((project) => (
                <div key={project.id}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span
                      className="truncate text-sm font-medium"
                      style={{ color: colors.body }}
                    >
                      {project.name}
                    </span>

                    <span
                      className="shrink-0 text-sm font-semibold"
                      style={{ color: colors.heading }}
                    >
                      {project.progress}%
                    </span>
                  </div>

                  <ProgressBar value={project.progress} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* TEAM PRODUCTIVITY */}

        <div className="rounded-2xl border p-5 sm:p-6" style={cardStyle}>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-500/10 p-2 text-green-500">
              <TrendingUp size={21} />
            </div>

            <div>
              <h2 className="font-bold" style={{ color: colors.heading }}>
                Team Productivity
              </h2>

              <p className="mt-1 text-xs" style={{ color: colors.muted }}>
                Top five members by task completion.
              </p>
            </div>
          </div>

          {teamPerformance.length === 0 ? (
            <EmptyState message="No assigned task data available." />
          ) : (
            <div className="mt-7 space-y-6">
              {teamPerformance.map((member) => (
                <div key={member.id}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p
                        className="truncate text-sm font-medium"
                        style={{ color: colors.body }}
                      >
                        {member.name}
                      </p>

                      <p
                        className="mt-1 text-xs"
                        style={{ color: colors.subtle }}
                      >
                        {member.totalTasks} assigned tasks
                      </p>
                    </div>

                    <span
                      className="shrink-0 text-sm font-semibold"
                      style={{ color: colors.heading }}
                    >
                      {member.productivity}%
                    </span>
                  </div>

                  <ProgressBar value={member.productivity} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reports;