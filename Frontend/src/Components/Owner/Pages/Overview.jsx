import { useCallback, useEffect, useRef, useState } from "react";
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
import { OrganizationOverviewSkeleton } from "../../../ResuableComponents/DashboardSkeleton/DashboardSkeleton";

import { getOrganizationDashboard } from "../../../Services/OrganizationServices";
import { useTheme } from "../../../Context/ThemeContext";

const LOADING_DURATION = 1000;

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

const formatShortDate = (date) => {
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "Recently";

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
};

const getRelativeTime = (date) => {
  if (!date) return "Recently";

  const timestamp = new Date(date).getTime();
  if (Number.isNaN(timestamp)) return "Recently";

  const minutes = Math.floor(Math.max(0, Date.now() - timestamp) / 60000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;

  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;

  return formatShortDate(date);
};

export const Overview = () => {
  const outletContext = useOutletContext();
  const organizationId = outletContext?.organizationId;

  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [dashboard, setDashboard] = useState(initialDashboard);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [animatedProductivity, setAnimatedProductivity] = useState(0);

  const loadingTimeoutRef = useRef(null);

  const pageStyle = isDark
    ? "bg-[#171923] text-slate-100"
    : "bg-[#f7f8fc] text-slate-900";

  const cardStyle = isDark
    ? "border-slate-700 bg-[#202433]"
    : "border-slate-200 bg-white";

  const headingStyle = isDark ? "text-slate-100" : "text-slate-900";
  const descriptionStyle = isDark ? "text-slate-400" : "text-slate-500";

  useEffect(() => {
    return () => {
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
    };
  }, []);

  const fetchDashboard = useCallback(
    async ({ isRefresh = false } = {}) => {
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
        loadingTimeoutRef.current = null;
      }

      if (!organizationId) {
        setError("Organization ID is missing.");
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

        const response = await getOrganizationDashboard(organizationId);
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
          activities: Array.isArray(data?.activities) ? data.activities : [],
        });
      } catch (err) {
        setError(
          err?.response?.data?.message ||
            err?.response?.data?.msg ||
            err?.message ||
            "Unable to load organization dashboard."
        );
      } finally {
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
    fetchDashboard({ isRefresh: false });
  }, [fetchDashboard]);

  const targetProductivity = Math.min(
    100,
    Math.max(0, Number(dashboard.stats.productivity) || 0)
  );

  useEffect(() => {
    if (loading) {
      setAnimatedProductivity(0);
      return;
    }

    let raf1 = 0;
    let raf2 = 0;

    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setAnimatedProductivity(targetProductivity);
      });
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [loading, targetProductivity]);

  if (loading) {
    return <OrganizationOverviewSkeleton cards={4} />;
  }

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
      value: `${targetProductivity}%`,
      change: "Task completion rate",
      icon: TrendingUp,
    },
  ];

  const remainingTasks = Math.max(
    0,
    dashboard.stats.totalTasks - dashboard.stats.completedTasks
  );

  return (
    <div className={`min-h-full px-4 py-4 transition-colors duration-200 ${pageStyle}`}>
      <PageHeader
        title="Organization Overview"
        description="Monitor your organization performance and activities."
      />

      {error && (
        <div className="mb-5 flex items-center justify-between rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
          <span>{error}</span>
          <button
            onClick={() => fetchDashboard({ isRefresh: true })}
            disabled={refreshing}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      <div className="mt-7 grid gap-6 xl:grid-cols-3">
        <section className={`rounded-2xl border p-6 transition-colors duration-200 xl:col-span-2 ${cardStyle}`}>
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
              onClick={() => fetchDashboard({ isRefresh: true })}
              disabled={refreshing}
              title="Refresh dashboard"
              className={`rounded-lg border p-2 transition ${
                isDark
                  ? "border-slate-700 text-slate-300 hover:bg-slate-700"
                  : "border-slate-200 text-slate-500 hover:bg-slate-50"
              } disabled:opacity-50`}
            >
              <RefreshCw size={17} className={refreshing ? "animate-spin" : ""} />
            </button>
          </div>

          <div className="mt-8">
            <div className="mb-3 flex justify-between text-sm">
              <span className={`font-medium ${headingStyle}`}>Completed Tasks</span>
              <span className="font-bold text-purple-500">{targetProductivity}%</span>
            </div>

            <div className={`h-4 overflow-hidden rounded-full ${isDark ? "bg-slate-700" : "bg-slate-100"}`}>
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-600 transition-[width] duration-1000 ease-out"
                style={{ width: `${animatedProductivity}%` }}
              />
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className={`rounded-xl p-4 ${isDark ? "bg-purple-500/10" : "bg-purple-50"}`}>
                <CheckSquare className="mb-2 text-purple-500" size={22} />
                <p className={`text-2xl font-bold ${headingStyle}`}>
                  {dashboard.stats.completedTasks}
                </p>
                <p className={`text-xs ${descriptionStyle}`}>Completed Tasks</p>
              </div>

              <div className={`rounded-xl p-4 ${isDark ? "bg-blue-500/10" : "bg-blue-50"}`}>
                <BarChart3 className="mb-2 text-blue-500" size={22} />
                <p className={`text-2xl font-bold ${headingStyle}`}>{remainingTasks}</p>
                <p className={`text-xs ${descriptionStyle}`}>Remaining Tasks</p>
              </div>
            </div>
          </div>
        </section>

        <section className={`rounded-2xl border p-6 transition-colors duration-200 ${cardStyle}`}>
          <h2 className={`text-lg font-bold ${headingStyle}`}>Recent Activity</h2>
          <p className={`mt-1 text-sm ${descriptionStyle}`}>Latest organization updates</p>

          <div className="mt-5 space-y-5">
            {dashboard.activities.length === 0 ? (
              <div className="py-8 text-center">
                <Activity size={30} className="mx-auto text-slate-400" />
                <p className={`mt-3 text-sm ${descriptionStyle}`}>
                  No recent activities found.
                </p>
              </div>
            ) : (
              dashboard.activities.map((activity) => (
                <div key={activity._id} className="flex gap-3">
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
                      {activity.actor?.name || "A member"} · {getRelativeTime(activity.createdAt)}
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