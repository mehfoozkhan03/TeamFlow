
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useOutletContext } from "react-router-dom";

import {
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  CalendarDays,
} from "lucide-react";

import { getLeaderReportAnalytics } from "../../../Services/LeaderServices";

// ================= COLORS =================

const chartColors = [
  "#7028e8",
  "#3b82f6",
  "#fbbf24",
  "#cbd5e1",
];

const projectColors = [
  "bg-violet-600",
  "bg-blue-500",
  "bg-orange-400",
  "bg-green-500",
];

const avatarColors = [
  "bg-purple-100 text-purple-700",
  "bg-blue-100 text-blue-700",
  "bg-indigo-100 text-indigo-700",
  "bg-orange-100 text-orange-700",
];

// ================= HELPERS =================

const getInitials = (name = "Unknown") =>
  name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const getPercentage = (value, total) =>
  total > 0 ? Math.round((value / total) * 100) : 0;

// ================= SUMMARY CARD =================

const SummaryCard = ({ item }) => (
  <div className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
    <p className="mb-3 text-xs text-gray-400">
      {item.title}
    </p>

    <h2
      className={`wrap-break-word text-2xl font-bold sm:text-3xl ${
        item.title === "Overdue tasks"
          ? "text-red-500"
          : "text-gray-900"
      }`}
    >
      {item.value}
    </h2>

    <p className={`mt-2 wrap-break-word text-[10px] sm:text-xs ${item.color}`}>
      {item.note}
    </p>
  </div>
);

// ================= PROJECT PROGRESS =================

const ProjectProgress = ({ projects }) => (
  <div className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
    <h2 className="mb-6 text-sm font-semibold">
      Project progress
    </h2>

    <div className="space-y-6">
      {projects.length === 0 && (
        <p className="text-xs text-gray-400">
          No projects available.
        </p>
      )}

      {projects.map((project, index) => {
        const progress = Math.min(
          100,
          Math.max(0, Number(project.progress) || 0)
        );

        return (
          <div
            key={project._id || project.name}
            className="min-w-0"
          >
            <div className="mb-3 flex min-w-0 items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gray-50 text-xs font-bold ${
                    projectColors[index % projectColors.length]
                      .replace("bg-", "text-")
                  }`}
                >
                  {project.name?.charAt(0)?.toUpperCase() || "P"}
                </div>

                <span className="min-w-0 break-wordwords text-xs font-semibold text-gray-700">
                  {project.name}
                </span>
              </div>

              <span className="shrink-0 text-xs font-semibold text-gray-700">
                {progress}%
              </span>
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
              <div
                className={`h-full rounded-full ${
                  projectColors[index % projectColors.length]
                }`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

// ================= COMPLETION TREND =================

const TaskCompletionChart = ({ chartData }) => {
  const maxValue = Math.max(
    5,
    ...chartData.map((item) => Number(item.count) || 0)
  );

  const axisMax = Math.ceil(maxValue / 5) * 5;

  return (
    <div className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
      <h2 className="mb-6 text-sm font-semibold">
        Task completion trend
      </h2>

      {chartData.length === 0 ? (
        <p className="py-16 text-center text-xs text-gray-400">
          No completion history available.
        </p>
      ) : (
        <>
          <div className="flex min-w-0">
            <div className="flex w-7 shrink-0 flex-col justify-between pb-5 pr-2 text-[9px] text-gray-400 sm:w-9">
              {[4, 3, 2, 1, 0].map((step) => (
                <span key={step}>
                  {Math.round((axisMax * step) / 4)}
                </span>
              ))}
            </div>

            <div className="min-w-0 flex-1 overflow-x-auto">
              <div
                className="relative flex h-48 min-w-full items-end border-b border-gray-200"
                style={{
                  minWidth: `${Math.max(chartData.length * 34, 300)}px`,
                }}
              >
                <div className="absolute inset-0 flex flex-col justify-between">
                  {[0, 1, 2, 3, 4].map((line) => (
                    <div
                      key={line}
                      className="w-full border-t border-gray-100"
                    />
                  ))}
                </div>

                <div className="relative z-10 flex h-full w-full items-end justify-around gap-2 px-2">
                  {chartData.map((item, index) => {
                    const value = Number(item.count) || 0;

                    return (
                      <div
                        key={`${item.label}-${index}`}
                        className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                        title={`${item.label}: ${value} completed`}
                      >
                        <div
                          className="w-full max-w-5 rounded-t-md bg-linear-to-t from-violet-500 to-violet-600 transition hover:opacity-75"
                          style={{
                            height: `${(value / axisMax) * 100}%`,
                            minHeight: value > 0 ? "3px" : "0px",
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              <div
                className="mt-2 flex justify-around text-[9px] text-gray-400"
                style={{
                  minWidth: `${Math.max(chartData.length * 34, 300)}px`,
                }}
              >
                {chartData.map((item, index) => (
                  <span
                    key={`${item.label}-${index}`}
                    className="min-w-0 flex-1 text-center"
                  >
                    {item.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

// ================= TASKS BY STATUS =================

const TasksByStatus = ({ taskStatus, totalTasks }) => {
  const gradient = useMemo(() => {
    if (!totalTasks) return "#e5e7eb";

    let current = 0;

    const segments = taskStatus.map((item, index) => {
      const start = current;

      current +=
        (Number(item.count) / totalTasks) * 100;

      return `${
        chartColors[index % chartColors.length]
      } ${start}% ${current}%`;
    });

    return `conic-gradient(${segments.join(", ")})`;
  }, [taskStatus, totalTasks]);

  return (
    <div className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
      <h2 className="mb-7 text-sm font-semibold">
        Tasks by status
      </h2>

      <div className="flex flex-col items-center justify-around gap-7 sm:flex-row">
        <div
          className="flex h-36 w-36 shrink-0 items-center justify-center rounded-full"
          style={{ background: gradient }}
        >
          <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full bg-white">
            <span className="text-2xl font-bold text-gray-800">
              {totalTasks}
            </span>

            <span className="text-[10px] text-gray-400">
              Total tasks
            </span>
          </div>
        </div>

        <div className="w-full min-w-0 flex-1 space-y-4">
          {taskStatus.map((item, index) => (
            <div
              key={item.label}
              className="flex min-w-0 items-center justify-between gap-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{
                    backgroundColor:
                      chartColors[index % chartColors.length],
                  }}
                />

                <span className="wrap-break-word text-xs text-gray-500">
                  {item.label}
                </span>
              </div>

              <span className="shrink-0 text-xs font-semibold text-gray-700">
                {item.count}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ================= TEAM WORKLOAD =================

const TeamWorkload = ({ members }) => (
  <div className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
    <h2 className="mb-6 text-sm font-semibold">
      Team workload
    </h2>

    <div className="space-y-5">
      {members.length === 0 && (
        <p className="text-xs text-gray-400">
          No team workload data available.
        </p>
      )}

      {members.map((member, index) => {
        const workload = Math.min(
          100,
          Math.max(0, Number(member.workload) || 0)
        );

        return (
          <div
            key={member.userId || member._id || index}
            className="min-w-0"
          >
            <div className="mb-2 flex min-w-0 items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                    avatarColors[index % avatarColors.length]
                  }`}
                >
                  {getInitials(member.name)}
                </div>

                <span className="min-w-0 wrap-break-word text-xs font-semibold text-gray-700">
                  {member.name}
                </span>
              </div>

              <span className="shrink-0 text-[10px] text-gray-400 sm:text-xs">
                {workload}% allocated
              </span>
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-violet-600"
                style={{ width: `${workload}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>

    <p className="mt-6 text-[10px] leading-relaxed text-gray-400">
      Workload reflects assigned tasks and capacity, not individual performance.
    </p>
  </div>
);

// ================= MAIN REPORT ANALYTICS PAGE =================

const ReportAnalytics = () => {
  const { orgId } = useOutletContext();

  const [range, setRange] = useState("30d");
  const [analytics, setAnalytics] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ================= FETCH ANALYTICS =================

  const fetchAnalytics = useCallback(async () => {
    if (!orgId) {
      setAnalytics(null);
      setError("Organization ID is missing from workspace context.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await getLeaderReportAnalytics(
        orgId,
        range
      );

      const payload =
        response?.data?.data ?? response?.data ?? response;

      setAnalytics(payload?.analytics ?? payload);
    } catch (err) {
      console.error("Analytics Error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data?.msg ||
          err.message ||
          "Unable to load reports and analytics."
      );
    } finally {
      setLoading(false);
    }
  }, [orgId, range]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  // ================= LOADING =================

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="text-center">
          <LoaderCircle
            size={35}
            className="mx-auto animate-spin text-violet-600"
          />

          <p className="mt-3 text-sm text-gray-500">
            Loading reports and analytics...
          </p>
        </div>
      </div>
    );
  }

  // ================= ERROR =================

  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="max-w-md text-center">
          <AlertCircle
            className="mx-auto text-red-500"
            size={35}
          />

          <p className="mt-3 wrap-break-word text-sm text-gray-600">
            {error}
          </p>

          <button
            onClick={fetchAnalytics}
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm text-white transition hover:bg-violet-700"
          >
            <RefreshCw size={15} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // ================= DYNAMIC DATA =================

  const summaryData = analytics?.summary || {};

  const projects = analytics?.projects || [];
  const taskStatus = analytics?.taskStatus || [];
  const chartData = analytics?.completionTrend || [];
  const teamWorkload = analytics?.teamWorkload || [];

  const totalTasks = Number(summaryData.totalTasks) || 0;

  const completedTasks =
    Number(summaryData.completedTasks) || 0;

  const pendingTasks =
    Number(summaryData.pendingTasks) || 0;

  const overdueTasks =
    Number(summaryData.overdueTasks) || 0;

  const completionRate =
    summaryData.completionRate ??
    getPercentage(completedTasks, totalTasks);

  const completionChange =
    Number(summaryData.completionChange) || 0;

  // ================= SUMMARY DATA =================

  const summary = [
    {
      title: "Overall completion",
      value: `${completionRate}%`,
      note: `${completionChange >= 0 ? "↑" : "↓"} ${Math.abs(
        completionChange
      )}% from previous period`,
      color:
        completionChange >= 0
          ? "text-green-600"
          : "text-red-500",
    },
    {
      title: "Completed tasks",
      value: completedTasks,
      note: `of ${totalTasks} total tasks`,
      color: "text-gray-400",
    },
    {
      title: "Pending tasks",
      value: pendingTasks,
      note: "Tasks not yet completed",
      color: "text-gray-400",
    },
    {
      title: "Overdue tasks",
      value: overdueTasks,
      note:
        overdueTasks > 0
          ? "Needs attention"
          : "No overdue tasks",
      color: "text-red-500",
    },
  ];

  // ================= UI =================

  return (
    <div className="min-h-full min-w-0 bg-[#f8f9fc] px-4 py-4">
      <main className="mx-auto w-full min-w-0 p-3 sm:p-5 lg:p-7">

        {/* PAGE HEADER */}

        <div className="mb-6 flex min-w-0 flex-col gap-4 sm:mb-7 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h1 className="wrap-break-word text-xl font-semibold text-gray-900 sm:text-2xl">
              Reports & Analytics
            </h1>

            <p className="mt-2 text-xs leading-relaxed text-gray-500 sm:text-sm">
              Understand project health, delivery trends and team workload.
            </p>
          </div>

          {/* DATE FILTER */}

          <div className="flex w-full shrink-0 items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 sm:w-auto">
            <CalendarDays
              size={15}
              className="shrink-0 text-gray-400"
            />

            <select
              value={range}
              onChange={(e) => setRange(e.target.value)}
              className="w-full min-w-0 bg-transparent py-2.5 text-xs font-medium text-gray-700 outline-none sm:w-auto"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="all">All time</option>
            </select>
          </div>
        </div>

        {/* SUMMARY CARDS */}

        <div className="mb-5 grid min-w-0 grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4 sm:gap-4">
          {summary.map((item) => (
            <SummaryCard
              key={item.title}
              item={item}
            />
          ))}
        </div>

        {/* FIRST ROW */}

        <div className="mb-5 grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">
          <TaskCompletionChart chartData={chartData} />

          <ProjectProgress projects={projects} />
        </div>

        {/* SECOND ROW */}

        <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">
          <TasksByStatus
            taskStatus={taskStatus}
            totalTasks={totalTasks}
          />

          <TeamWorkload members={teamWorkload} />
        </div>

      </main>
    </div>
  );
};

export default ReportAnalytics;