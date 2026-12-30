
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";

import {
  Activity,
  AlertCircle,
  Check,
  Clock3,
  ClipboardList,
  Folder,
  ChevronRight,
} from "lucide-react";

import { StatisticCard } from "../components/StatisticCard";
import { WelcomeBanner } from "../components/WelcomeBanner";

import { OrganizationAccessDenied } from "../OrganizationAccessDenied";

import {
  getMyOrganizationTasks,
  updateMemberTask,
  getMemberProjects,
  getMemberActivities,
} from "../../../Services/MemberServices";

import { useTheme } from "../../../Context/ThemeContext";

// DashboardSkeleton is the default export from DashboardSkeleton.jsx.
import DashboardSkeleton from "../../../ResuableComponents/DashboardSkeleton/DashboardSkeleton";

const statusLabels = {
  todo: "To Do",
  in_progress: "In Progress",
  in_review: "In Review",
  blocked: "Blocked",
  done: "Completed",
};

// Safely handle either a populated project object or a plain project ID.
const getProjectName = (project) => {
  if (!project) return "No project";
  if (typeof project === "string") return "Project";
  return project.name || project.title || project.key || "No project";
};

const getTaskId = (task) => task?._id || task?.id;

const getToday = () => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
};

const isOverdue = (task) => {
  if (!task.dueDate || task.status === "done") return false;

  const dueDate = new Date(task.dueDate);

  if (Number.isNaN(dueDate.getTime())) return false;

  dueDate.setHours(0, 0, 0, 0);

  return dueDate < getToday();
};

const formatDueDate = (date) => {
  if (!date) return "No deadline";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "No deadline";

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
};

const getRelativeTime = (date) => {
  if (!date) return "";

  const timestamp = new Date(date).getTime();

  if (Number.isNaN(timestamp)) return "";

  const minutes = Math.floor(
    Math.max(0, Date.now() - timestamp) / 60000
  );

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours} hr ago`;

  const days = Math.floor(hours / 24);

  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;

  return formatDueDate(date);
};

export const MemberDashboard = () => {
  const navigate = useNavigate();

  const {
    organizationId,
    currentTeam,
    memberUser,
  } = useOutletContext() || {};

  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [activities, setActivities] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [accessDenied, setAccessDenied] = useState(false);
  const [updatingTask, setUpdatingTask] = useState(null);

  const cardStyle = isDark
    ? "border-slate-700 bg-[#202433]"
    : "border-slate-200 bg-white";

  const headingStyle = isDark
    ? "text-slate-100"
    : "text-slate-900";

  const descriptionStyle = isDark
    ? "text-slate-400"
    : "text-slate-500";

  // Fetch dashboard information from backend.
  
const LOADING_DURATION = 1000;

const fetchDashboardData = useCallback(async () => {
  if (!organizationId) {
    setLoading(false);
    setError("Organization information is unavailable.");
    return;
  }

  const startTime = Date.now();

  try {
    setLoading(true);
    setError("");
    setAccessDenied(false);

    const [
      taskResponse,
      projectResponse,
      activityResponse,
    ] = await Promise.all([
      getMyOrganizationTasks(organizationId),
      getMemberProjects(organizationId),
      getMemberActivities(organizationId),
    ]);

    const fetchedTasks = taskResponse?.tasks || [];
    const fetchedProjects = projectResponse?.projects || [];
    const fetchedActivities = activityResponse?.data || [];

    setTasks(
      fetchedTasks.map((task) => ({
        ...task,
        id: task._id,
        statusLabel: statusLabels[task.status] || task.status,
        projectName: getProjectName(
          task.project || task.projectId
        ),
      }))
    );

    setProjects(fetchedProjects);
    setActivities(fetchedActivities);

  } catch (err) {
    console.error(
      "Member dashboard error:",
      err.response?.data || err
    );

    const statusCode = err.response?.status;
    const message = err.response?.data?.message || "";

    if (
      statusCode === 403 &&
      message.toLowerCase().includes(
        "active member of this organization"
      )
    ) {
      setAccessDenied(true);
      setTasks([]);
      setProjects([]);
      setActivities([]);
      setError("");
      return;
    }

    setError(
      message || "Failed to load dashboard information."
    );

  } finally {
    const elapsedTime = Date.now() - startTime;

    const remainingTime = Math.max(
      0,
      LOADING_DURATION - elapsedTime
    );

    setTimeout(() => {
      setLoading(false);
    }, remainingTime);
  }
}, [organizationId]);


  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Show the access-denied page instead of the organization dashboard.
  if (accessDenied) {
    return <OrganizationAccessDenied />;
  }

  // Show the overview skeleton while dashboard data is loading.
  if (loading) {
    return <DashboardSkeleton />;
  }

  // Calculate task statistics.
  const taskCounts = {
    total: tasks.length,

    todo: tasks.filter((task) => task.status === "todo").length,

    inProgress: tasks.filter(
      (task) => task.status === "in_progress"
    ).length,

    inReview: tasks.filter(
      (task) => task.status === "in_review"
    ).length,

    blocked: tasks.filter(
      (task) => task.status === "blocked"
    ).length,

    completed: tasks.filter(
      (task) => task.status === "done"
    ).length,

    overdue: tasks.filter(isOverdue).length,
  };

  // Workload chart.
  const getChartGradient = () => {
    if (taskCounts.total === 0) {
      return "conic-gradient(#94a3b8 0deg 360deg)";
    }

    const values = [
      taskCounts.todo,
      taskCounts.inProgress,
      taskCounts.inReview,
      taskCounts.blocked,
      taskCounts.completed,
    ];

    const colors = [
      "#b99af8",
      "#7028ed",
      "#94a3b8",
      "#ef4444",
      "#20b486",
    ];

    let currentDegree = 0;

    const segments = values.map((value, index) => {
      const nextDegree =
        currentDegree + (value / taskCounts.total) * 360;

      const segment =
        `${colors[index]} ${currentDegree}deg ${nextDegree}deg`;

      currentDegree = nextDegree;

      return segment;
    });

    return `conic-gradient(${segments.join(", ")})`;
  };

  // Upcoming assigned tasks.
  const upcomingTasks = [...tasks]
    .filter(
      (task) => task.status !== "done" && task.dueDate
    )
    .sort(
      (a, b) => new Date(a.dueDate) - new Date(b.dueDate)
    )
    .slice(0, 3);

  // Persist completion changes through backend.
  const handleTaskToggle = async (taskId) => {
    const selectedTask = tasks.find(
      (task) => task._id === taskId || task.id === taskId
    );

    if (!selectedTask || updatingTask) return;

    const newStatus =
      selectedTask.status === "done" ? "todo" : "done";

    try {
      setUpdatingTask(taskId);

      await updateMemberTask(
        organizationId,
        selectedTask._id,
        { status: newStatus }
      );

      setTasks((previousTasks) =>
        previousTasks.map((task) =>
          task._id === selectedTask._id
            ? {
                ...task,
                status: newStatus,
                statusLabel: statusLabels[newStatus],
              }
            : task
        )
      );
    } catch (err) {
      console.error(
        "Task update error:",
        err.response?.data || err
      );

      setError(
        err.response?.data?.message ||
          "Unable to update task status."
      );
    } finally {
      setUpdatingTask(null);
    }
  };

  // Calculate progress from this member's assigned tasks.
  const projectStats = projects.map((project) => {
    const projectTasks = tasks.filter(
      (task) =>
        String(
          task.project?._id ||
          task.projectId?._id ||
          task.projectId ||
          task.project
        ) === String(project._id)
    );

    const completedTasks = projectTasks.filter(
      (task) => task.status === "done"
    ).length;

    const totalTasks = projectTasks.length;

    const progress = totalTasks
      ? Math.round((completedTasks / totalTasks) * 100)
      : 0;

    return {
      ...project,
      totalTasks,
      completedTasks,
      progress,
    };
  });

  return (
    <main
      className={`min-h-full space-y-5 p-6 transition-colors duration-200 max-md:p-4 ${
        isDark
          ? "bg-[#171923] text-slate-100"
          : "bg-[#f7f8fc] text-slate-900"
      }`}
    >
      <WelcomeBanner
        user={memberUser}
        teamName={currentTeam?.teamName}
        organizationName={currentTeam?.organizationId?.name}
        role={
          currentTeam?.members?.find(
            (member) =>
              String(member.user?._id || member.user) ===
              String(memberUser?._id)
          )?.role === "leader"
            ? "Team Leader"
            : "Team Member"
        }
      />

      {error && (
        <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-sm text-rose-600">
          {error}

          <button
            onClick={fetchDashboardData}
            className="ml-3 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Statistics */}
      <section className="grid grid-cols-4 gap-3.5 max-xl:grid-cols-2 max-sm:grid-cols-1">
        <StatisticCard
          title="Assigned to Me"
          value={taskCounts.total}
          subtitle="Total assigned tasks"
          icon={ClipboardList}
          tone="violet"
        />

        <StatisticCard
          title="In Progress"
          value={taskCounts.inProgress}
          subtitle="Currently working on"
          icon={Clock3}
          tone="blue"
        />

        <StatisticCard
          title="Completed"
          value={taskCounts.completed}
          subtitle="Successfully completed"
          icon={Check}
          tone="green"
        />

        <StatisticCard
          title="Overdue"
          value={taskCounts.overdue}
          subtitle="Require attention"
          icon={AlertCircle}
          tone="red"
        />
      </section>

      {/* My Tasks */}
      <section
        className={`overflow-hidden rounded-2xl border transition-colors duration-200 ${cardStyle}`}
      >
        <div className="flex items-start justify-between p-5">
          <div>
            <h2 className={`text-base font-semibold ${headingStyle}`}>
              My Tasks
            </h2>

            <p className={`mt-1 text-[11px] ${descriptionStyle}`}>
              Keep track of what needs your attention.
            </p>
          </div>

          <button
            onClick={() => navigate("/member/tasks")}
            className="flex items-center gap-2 text-[11px] font-semibold text-violet-500 hover:text-violet-400"
          >
            View all <ChevronRight size={16} />
          </button>
        </div>

        {tasks.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead
                className={isDark ? "bg-slate-800/70" : "bg-slate-50"}
              >
                <tr
                  className={`text-[10px] uppercase tracking-wide ${descriptionStyle}`}
                >
                  <th className="px-5 py-3 font-semibold">Task</th>
                  <th className="px-5 py-3 font-semibold">Project</th>
                  <th className="px-5 py-3 font-semibold">Due date</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">
                    Complete
                  </th>
                </tr>
              </thead>

              <tbody>
                {tasks.slice(0, 3).map((task) => {
                  const taskId = getTaskId(task);
                  const completed = task.status === "done";
                  const overdue = isOverdue(task);

                  return (
                    <tr
                      key={taskId}
                      className={`border-t ${
                        isDark
                          ? "border-slate-700"
                          : "border-slate-100"
                      }`}
                    >
                      <td className="px-5 py-4">
                        <p className={`text-xs font-semibold ${headingStyle}`}>
                          {task.title || "Untitled task"}
                        </p>

                        <p className={`mt-1 text-[10px] ${descriptionStyle}`}>
                          {task.priority || "No priority"} priority
                        </p>
                      </td>

                      <td className={`px-5 py-4 text-xs ${descriptionStyle}`}>
                        {getProjectName(task.project || task.projectId)}
                      </td>

                      <td
                        className={`px-5 py-4 text-xs ${
                          overdue ? "text-rose-500" : descriptionStyle
                        }`}
                      >
                        {formatDueDate(task.dueDate)}

                        {overdue && (
                          <span className="ml-1 font-semibold">
                            (Overdue)
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                            completed
                              ? isDark
                                ? "bg-emerald-500/10 text-emerald-400"
                                : "bg-emerald-50 text-emerald-700"
                              : isDark
                                ? "bg-violet-500/10 text-violet-300"
                                : "bg-violet-50 text-violet-700"
                          }`}
                        >
                          {statusLabels[task.status] ||
                            task.status ||
                            "Unknown"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleTaskToggle(taskId)}
                          disabled={updatingTask === taskId}
                          aria-label={
                            completed
                              ? "Mark task as not completed"
                              : "Mark task as completed"
                          }
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-full border transition disabled:cursor-not-allowed disabled:opacity-50 ${
                            completed
                              ? "border-emerald-500 bg-emerald-500 text-white"
                              : isDark
                                ? "border-slate-600 text-slate-400 hover:border-violet-400"
                                : "border-slate-300 text-slate-400 hover:border-violet-500 hover:text-violet-600"
                          }`}
                        >
                          {updatingTask === taskId
                            ? "…"
                            : <Check size={14} />}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="p-6 text-center text-sm text-slate-400">
            No assigned tasks yet.
          </p>
        )}
      </section>

      <div className="grid grid-cols-[1.7fr_1fr] gap-4 max-xl:grid-cols-1">
        {/* Workload */}
        <section
          className={`rounded-2xl border p-5 transition-colors duration-200 ${cardStyle}`}
        >
          <div>
            <h2 className={`text-base font-semibold ${headingStyle}`}>
              My Workload
            </h2>

            <p className={`mt-1 text-[11px] ${descriptionStyle}`}>
              Your assigned task status.
            </p>
          </div>

          <div className="mt-5 flex items-center gap-7 max-sm:flex-col">
            <div
              className="grid h-40 w-40 shrink-0 place-items-center rounded-full"
              style={{ background: getChartGradient() }}
            >
              <div
                className={`grid h-24 w-24 place-items-center rounded-full text-center ${
                  isDark ? "bg-[#202433]" : "bg-white"
                }`}
              >
                <div>
                  <p className={`text-xl font-bold ${headingStyle}`}>
                    {taskCounts.total}
                  </p>

                  <p className={`mt-1 text-[10px] ${descriptionStyle}`}>
                    Total tasks
                  </p>
                </div>
              </div>
            </div>

            <div
              className={`w-full space-y-4 text-xs ${
                isDark ? "text-slate-300" : "text-slate-500"
              }`}
            >
              {[
                ["To Do", taskCounts.todo, "bg-violet-300"],
                ["In Progress", taskCounts.inProgress, "bg-violet-600"],
                ["In Review", taskCounts.inReview, "bg-slate-400"],
                ["Blocked", taskCounts.blocked, "bg-red-500"],
                ["Completed", taskCounts.completed, "bg-emerald-500"],
              ].map(([name, count, color]) => (
                <div
                  key={name}
                  className="flex items-center gap-3"
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${color}`}
                  />

                  <span className="flex-1">{name}</span>

                  <b className={headingStyle}>{count}</b>
                </div>
              ))}
            </div>
          </div>

          <div
            className={`mt-5 flex items-center gap-3 rounded-xl px-4 py-3 text-xs ${
              isDark
                ? "bg-violet-500/10 text-violet-300"
                : "bg-violet-50 text-violet-800"
            }`}
          >
            <Activity size={18} />

            <span>
              <b>Keep going!</b> You’re making progress on your assigned tasks.
            </span>
          </div>
        </section>

        {/* Upcoming Deadlines */}
        <section
          className={`rounded-2xl border p-5 transition-colors duration-200 ${cardStyle}`}
        >
          <div>
            <h2 className={`text-base font-semibold ${headingStyle}`}>
              Upcoming Deadlines
            </h2>

            <p className={`mt-1 text-[11px] ${descriptionStyle}`}>
              Plan ahead and stay on track.
            </p>
          </div>

          <div
            className={`mt-5 divide-y ${
              isDark ? "divide-slate-700" : "divide-slate-100"
            }`}
          >
            {upcomingTasks.length > 0 ? (
              upcomingTasks.map((task) => {
                const deadlineDate = new Date(task.dueDate);
                const overdue = isOverdue(task);

                return (
                  <div
                    key={task._id}
                    className="flex items-center gap-3 py-4"
                  >
                    <div
                      className={`rounded-lg px-3 py-2 text-center ${
                        overdue
                          ? isDark
                            ? "bg-rose-500/10 text-rose-400"
                            : "bg-rose-50 text-rose-600"
                          : isDark
                            ? "bg-violet-500/10 text-violet-300"
                            : "bg-violet-50 text-violet-600"
                      }`}
                    >
                      <b className="block text-lg">
                        {String(deadlineDate.getDate()).padStart(2, "0")}
                      </b>

                      <span className="text-[9px]">
                        {deadlineDate
                          .toLocaleString("en-US", {
                            month: "short",
                          })
                          .toUpperCase()}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className={`text-xs font-bold ${headingStyle}`}>
                        {task.title}
                      </p>

                      <p className={`mt-1 text-[10px] ${descriptionStyle}`}>
                        {task.projectName}
                      </p>

                      {overdue && (
                        <p className="mt-1 text-[10px] font-semibold text-rose-500">
                          Overdue
                        </p>
                      )}
                    </div>

                    <span
                      className={`rounded-md px-2 py-1 text-[9px] font-semibold ${
                        isDark
                          ? "bg-rose-500/10 text-rose-400"
                          : "bg-rose-50 text-rose-600"
                      }`}
                    >
                      {task.priority}
                    </span>
                  </div>
                );
              })
            ) : (
              <p className="py-5 text-center text-xs text-slate-400">
                No upcoming deadlines.
              </p>
            )}
          </div>
        </section>
      </div>

      {/* My Projects */}
      <section
        className={`rounded-2xl border p-5 transition-colors duration-200 ${cardStyle}`}
      >
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h2 className={`text-base font-semibold ${headingStyle}`}>
              My Projects
            </h2>

            <p className={`mt-1 text-[11px] ${descriptionStyle}`}>
              Projects you’re contributing to.
            </p>
          </div>

          <button
            onClick={() => navigate("/member/projects")}
            className="text-[11px] font-semibold text-violet-500"
          >
            View all <ChevronRight className="inline" size={15} />
          </button>
        </div>

        {projectStats.length > 0 ? (
          projectStats.map((project) => (
            <div
              key={project._id}
              className={`grid grid-cols-[1.3fr_0.7fr_0.7fr_auto] items-center gap-5 border-t py-5 max-md:grid-cols-1 ${
                isDark ? "border-slate-700" : "border-slate-100"
              }`}
            >
              <div className="flex items-center gap-4">
                <span
                  className={`rounded-xl p-3 ${
                    isDark
                      ? "bg-violet-500/10 text-violet-300"
                      : "bg-violet-50 text-violet-600"
                  }`}
                >
                  <Folder size={22} />
                </span>

                <div className="flex-1">
                  <b className={`text-xs ${headingStyle}`}>
                    {project.name}
                  </b>

                  <p className={`mt-1 text-[10px] ${descriptionStyle}`}>
                    Assigned task progress
                  </p>

                  <div
                    className={`mt-2 h-1.5 rounded-full ${
                      isDark ? "bg-slate-700" : "bg-slate-100"
                    }`}
                  >
                    <div
                      className="h-1.5 rounded-full bg-violet-600"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                </div>

                <b className="text-[10px] text-violet-500">
                  {project.progress}%
                </b>
              </div>

              <div>
                <p className={`text-[10px] ${descriptionStyle}`}>
                  My completed tasks
                </p>

                <b className={`text-xs ${headingStyle}`}>
                  {project.completedTasks} / {project.totalTasks}
                </b>
              </div>

              <div>
                <p className={`text-[10px] ${descriptionStyle}`}>
                  Deadline
                </p>

                <b className={`text-xs ${headingStyle}`}>
                  {formatDueDate(project.dueDate)}
                </b>
              </div>

              <ChevronRight className="text-slate-400" size={20} />
            </div>
          ))
        ) : (
          <p className="py-5 text-center text-xs text-slate-400">
            No projects found.
          </p>
        )}
      </section>

      {/* Recent Team Activity */}
      <section
        className={`rounded-2xl border p-5 transition-colors duration-200 ${cardStyle}`}
      >
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h2 className={`text-base font-semibold ${headingStyle}`}>
              Recent Team Activity
            </h2>

            <p className={`mt-1 text-[11px] ${descriptionStyle}`}>
              Latest updates from your organization.
            </p>
          </div>

          <button
            onClick={() => navigate("/member/activity")}
            className="text-[11px] font-semibold text-violet-500"
          >
            View all
          </button>
        </div>

        <div className="space-y-4">
          {activities.length > 0 ? (
            activities.slice(0, 5).map((item) => (
              <div
                key={item._id}
                className="flex items-start gap-3"
              >
                <span className="mt-1 h-2 w-2 rounded-full bg-violet-500" />

                <div className="min-w-0 flex-1">
                  <p
                    className={`text-xs ${
                      isDark ? "text-slate-300" : "text-slate-600"
                    }`}
                  >
                    <b className={headingStyle}>
                      {item.actor?.name || "A team member"}
                    </b>{" "}
                    {item.summary || item.action || "updated an item"}
                  </p>

                  <p className={`mt-2 text-[10px] ${descriptionStyle}`}>
                    {getProjectName(item.project) !== "No project"
                      ? getProjectName(item.project)
                      : typeof item.task === "object"
                        ? item.task?.title || ""
                        : ""}
                  </p>
                </div>

                <span className="whitespace-nowrap text-[10px] text-slate-400">
                  {getRelativeTime(item.createdAt)}
                </span>
              </div>
            ))
          ) : (
            <p className="py-5 text-center text-xs text-slate-400">
              No recent activity.
            </p>
          )}
        </div>
      </section>
    </main>
  );
};