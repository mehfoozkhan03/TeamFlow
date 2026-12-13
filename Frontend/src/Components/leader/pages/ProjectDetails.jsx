
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useNavigate, useParams } from "react-router-dom";

import {
  MoreHorizontal,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  ListTodo,
  CheckCircle2,
  Clock3,
  CalendarDays,
} from "lucide-react";

import StatCard from "../Components/StatCard.jsx";

import {
  getLeaderProjectDetails,
  getLeaderProjectTasks,
} from "../../../Services/LeaderServices";

// ================= STYLES =================

const priorityStyles = {
  High: "bg-red-50 text-red-600",
  Medium: "bg-amber-50 text-amber-600",
  Low: "bg-blue-50 text-blue-600",
};

const statusStyles = {
  "In Review": "bg-blue-50 text-blue-600",
  "In Progress": "bg-purple-50 text-purple-600",
  "To Do": "bg-gray-100 text-gray-600",
  Completed: "bg-green-50 text-green-600",
  Overdue: "bg-red-50 text-red-600",
};

// ================= HELPERS =================

const getName = (user) => {
  if (!user) return "Unassigned";

  if (typeof user === "string") return "Unknown member";

  return (
    user.name ||
    user.fullName ||
    user.username ||
    "Unknown member"
  );
};

const getInitials = (user) => {
  const name = getName(user);

  return name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
};

const formatDate = (date) => {
  if (!date) return "No deadline";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Invalid date";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getStatus = (task) => {
  const status = task.status || "To Do";

  if (status.toLowerCase() === "completed") {
    return "Completed";
  }

  if (task.dueDate && new Date(task.dueDate) < new Date()) {
    return "Overdue";
  }

  return status;
};

// Supports Axios responses and nested API response objects.
const unwrap = (response) => {
  let result = response?.data ?? response ?? {};

  if (result?.data !== undefined) {
    result = result.data;
  }

  return result;
};

// ================= PROJECT DETAILS =================

const ProjectDetails = () => {
  const { orgId, teamId, projectId } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ================= FETCH PROJECT DATA =================

  const fetchProjectData = useCallback(async () => {
    if (!orgId || !projectId) {
      setError("Organization or project ID is missing.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const [projectResponse, taskResponse] = await Promise.all([
        getLeaderProjectDetails(orgId, projectId),
        getLeaderProjectTasks(orgId, projectId),
      ]);

      const projectData = unwrap(projectResponse);
      const taskData = unwrap(taskResponse);

      const projectResult =
        projectData?.project || projectData;

      const taskResult =
        taskData?.tasks ||
        taskData?.data?.tasks ||
        taskData;

      if (!projectResult || !projectResult._id) {
        throw new Error("Project details were not found.");
      }

      setProject(projectResult);

      setTasks(
        Array.isArray(taskResult) ? taskResult : []
      );
    } catch (err) {
      console.error("Project Fetch Error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load project details."
      );
    } finally {
      setLoading(false);
    }
  }, [orgId, projectId]);

  useEffect(() => {
    fetchProjectData();
  }, [fetchProjectData]);

  // ================= NAVIGATION =================

  const handleBack = () => {
    navigate(
      `/org/${orgId}/team/${teamId}/leader/projects`
    );
  };

  const handleAddTask = () => {
    navigate(
      `/org/${orgId}/team/${teamId}/leader/tasks?projectId=${projectId}`
    );
  };

  // ================= TASK STATISTICS =================

  const completedTasks = tasks.filter(
    (task) => getStatus(task) === "Completed"
  );

  const inProgressTasks = tasks.filter(
    (task) => getStatus(task) === "In Progress"
  );

  const todoTasks = tasks.filter(
    (task) => getStatus(task) === "To Do"
  );

  const overdueTasks = tasks.filter(
    (task) => getStatus(task) === "Overdue"
  );

  const progress =
    tasks.length > 0
      ? Math.round(
          (completedTasks.length / tasks.length) * 100
        )
      : 0;

  // ================= PROJECT MEMBERS =================

  const members = useMemo(() => {
    const uniqueMembers = new Map();

    tasks.forEach((task) => {
      const assigned = task.assignedTo;

      const assignedUsers = Array.isArray(assigned)
        ? assigned
        : assigned
          ? [assigned]
          : [];

      assignedUsers.forEach((user) => {
        if (user && typeof user === "object") {
          const id = user._id || user.id;

          if (id) {
            uniqueMembers.set(id, user);
          }
        }
      });
    });

    return Array.from(uniqueMembers.values());
  }, [tasks]);

  // ================= LOADING =================

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="text-center">
          <LoaderCircle
            className="mx-auto animate-spin text-violet-600"
            size={35}
          />

          <p className="mt-3 text-sm text-gray-500">
            Loading project...
          </p>
        </div>
      </div>
    );
  }

  // ================= ERROR =================

  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-md text-center">
          <AlertCircle
            className="mx-auto text-red-500"
            size={35}
          />

          <p className="mt-3 wrap-break-word text-sm text-gray-600">
            {error}
          </p>

          <div className="mt-5 flex flex-col justify-center gap-3 min-[400px]:flex-row">
            <button
              onClick={handleBack}
              className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
            >
              Go Back
            </button>

            <button
              onClick={fetchProjectData}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm text-white hover:bg-violet-700"
            >
              <RefreshCw size={15} />
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!project) {
    return null;
  }

  const projectName = project.name || "Untitled Project";
  const projectLead = project.projectLead || project.leader;

  // ================= REUSABLE TASK CONTENT =================

  const renderTaskCard = (task) => {
    const assigned = task.assignedTo;

    const member = Array.isArray(assigned)
      ? assigned[0]
      : assigned;

    const status = getStatus(task);
    const priority = task.priority || "Medium";

    return (
      <div
        key={task._id}
        className="rounded-xl border border-gray-100 bg-white p-4 transition hover:border-purple-200 hover:bg-gray-50/50"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="wrap-break-word text-sm font-semibold text-gray-800">
              {task.title || task.name || "Untitled Task"}
            </h3>

            <p className="mt-1 wrap-break-word text-xs text-gray-400">
              {projectName}
            </p>
          </div>

          <MoreHorizontal
            size={19}
            className="shrink-0 text-gray-400"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span
            className={`rounded-md px-2.5 py-1 text-[10px] font-semibold ${
              priorityStyles[priority] || priorityStyles.Medium
            }`}
          >
            {priority}
          </span>

          <span
            className={`rounded-md px-2.5 py-1 text-[10px] font-medium ${
              statusStyles[status] || statusStyles["To Do"]
            }`}
          >
            {status}
          </span>
        </div>

        <div className="mt-4 flex flex-col gap-3 border-t border-gray-100 pt-3 min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between">

          <div className="flex min-w-0 items-center gap-2">
            <Avatar initials={getInitials(member)} />

            <span className="truncate text-xs text-gray-600">
              {getName(member)}
            </span>
          </div>

          <div
            className={`flex items-center gap-1.5 text-[11px] ${
              status === "Overdue"
                ? "text-red-500"
                : "text-gray-400"
            }`}
          >
            <CalendarDays size={13} />
            {formatDate(task.dueDate)}
          </div>

        </div>
      </div>
    );
  };

  // ================= UI =================

  return (
    <div className="min-h-full w-full overflow-x-hidden bg-[#f8f9fc] text-gray-800 px-4 py-4">

      <main className="w-full p-4 sm:p-5 md:p-7">

        {/* BREADCRUMB */}

        <div className="mb-6 flex flex-wrap items-center gap-2 text-xs text-gray-400 sm:mb-7 sm:text-sm">

          <button
            onClick={handleBack}
            className="shrink-0 hover:text-violet-600"
          >
            Workspace
          </button>

          <span>/</span>

          <span className="max-w-30 truncate sm:max-w-none">
            {project.organization?.name || "Organization"}
          </span>

          <span>/</span>

          <span className="max-w-35 truncate font-semibold text-gray-700 sm:max-w-none">
            {projectName}
          </span>

        </div>

        {/* PROJECT HEADER */}

        <div className="mb-6 flex flex-col gap-5 sm:mb-7 xl:flex-row xl:items-center xl:justify-between">

          <div className="flex min-w-0 items-start gap-3 sm:gap-4">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-lg font-bold text-purple-700 sm:h-12 sm:w-12 sm:text-xl">
              {projectName.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">

              <p className="mb-1 text-[10px] font-bold tracking-widest text-purple-600">
                PROJECT
              </p>

              <h1 className="wrap-break-wordword text-xl font-semibold text-gray-900 sm:text-2xl">
                {projectName}
              </h1>

              <p className="mt-1 wrap-break-word text-xs leading-relaxed text-gray-500 sm:text-sm">
                {project.description ||
                  "No project description available."}
              </p>

            </div>
          </div>

          <div className="grid w-full grid-cols-1 gap-2 min-[420px]:grid-cols-2 xl:w-auto">

            <button
              onClick={handleBack}
              className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-xs font-medium transition hover:bg-gray-50 sm:px-5 sm:text-sm"
            >
              Back to Projects
            </button>

            <button
              onClick={handleAddTask}
              className="rounded-lg bg-violet-600 px-4 py-3 text-xs font-medium text-white transition hover:bg-violet-700 sm:px-5 sm:text-sm"
            >
              + Add Task
            </button>

          </div>

        </div>

        {/* PROJECT INFORMATION */}

        <div className="mb-5 grid grid-cols-1 overflow-hidden rounded-xl border border-gray-200 bg-white sm:grid-cols-2 xl:grid-cols-4">

          <InfoItem label="STATUS">
            <span className="flex items-center gap-2 font-semibold">
              <span className="h-2 w-2 shrink-0 rounded-full bg-purple-500" />
              {project.status || "Not started"}
            </span>
          </InfoItem>

          <InfoItem label="PROGRESS">
            <span className="font-semibold">
              {progress}%
            </span>
          </InfoItem>

          <InfoItem label="DEADLINE">
            <span className="font-semibold">
              {formatDate(project.dueDate)}
            </span>
          </InfoItem>

          <InfoItem label="PROJECT LEAD">
            <div className="flex min-w-0 items-center gap-2">
              <Avatar initials={getInitials(projectLead)} />

              <span className="truncate font-semibold">
                {getName(projectLead)}
              </span>
            </div>
          </InfoItem>

        </div>

        {/* TASK SUMMARY */}

        <div className="mb-5 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4 sm:gap-4">

          <StatCard
            variant="compact"
            icon={<ListTodo size={19} />}
            label="Total Tasks"
            count={tasks.length}
            color="bg-purple-100 text-purple-600"
          />

          <StatCard
            variant="compact"
            icon={<CheckCircle2 size={19} />}
            label="Completed"
            count={completedTasks.length}
            color="bg-green-100 text-green-600"
          />

          <StatCard
            variant="compact"
            icon={<Clock3 size={19} />}
            label="In Progress"
            count={inProgressTasks.length}
            color="bg-blue-100 text-blue-600"
          />

          <StatCard
            variant="compact"
            icon={<AlertCircle size={19} />}
            label="Overdue"
            count={overdueTasks.length}
            color="bg-red-100 text-red-600"
          />

        </div>

        {/* MAIN CONTENT */}

        <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_260px]">

          {/* PROJECT TASKS */}

          <div className="min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white">

            <div className="flex flex-col gap-3 border-b border-gray-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-5">

              <h2 className="text-sm font-semibold text-gray-900 sm:text-base">
                Project tasks ({tasks.length})
              </h2>

              <button
                onClick={handleAddTask}
                className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-xs font-medium transition hover:bg-gray-50 sm:w-auto sm:text-sm"
              >
                + Add Task
              </button>

            </div>

            {/* MOBILE AND TABLET TASK CARDS */}

            <div className="space-y-3 p-3 lg:hidden sm:p-4">

              {tasks.map((task) => renderTaskCard(task))}

              {tasks.length === 0 && (
                <div className="py-12 text-center text-sm text-gray-400">
                  No tasks available for this project.
                </div>
              )}

            </div>

            {/* DESKTOP TASK TABLE */}

            <div className="hidden overflow-x-auto lg:block">

              <table className="w-full min-w-187.5 text-left">

                <thead className="bg-gray-50/70">
                  <tr className="text-[11px] text-gray-400">

                    {[
                      "Task Name",
                      "Project",
                      "Assigned Member",
                      "Priority",
                      "Due Date",
                      "Status",
                      "",
                    ].map((heading, index) => (
                      <th
                        key={index}
                        className="whitespace-nowrap px-3 py-4 font-medium"
                      >
                        {heading}
                      </th>
                    ))}

                  </tr>
                </thead>

                <tbody>

                  {tasks.map((task) => {
                    const assigned = task.assignedTo;

                    const member = Array.isArray(assigned)
                      ? assigned[0]
                      : assigned;

                    const status = getStatus(task);
                    const priority = task.priority || "Medium";

                    return (
                      <tr
                        key={task._id}
                        className="border-t border-gray-100 transition hover:bg-gray-50/70"
                      >

                        <td className="max-w-45 wrap-break-word px-3 py-5 text-xs font-semibold">
                          {task.title || task.name}
                        </td>

                        <td className="whitespace-nowrap px-3 py-5 text-xs text-gray-500">
                          {projectName}
                        </td>

                        <td className="px-3 py-5">
                          <div className="flex items-center gap-2">

                            <Avatar initials={getInitials(member)} />

                            <span className="max-w-32.5 truncate text-xs text-gray-600">
                              {getName(member)}
                            </span>

                          </div>
                        </td>

                        <td className="px-3 py-5">
                          <span
                            className={`whitespace-nowrap rounded-md px-2 py-1 text-[10px] font-semibold ${
                              priorityStyles[priority] ||
                              priorityStyles.Medium
                            }`}
                          >
                            {priority}
                          </span>
                        </td>

                        <td
                          className={`whitespace-nowrap px-3 py-5 text-xs ${
                            status === "Overdue"
                              ? "text-red-500"
                              : "text-gray-500"
                          }`}
                        >
                          {formatDate(task.dueDate)}
                        </td>

                        <td className="px-3 py-5">
                          <span
                            className={`whitespace-nowrap rounded-md px-2 py-1 text-[10px] font-medium ${
                              statusStyles[status] ||
                              statusStyles["To Do"]
                            }`}
                          >
                            {status}
                          </span>
                        </td>

                        <td className="px-3 py-5 text-gray-400">
                          <MoreHorizontal size={18} />
                        </td>

                      </tr>
                    );
                  })}

                  {tasks.length === 0 && (
                    <tr>
                      <td
                        colSpan="7"
                        className="py-12 text-center text-sm text-gray-400"
                      >
                        No tasks available for this project.
                      </td>
                    </tr>
                  )}

                </tbody>
              </table>
            </div>

          </div>

          {/* RIGHT SECTION */}

          <div className="grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-1">

            {/* PROJECT PROGRESS */}

            <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">

              <h2 className="mb-6 text-sm font-semibold">
                Project progress
              </h2>

              <div className="mb-5 flex justify-center">

                <div
                  className="flex h-28 w-28 items-center justify-center rounded-full"
                  style={{
                    background: `conic-gradient(#7028e8 0% ${progress}%, #ede9f5 ${progress}% 100%)`,
                  }}
                >

                  <div className="flex h-20 w-20 flex-col items-center justify-center rounded-full bg-white">

                    <span className="text-xl font-bold">
                      {progress}%
                    </span>

                    <span className="text-[9px] text-gray-400">
                      completed
                    </span>

                  </div>
                </div>

              </div>

              <div className="space-y-3 text-xs">

                <ProgressLegend
                  color="bg-violet-600"
                  label="Completed"
                  count={completedTasks.length}
                />

                <ProgressLegend
                  color="bg-blue-400"
                  label="In progress"
                  count={inProgressTasks.length}
                />

                <ProgressLegend
                  color="bg-gray-300"
                  label="To do"
                  count={todoTasks.length}
                />

                <ProgressLegend
                  color="bg-red-400"
                  label="Overdue"
                  count={overdueTasks.length}
                />

              </div>

            </div>

            {/* PROJECT MEMBERS */}

            <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">

              <h2 className="mb-5 text-sm font-semibold">
                Project members
              </h2>

              <div className="flex flex-wrap items-center">

                {members.slice(0, 6).map((member, index) => (
                  <div
                    key={member._id || index}
                    className="-ml-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-purple-100 text-[10px] font-bold text-purple-700 first:ml-0"
                    title={getName(member)}
                  >
                    {getInitials(member)}
                  </div>
                ))}

              </div>

              <p className="mt-3 text-[11px] leading-relaxed text-gray-400">
                {members.length} members assigned to this project.
              </p>

            </div>

          </div>

        </div>

      </main>
    </div>
  );
};

// ================= REUSABLE COMPONENTS =================

function InfoItem({ label, children }) {
  return (
    <div className="min-w-0 border-b border-gray-100 px-4 py-4 last:border-b-0 sm:px-5 sm:py-5 sm:odd:border-r xl:border-b-0 xl:border-r xl:last:border-r-0">

      <p className="mb-3 text-[9px] font-medium text-gray-400">
        {label}
      </p>

      <div className="min-w-0 wrap-break-word text-xs text-gray-800">
        {children}
      </div>

    </div>
  );
}

function Avatar({ initials }) {
  return (
    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-purple-100 text-[10px] font-bold text-purple-700">
      {initials}
    </div>
  );
}

function ProgressLegend({ color, label, count }) {
  return (
    <div className="flex items-center justify-between gap-3">

      <div className="flex items-center gap-2 text-gray-500">
        <span className={`h-2 w-2 shrink-0 rounded-full ${color}`} />
        {label}
      </div>

      <span className="font-semibold text-gray-700">
        {count}
      </span>

    </div>
  );
}

export default ProjectDetails;