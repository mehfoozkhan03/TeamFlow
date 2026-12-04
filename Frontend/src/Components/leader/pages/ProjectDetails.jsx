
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
        projectData?.project ||
        projectData;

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
      <div className="flex min-h-[60vh] items-center justify-center">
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
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="max-w-md text-center">
          <AlertCircle
            className="mx-auto text-red-500"
            size={35}
          />

          <p className="mt-3 text-sm text-gray-600">
            {error}
          </p>

          <div className="mt-5 flex justify-center gap-3">
            <button
              onClick={handleBack}
              className="rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              Go Back
            </button>

            <button
              onClick={fetchProjectData}
              className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm text-white hover:bg-violet-700"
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

  // ================= UI =================

  return (
    <div className="min-h-full bg-[#f8f9fc] text-gray-800">
      <main className="overflow-x-hidden p-5 md:p-7">

        {/* BREADCRUMB */}

        <div className="mb-7 flex flex-wrap items-center gap-2 text-sm text-gray-400">
          <button
            onClick={handleBack}
            className="hover:text-violet-600"
          >
            Workspace
          </button>

          <span>/</span>

          <span>
            {project.organization?.name || "Organization"}
          </span>

          <span>/</span>

          <span className="font-semibold text-gray-700">
            {projectName}
          </span>
        </div>

        {/* PROJECT HEADER */}

        <div className="mb-7 flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100 text-xl font-bold text-purple-700">
              {projectName.charAt(0).toUpperCase()}
            </div>

            <div>
              <p className="mb-1 text-[10px] font-bold tracking-widest text-purple-600">
                PROJECT
              </p>

              <h1 className="text-2xl font-semibold text-gray-900">
                {projectName}
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                {project.description ||
                  "No project description available."}
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleBack}
              className="rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium hover:bg-gray-50"
            >
              Back to Projects
            </button>

            <button
              onClick={handleAddTask}
              className="rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-700"
            >
              + Add Task
            </button>
          </div>
        </div>

        {/* PROJECT INFORMATION */}

        <div className="mb-5 grid grid-cols-1 overflow-hidden rounded-xl border border-gray-200 bg-white sm:grid-cols-2 xl:grid-cols-4">

          <InfoItem label="STATUS">
            <span className="flex items-center gap-2 font-semibold">
              <span className="h-2 w-2 rounded-full bg-purple-500" />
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
            <div className="flex items-center gap-2">
              <Avatar initials={getInitials(projectLead)} />

              <span className="font-semibold">
                {getName(projectLead)}
              </span>
            </div>
          </InfoItem>

        </div>

        {/* TASK SUMMARY */}

        <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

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

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_260px]">

          {/* PROJECT TASKS */}

          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">

            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-5">
              <h2 className="font-semibold text-gray-900">
                Project tasks ({tasks.length})
              </h2>

              <button
                onClick={handleAddTask}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm hover:bg-gray-50"
              >
                + Add Task
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left">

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
                        <td className="whitespace-nowrap px-3 py-5 text-xs font-semibold">
                          {task.title || task.name}
                        </td>

                        <td className="whitespace-nowrap px-3 py-5 text-xs text-gray-500">
                          {projectName}
                        </td>

                        <td className="px-3 py-5">
                          <div className="flex items-center gap-2">
                            <Avatar
                              initials={getInitials(member)}
                            />

                            <span className="text-xs text-gray-600">
                              {getName(member)}
                            </span>
                          </div>
                        </td>

                        <td className="px-3 py-5">
                          <span
                            className={`rounded-md px-2 py-1 text-[10px] font-semibold ${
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

          <div className="flex flex-col gap-5">

            {/* PROJECT PROGRESS */}

            <div className="rounded-xl border border-gray-200 bg-white p-5">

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

            <div className="rounded-xl border border-gray-200 bg-white p-5">

              <h2 className="mb-5 text-sm font-semibold">
                Project members
              </h2>

              <div className="flex items-center">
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

              <p className="mt-3 text-[11px] text-gray-400">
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
    <div className="border-b border-gray-100 px-5 py-5 sm:border-r">
      <p className="mb-3 text-[9px] font-medium text-gray-400">
        {label}
      </p>

      <div className="text-xs text-gray-800">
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
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-gray-500">
        <span className={`h-2 w-2 rounded-full ${color}`} />
        {label}
      </div>

      <span className="font-semibold text-gray-700">
        {count}
      </span>
    </div>
  );
}

export default ProjectDetails;
