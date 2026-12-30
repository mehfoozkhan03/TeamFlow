import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  AlertCircle,
  RefreshCw,
  CalendarDays,
  TrendingUp,
  CheckCircle2,
  Clock3,
  AlertTriangle,
  FolderKanban,
  Users,
  BarChart3,
} from "lucide-react";
import { getLeaderReportAnalytics } from "../../../Services/LeaderServices";
import { ReportAnalyticsSkeleton } from "../../../ResuableComponents/DashboardSkeleton/DashboardSkeleton"; 

const LOADING_DURATION = 1000;

// Match the shared TeamFlow dashboard theme tokens used by the Overview page.
const pageClass = "min-h-full min-w-0 bg-[var(--background)] text-[var(--text-primary)]";
const panelClass =
  "min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6";
const mutedClass = "text-[var(--text-secondary)]";

const chartColors = ["#8b5cf6", "#3b82f6", "#f59e0b", "#94a3b8"];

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

const SummaryCard = ({ item }) => {
  const Icon = item.icon;
  return (
    <article className={`${panelClass} flex min-h-[160px] flex-col justify-between transition-colors`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={`text-sm ${mutedClass}`}>{item.title}</p>
          <p className={`mt-4 text-3xl font-bold tracking-tight ${item.valueClass || "text-[var(--text-primary)]"}`}>
            {item.value}
          </p>
        </div>
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.iconBg}`}>
          <Icon size={20} className={item.iconColor} />
        </span>
      </div>
      <p className={`mt-3 text-xs ${item.noteClass || mutedClass}`}>{item.note}</p>
    </article>
  );
};

const PanelTitle = ({ icon: Icon, children }) => (
  <div className="mb-5 flex items-center gap-3">
    {Icon && (
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/10 text-violet-500">
        <Icon size={18} />
      </span>
    )}
    <h2 className="text-base font-semibold text-[var(--text-primary)]">{children}</h2>
  </div>
);

const TaskCompletionChart = ({ chartData }) => {
  const maxValue = Math.max(5, ...chartData.map((item) => Number(item.count) || 0));
  const axisMax = Math.ceil(maxValue / 5) * 5;

  return (
    <section className={panelClass}>
      <PanelTitle icon={TrendingUp}>Task completion trend</PanelTitle>
      {chartData.length === 0 ? (
        <div className="flex min-h-[210px] items-center justify-center">
          <p className={`text-sm ${mutedClass}`}>No completion history available.</p>
        </div>
      ) : (
        <div className="min-w-0">
          <div className="flex min-w-0">
            <div className={`flex w-8 shrink-0 flex-col justify-between pb-6 pr-2 text-xs ${mutedClass}`}>
              {[4, 3, 2, 1, 0].map((step) => (
                <span key={step}>{Math.round((axisMax * step) / 4)}</span>
              ))}
            </div>
            <div className="min-w-0 flex-1 overflow-x-auto">
              <div
                className="relative flex h-52 min-w-full items-end border-b border-[var(--border)]"
                style={{ minWidth: `${Math.max(chartData.length * 36, 300)}px` }}
              >
                <div className="absolute inset-0 flex flex-col justify-between">
                  {[0, 1, 2, 3, 4].map((line) => (
                    <div key={line} className="w-full border-t border-[var(--border)] opacity-60" />
                  ))}
                </div>
                <div className="relative z-10 flex h-full w-full items-end justify-around gap-2 px-2">
                  {chartData.map((item, index) => {
                    const value = Number(item.count) || 0;
                    return (
                      <div
                        key={`${item.label}-${index}`}
                        className="flex h-full min-w-0 flex-1 items-end justify-center"
                        title={`${item.label}: ${value} completed`}
                      >
                        <div
                          className="w-full max-w-7 rounded-t-lg bg-gradient-to-t from-violet-600 to-violet-400 transition-opacity hover:opacity-75"
                          style={{ height: `${(value / axisMax) * 100}%`, minHeight: value > 0 ? "3px" : "0px" }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
              <div
                className={`mt-3 flex justify-around text-[10px] ${mutedClass}`}
                style={{ minWidth: `${Math.max(chartData.length * 36, 300)}px` }}
              >
                {chartData.map((item, index) => (
                  <span key={`${item.label}-${index}`} className="min-w-0 flex-1 text-center">
                    {item.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

const ProjectProgress = ({ projects }) => (
  <section className={panelClass}>
    <PanelTitle icon={FolderKanban}>Project progress</PanelTitle>
    {projects.length === 0 ? (
      <div className="flex min-h-[210px] items-center justify-center">
        <p className={`text-sm ${mutedClass}`}>No projects available.</p>
      </div>
    ) : (
      <div className="space-y-6">
        {projects.map((project) => {
          const progress = Math.min(100, Math.max(0, Number(project.progress) || 0));
          return (
            <div key={project._id || project.name}>
              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-sm font-bold text-violet-500">
                    {project.name?.charAt(0)?.toUpperCase() || "P"}
                  </span>
                  <span className="min-w-0 break-words text-sm font-medium text-[var(--text-primary)]">
                    {project.name}
                  </span>
                </div>
                <span className={`shrink-0 text-sm font-semibold ${mutedClass}`}>{progress}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-secondary)]">
                <div className="h-full rounded-full bg-violet-600" style={{ width: `${progress}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    )}
  </section>
);

const TasksByStatus = ({ taskStatus, totalTasks }) => {
  const gradient = useMemo(() => {
    if (!totalTasks) return "#8b91a1";
    let current = 0;
    const segments = taskStatus.map((item, index) => {
      const start = current;
      current += (Number(item.count) / totalTasks) * 100;
      return `${chartColors[index % chartColors.length]} ${start}% ${current}%`;
    });
    return `conic-gradient(${segments.join(", ")})`;
  }, [taskStatus, totalTasks]);

  return (
    <section className={panelClass}>
      <PanelTitle icon={BarChart3}>Tasks by status</PanelTitle>
      <div className="flex flex-col items-center justify-center gap-8 py-2 sm:flex-row">
        <div
          className="flex h-36 w-36 shrink-0 items-center justify-center rounded-full"
          style={{ background: gradient }}
        >
          <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full bg-[var(--surface)]">
            <span className="text-2xl font-bold text-[var(--text-primary)]">{totalTasks}</span>
            <span className={`text-xs ${mutedClass}`}>Total tasks</span>
          </div>
        </div>
        <div className="w-full min-w-0 flex-1 space-y-4">
          {taskStatus.length === 0 ? (
            <p className={`text-sm ${mutedClass}`}>No task status data available.</p>
          ) : (
            taskStatus.map((item, index) => (
              <div key={item.label} className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: chartColors[index % chartColors.length] }}
                  />
                  <span className={`break-words text-sm ${mutedClass}`}>{item.label}</span>
                </div>
                <span className="shrink-0 text-sm font-semibold text-[var(--text-primary)]">{item.count}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
};

const TeamWorkload = ({ members }) => (
  <section className={panelClass}>
    <PanelTitle icon={Users}>Team workload</PanelTitle>
    {members.length === 0 ? (
      <div className="flex min-h-[210px] items-center justify-center">
        <p className={`text-sm ${mutedClass}`}>No team workload data available.</p>
      </div>
    ) : (
      <div className="space-y-5">
        {members.map((member, index) => {
          const workload = Math.min(100, Math.max(0, Number(member.workload) || 0));
          return (
            <div key={member.userId || member._id || index}>
              <div className="mb-2 flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-500/10 text-xs font-semibold text-violet-500">
                    {getInitials(member.name)}
                  </span>
                  <span className="min-w-0 break-words text-sm font-medium text-[var(--text-primary)]">
                    {member.name}
                  </span>
                </div>
                <span className={`shrink-0 text-xs ${mutedClass}`}>{workload}% allocated</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-secondary)]">
                <div className="h-full rounded-full bg-violet-600" style={{ width: `${workload}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    )}
    <p className={`mt-6 text-xs leading-relaxed ${mutedClass}`}>
      Workload reflects assigned tasks and capacity, not individual performance.
    </p>
  </section>
);

const ReportAnalytics = () => {
  const { orgId } = useOutletContext() || {};
  const [range, setRange] = useState("30d");
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadingTimeoutRef = useRef(null);
  const requestIdRef = useRef(0);

  useEffect(() => {
    return () => {
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
    };
  }, []);

  const fetchAnalytics = useCallback(async () => {
    const currentRequestId = ++requestIdRef.current;

    if (loadingTimeoutRef.current) {
      clearTimeout(loadingTimeoutRef.current);
      loadingTimeoutRef.current = null;
    }

    if (!orgId) {
      setAnalytics(null);
      setError("Organization ID is missing from workspace context.");
      setLoading(false);
      return;
    }

    const startTime = Date.now();

    try {
      setLoading(true);
      setError("");
      const response = await getLeaderReportAnalytics(orgId, range);
      if (currentRequestId !== requestIdRef.current) return;

      const payload = response?.data?.data ?? response?.data ?? response;
      setAnalytics(payload?.analytics ?? payload);
    } catch (err) {
      if (currentRequestId !== requestIdRef.current) return;

      console.error("Analytics Error:", err);
      setError(
        err?.response?.data?.message ||
          err?.response?.data?.msg ||
          err?.message ||
          "Unable to load reports and analytics."
      );
    } finally {
      if (currentRequestId !== requestIdRef.current) return;

      const elapsedTime = Date.now() - startTime;
      const remainingTime = Math.max(0, LOADING_DURATION - elapsedTime);

      loadingTimeoutRef.current = setTimeout(() => {
        setLoading(false);
        loadingTimeoutRef.current = null;
      }, remainingTime);
    }
  }, [orgId, range]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  if (loading) {
    return <ReportAnalyticsSkeleton variant="leader" />;
  }

  if (error) {
    return (
      <div className={`${pageClass} flex min-h-[60vh] items-center justify-center px-4`}>
        <div className="max-w-md text-center">
          <AlertCircle className="mx-auto text-red-500" size={35} />
          <p className={`mt-3 break-words text-sm ${mutedClass}`}>{error}</p>
          <button
            type="button"
            onClick={fetchAnalytics}
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700"
          >
            <RefreshCw size={15} /> Try Again
          </button>
        </div>
      </div>
    );
  }

  const summaryData = analytics?.summary || {};
  const projects = analytics?.projects || [];
  const taskStatus = analytics?.taskStatus || [];
  const chartData = analytics?.completionTrend || [];
  const teamWorkload = analytics?.teamWorkload || [];
  const totalTasks = Number(summaryData.totalTasks) || 0;
  const completedTasks = Number(summaryData.completedTasks) || 0;
  const pendingTasks = Number(summaryData.pendingTasks) || 0;
  const overdueTasks = Number(summaryData.overdueTasks) || 0;
  const completionRate = summaryData.completionRate ?? getPercentage(completedTasks, totalTasks);
  const completionChange = Number(summaryData.completionChange) || 0;

  const summary = [
    {
      title: "Overall completion",
      value: `${completionRate}%`,
      note: `${completionChange >= 0 ? "↑" : "↓"} ${Math.abs(completionChange)}% from previous period`,
      icon: TrendingUp,
      iconBg: "bg-violet-500/10",
      iconColor: "text-violet-500",
      noteClass: completionChange >= 0 ? "text-emerald-500" : "text-red-500",
    },
    {
      title: "Completed tasks",
      value: completedTasks,
      note: `of ${totalTasks} total tasks`,
      icon: CheckCircle2,
      iconBg: "bg-emerald-500/10",
      iconColor: "text-emerald-500",
    },
    {
      title: "Pending tasks",
      value: pendingTasks,
      note: "Tasks not yet completed",
      icon: Clock3,
      iconBg: "bg-blue-500/10",
      iconColor: "text-blue-500",
    },
    {
      title: "Overdue tasks",
      value: overdueTasks,
      note: overdueTasks > 0 ? "Needs attention" : "No overdue tasks",
      icon: AlertTriangle,
      iconBg: "bg-red-500/10",
      iconColor: "text-red-500",
      valueClass: "text-red-500",
    },
  ];

  return (
    <div className={pageClass}>
      <main className="mx-auto w-full min-w-0 px-5 py-6 sm:px-7 lg:px-8">
        <header className="mb-7 flex min-w-0 flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-violet-500">
              Team leader workspace
            </p>
            <h1 className="break-words text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Reports & Analytics
            </h1>
            <p className={`mt-2 text-sm leading-relaxed ${mutedClass}`}>
              Understand project health, delivery trends and team workload.
            </p>
          </div>
          <div className="flex w-full shrink-0 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 sm:w-auto">
            <CalendarDays size={16} className={`shrink-0 ${mutedClass}`} />
            <select
              aria-label="Date range"
              value={range}
              onChange={(e) => setRange(e.target.value)}
              className="w-full min-w-0 bg-transparent py-3 text-sm font-medium text-[var(--text-primary)] outline-none sm:w-auto"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="all">All time</option>
            </select>
          </div>
        </header>

        <div className="mb-6 grid min-w-0 grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-4">
          {summary.map((item) => (
            <SummaryCard key={item.title} item={item} />
          ))}
        </div>

        <div className="mb-6 grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-2">
          <TaskCompletionChart chartData={chartData} />
          <ProjectProgress projects={projects} />
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-2">
          <TasksByStatus taskStatus={taskStatus} totalTasks={totalTasks} />
          <TeamWorkload members={teamWorkload} />
        </div>
      </main>
    </div>
  );
};

export default ReportAnalytics;