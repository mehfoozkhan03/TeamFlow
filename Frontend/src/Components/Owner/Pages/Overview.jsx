
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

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

import { getOrganizationDashboard } from "../../../Services/OrganizationServices";

export const Overview = () => {
  const { orgId } = useParams();

  const [dashboard, setDashboard] = useState({
    stats: {
      totalProjects: 0,
      totalMembers: 0,
      totalTasks: 0,
      completedTasks: 0,
      productivity: 0,
    },
    activities: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    if (!orgId) return;

    try {
      setLoading(true);
      setError("");

      const response = await getOrganizationDashboard(orgId);

      const data = response?.data ?? response;

      setDashboard({
        stats: {
          totalProjects: data?.stats?.totalProjects ?? 0,
          totalMembers: data?.stats?.totalMembers ?? 0,
          totalTasks: data?.stats?.totalTasks ?? 0,
          completedTasks: data?.stats?.completedTasks ?? 0,
          productivity: data?.stats?.productivity ?? 0,
        },
        activities: data?.activities ?? [],
      });
    } catch (err) {
      console.error("Dashboard error:", err);

      setError(
        err?.response?.data?.message ||
        "Unable to load organization dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, [orgId]);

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

  const formatTime = (date) => {
    if (!date) return "Recently";

    const timestamp = new Date(date);

    if (Number.isNaN(timestamp.getTime())) return "Recently";

    return timestamp.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div>
      <PageHeader
        title="Organization Overview"
        description="Monitor your organization performance and activities."
      />

      {error && (
        <div className="mb-5 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span>{error}</span>

          <button
            onClick={fetchDashboard}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard
            key={stat.title}
            {...stat}
            value={loading ? "..." : stat.value}
          />
        ))}
      </div>

      <div className="mt-7 grid gap-6 xl:grid-cols-3">

        {/* ORGANIZATION PERFORMANCE */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Organization Performance
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Task completion overview
              </p>
            </div>

            <button
              onClick={fetchDashboard}
              disabled={loading}
              className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"
              title="Refresh dashboard"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
            </button>
          </div>

          {loading ? (
            <div className="mt-8 flex h-52 items-center justify-center text-sm text-slate-400">
              Loading performance data...
            </div>
          ) : (
            <div className="mt-8">
              <div className="mb-3 flex justify-between text-sm">
                <span className="font-medium text-slate-700">
                  Completed Tasks
                </span>

                <span className="font-bold text-purple-600">
                  {dashboard.stats.productivity}%
                </span>
              </div>

              <div className="h-4 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-600 transition-all duration-700"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(0, dashboard.stats.productivity)
                    )}%`,
                  }}
                />
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-purple-50 p-4">
                  <CheckSquare
                    className="mb-2 text-purple-600"
                    size={22}
                  />

                  <p className="text-2xl font-bold text-slate-900">
                    {dashboard.stats.completedTasks}
                  </p>

                  <p className="text-xs text-slate-500">
                    Completed Tasks
                  </p>
                </div>

                <div className="rounded-xl bg-blue-50 p-4">
                  <BarChart3
                    className="mb-2 text-blue-600"
                    size={22}
                  />

                  <p className="text-2xl font-bold text-slate-900">
                    {Math.max(
                      0,
                      dashboard.stats.totalTasks -
                      dashboard.stats.completedTasks
                    )}
                  </p>

                  <p className="text-xs text-slate-500">
                    Remaining Tasks
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RECENT ACTIVITY */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Recent Activity
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Latest organization updates
          </p>

          <div className="mt-5 space-y-5">
            {loading ? (
              <p className="text-sm text-slate-400">
                Loading activities...
              </p>
            ) : dashboard.activities.length === 0 ? (
              <div className="py-8 text-center">
                <Activity
                  size={30}
                  className="mx-auto text-slate-300"
                />

                <p className="mt-3 text-sm text-slate-500">
                  No recent activities found.
                </p>
              </div>
            ) : (
              dashboard.activities.map((activity) => (
                <div
                  key={activity._id}
                  className="flex gap-3"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-purple-50 text-purple-600">
                    <Activity size={17} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800">
                      {activity.summary || "Organization activity"}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {activity.actor?.name || "A member"} ·{" "}
                      {formatTime(activity.createdAt)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
