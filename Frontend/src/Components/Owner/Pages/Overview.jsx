
import { useCallback, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";

import {
  FolderKanban,
  Users,
  CheckSquare,
  TrendingUp,
  Activity,
  BarChart3,
  RefreshCw,
} from "lucide-react";

import PageHeader from "../Components/PageHeader";
import StatCard from "../Components/StatCard";

import {
  getOrganizationDashboard,
} from "../../../Services/OrganizationServices";

import { useTheme } from "../../../Context/ThemeContext";

const initialDashboard = {
  stats: {
    totalProjects: 0,
    totalMembers: 0,
    totalTasks: 0,
    completedTasks: 0,
    productivity: 0,
  },
  activities: [],
};

export const Overview = () => {
  const outletContext = useOutletContext();
  const organizationId = outletContext?.organizationId;

  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [dashboard, setDashboard] = useState(initialDashboard);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ================= THEME STYLES =================

  const pageStyle = isDark
    ? "bg-[#171923] text-slate-100"
    : "bg-[#f7f8fc] text-slate-900";

  const cardStyle = isDark
    ? "border-slate-700 bg-[#202433]"
    : "border-slate-200 bg-white";

  const headingStyle = isDark
    ? "text-slate-100"
    : "text-slate-900";

  const descriptionStyle = isDark
    ? "text-slate-400"
    : "text-slate-500";

  // ================= FETCH DASHBOARD =================

  const fetchDashboard = useCallback(async () => {
    if (!organizationId) {
      setError("Organization ID is missing.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await getOrganizationDashboard(
        organizationId
      );

      console.log("Dashboard API Response:", response);

      const data =
        response?.dashboard ??
        response?.data?.dashboard ??
        response?.data?.data ??
        response?.data ??
        response;

      const stats = data?.stats ?? {};

      setDashboard({
        stats: {
          totalProjects: stats.totalProjects ?? 0,
          totalMembers: stats.totalMembers ?? 0,
          totalTasks: stats.totalTasks ?? 0,
          completedTasks: stats.completedTasks ?? 0,
          productivity: stats.productivity ?? 0,
        },

        activities: Array.isArray(data?.activities)
          ? data.activities
          : [],
      });

    } catch (err) {
      console.error("Dashboard API Error:", err);

      setError(
        err?.response?.data?.message ||
        err?.response?.data?.msg ||
        err?.message ||
        "Unable to load organization dashboard."
      );

    } finally {
      setLoading(false);
    }
  }, [organizationId]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  // ================= STATISTICS =================

  const stats = [
    {
      title: "Total Projects",
      value: dashboard.stats.totalProjects,
      change: "Organization projects",
      icon: FolderKanban,
    },
    {
      title: "Total Members",
      value: dashboard.stats.totalMembers,
      change: "Active organization members",
      icon: Users,
    },
    {
      title: "Total Tasks",
      value: dashboard.stats.totalTasks,
      change: `${dashboard.stats.completedTasks} tasks completed`,
      icon: CheckSquare,
    },
    {
      title: "Productivity",
      value: `${dashboard.stats.productivity}%`,
      change: "Task completion rate",
      icon: TrendingUp,
    },
  ];

  // ================= FORMAT TIME =================

  const formatTime = (date) => {
    if (!date) return "Recently";

    const timestamp = new Date(date);

    if (Number.isNaN(timestamp.getTime())) {
      return "Recently";
    }

    return timestamp.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const remainingTasks = Math.max(
    0,
    dashboard.stats.totalTasks -
      dashboard.stats.completedTasks
  );

  const productivity = Math.min(
    100,
    Math.max(0, Number(dashboard.stats.productivity) || 0)
  );

  // ================= UI =================

  return (
    <div
      className={`min-h-full px-4 py-4 transition-colors duration-200 ${pageStyle}`}
    >
      {/* PAGE HEADER */}

      <PageHeader
        title="Organization Overview"
        description="Monitor your organization performance and activities."
      />

      {/* ERROR */}

      {error && (
        <div className="mb-5 flex items-center justify-between rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
          <span>{error}</span>

          <button
            onClick={fetchDashboard}
            disabled={loading}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* STATISTICS */}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard
            key={stat.title}
            {...stat}
            value={loading ? "..." : stat.value}
          />
        ))}
      </div>

      {/* MAIN GRID */}

      <div className="mt-7 grid gap-6 xl:grid-cols-3">

        {/* ORGANIZATION PERFORMANCE */}

        <section
          className={`rounded-2xl border p-6 transition-colors duration-200 xl:col-span-2 ${cardStyle}`}
        >
          <div className="flex items-center justify-between">

            <div>
              <h2 className={`text-lg font-bold ${headingStyle}`}>
                Organization Performance
              </h2>

              <p className={`mt-1 text-sm ${descriptionStyle}`}>
                Task completion overview
              </p>
            </div>

            <button
              onClick={fetchDashboard}
              disabled={loading}
              title="Refresh dashboard"
              className={`rounded-lg border p-2 transition ${
                isDark
                  ? "border-slate-700 text-slate-300 hover:bg-slate-700"
                  : "border-slate-200 text-slate-500 hover:bg-slate-50"
              } disabled:opacity-50`}
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
            </button>
          </div>

          {loading ? (
            <div className={`mt-8 flex h-52 items-center justify-center text-sm ${descriptionStyle}`}>
              Loading performance data...
            </div>
          ) : (
            <div className="mt-8">

              {/* PROGRESS */}

              <div className="mb-3 flex justify-between text-sm">
                <span className={`font-medium ${headingStyle}`}>
                  Completed Tasks
                </span>

                <span className="font-bold text-purple-500">
                  {productivity}%
                </span>
              </div>

              <div
                className={`h-4 overflow-hidden rounded-full ${
                  isDark ? "bg-slate-700" : "bg-slate-100"
                }`}
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-600 transition-all duration-700"
                  style={{ width: `${productivity}%` }}
                />
              </div>

              {/* TASK CARDS */}

              <div className="mt-6 grid grid-cols-2 gap-4">

                <div
                  className={`rounded-xl p-4 ${
                    isDark
                      ? "bg-purple-500/10"
                      : "bg-purple-50"
                  }`}
                >
                  <CheckSquare
                    className="mb-2 text-purple-500"
                    size={22}
                  />

                  <p className={`text-2xl font-bold ${headingStyle}`}>
                    {dashboard.stats.completedTasks}
                  </p>

                  <p className={`text-xs ${descriptionStyle}`}>
                    Completed Tasks
                  </p>
                </div>

                <div
                  className={`rounded-xl p-4 ${
                    isDark
                      ? "bg-blue-500/10"
                      : "bg-blue-50"
                  }`}
                >
                  <BarChart3
                    className="mb-2 text-blue-500"
                    size={22}
                  />

                  <p className={`text-2xl font-bold ${headingStyle}`}>
                    {remainingTasks}
                  </p>

                  <p className={`text-xs ${descriptionStyle}`}>
                    Remaining Tasks
                  </p>
                </div>

              </div>
            </div>
          )}
        </section>

        {/* RECENT ACTIVITY */}

        <section
          className={`rounded-2xl border p-6 transition-colors duration-200 ${cardStyle}`}
        >
          <h2 className={`text-lg font-bold ${headingStyle}`}>
            Recent Activity
          </h2>

          <p className={`mt-1 text-sm ${descriptionStyle}`}>
            Latest organization updates
          </p>

          <div className="mt-5 space-y-5">

            {loading ? (
              <p className={`text-sm ${descriptionStyle}`}>
                Loading activities...
              </p>
            ) : dashboard.activities.length === 0 ? (
              <div className="py-8 text-center">
                <Activity
                  size={30}
                  className="mx-auto text-slate-400"
                />

                <p className={`mt-3 text-sm ${descriptionStyle}`}>
                  No recent activities found.
                </p>
              </div>
            ) : (
              dashboard.activities.map((activity) => (
                <div
                  key={activity._id}
                  className="flex gap-3"
                >
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                      isDark
                        ? "bg-purple-500/10 text-purple-400"
                        : "bg-purple-50 text-purple-600"
                    }`}
                  >
                    <Activity size={17} />
                  </div>

                  <div className="min-w-0">
                    <p className={`text-sm font-semibold ${headingStyle}`}>
                      {activity.summary || "Organization activity"}
                    </p>

                    <p className={`mt-1 text-xs ${descriptionStyle}`}>
                      {activity.actor?.name || "A member"} ·{" "}
                      {formatTime(activity.createdAt)}
                    </p>
                  </div>
                </div>
              ))
            )}

          </div>
        </section>

      </div>
    </div>
  );
};

export default Overview;
