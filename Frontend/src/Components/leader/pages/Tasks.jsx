import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { useOutletContext } from "react-router-dom";

import {
  getLeaderTasks,
  getLeaderProjects,
  getLeaderMembers,
  updateLeaderTask,
  deleteLeaderTask,
} from "../../../Services/LeaderServices";

import CreateTaskModal from "../../Modals/CreateTaskModal";
import { TasksSkeleton } from "../../../ResuableComponents/DashboardSkeleton/DashboardSkeleton";

const LOADING_DURATION = 1000;

// ================= CONSTANTS =================

const columns = [
  { value: "todo", label: "To Do", color: "bg-gray-400" },
  { value: "in_progress", label: "In Progress", color: "bg-violet-500" },
  { value: "in_review", label: "In Review", color: "bg-blue-500" },
  { value: "blocked", label: "Blocked", color: "bg-red-500" },
  { value: "done", label: "Completed", color: "bg-green-500" },
];

const priorityStyles = {
  urgent: "text-red-700 bg-red-50",
  high: "text-red-500 bg-red-50",
  medium: "text-amber-600 bg-amber-50",
  low: "text-blue-500 bg-blue-50",
};

const normalizeStatus = (status = "") => {
  const value = status.toLowerCase().trim();

  const statusMap = {
    "to do": "todo",
    todo: "todo",
    "in progress": "in_progress",
    in_progress: "in_progress",
    "in review": "in_review",
    in_review: "in_review",
    blocked: "blocked",
    completed: "done",
    complete: "done",
    done: "done",
  };

  return statusMap[value] || value;
};

const normalizePriority = (priority = "") => {
  return priority.toLowerCase().trim();
};

// ================= HELPERS =================

const getArrayFromResponse = (response, key) => {
  const result = response?.data ?? response;

  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.[key])) return result[key];
  if (Array.isArray(result?.data?.[key])) return result.data[key];

  return [];
};

const getId = (value) => {
  if (!value) return "";
  if (typeof value === "string") return value;

  return value._id || value.id || "";
};

const getInitials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const formatStatus = (status) => {
  const normalized = normalizeStatus(status);

  return (
    columns.find((column) => column.value === normalized)?.label ||
    status ||
    "Unknown"
  );
};

const formatDate = (date) => {
  if (!date) return "Not set";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Invalid date";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const isOverdue = (date, status) => {
  if (!date || normalizeStatus(status) === "done") {
    return false;
  }

  const dueDate = new Date(date);

  if (Number.isNaN(dueDate.getTime())) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  dueDate.setHours(0, 0, 0, 0);

  return dueDate < today;
};

const getProjectId = (task) => {
  return getId(task.project || task.projectId);
};

const getAssignees = (task) => {
  const assigned = task.assignees || task.assignedTo || [];

  if (!Array.isArray(assigned)) {
    return assigned ? [assigned] : [];
  }

  return assigned.map((item) => {
    const user = item.user || item;

    return {
      ...user,
      _id: getId(user),
      name:
        user.name ||
        user.fullName ||
        user.username ||
        user.email ||
        "Unknown Member",
    };
  });
};

// ================= TASKS PAGE =================

const Tasks = () => {
  const { orgId } = useOutletContext();

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [members, setMembers] = useState([]);

  const [view, setView] = useState("Kanban");

  const [loading, setLoading] = useState(true);
  const [projectsLoading, setProjectsLoading] = useState(true);

  const [updatingTask, setUpdatingTask] = useState(null);

  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);

  const [filters, setFilters] = useState({
    project: "All",
    member: "All",
    priority: "All",
    status: "All",
  });

  const loadingTimeoutRef = useRef(null);

  // ================= FETCH TASKS =================

  const fetchTasks = useCallback(async () => {
    if (loadingTimeoutRef.current) {
      clearTimeout(loadingTimeoutRef.current);
      loadingTimeoutRef.current = null;
    }

    if (!orgId) {
      setTasks([]);
      setError("Organization ID is missing.");
      setLoading(false);
      return;
    }

    const startTime = Date.now();

    try {
      setLoading(true);
      setError("");

      const response = await getLeaderTasks(orgId);
      const taskList = getArrayFromResponse(response, "tasks");

      setTasks(taskList);
    } catch (err) {
      console.error("Fetch Tasks Error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load tasks."
      );
    } finally {
      const elapsedTime = Date.now() - startTime;
      const remainingTime = Math.max(0, LOADING_DURATION - elapsedTime);

      loadingTimeoutRef.current = setTimeout(() => {
        setLoading(false);
        loadingTimeoutRef.current = null;
      }, remainingTime);
    }
  }, [orgId]);

  useEffect(() => {
    fetchTasks();

    return () => {
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
        loadingTimeoutRef.current = null;
      }
    };
  }, [fetchTasks]);

  // ================= FETCH PROJECTS =================

  const fetchProjects = useCallback(async () => {
    if (!orgId) {
      setProjects([]);
      setProjectsLoading(false);
      return;
    }

    try {
      setProjectsLoading(true);

      const response = await getLeaderProjects(orgId);
      const projectList = getArrayFromResponse(response, "projects");

      setProjects(projectList);
    } catch (err) {
      console.error("Fetch Projects Error:", err);
      setProjects([]);
      setError(
        err.response?.data?.message ||
          "Failed to load projects."
      );
    } finally {
      setProjectsLoading(false);
    }
  }, [orgId]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  // ================= FETCH MEMBERS =================

  const fetchMembers = useCallback(async () => {
    if (!orgId) {
      setMembers([]);
      return;
    }

    try {
      const response = await getLeaderMembers(orgId);
      const memberList = getArrayFromResponse(response, "members");

      const normalizedMembers = memberList.map((item) => {
        const user = item.user || item;

        return {
          ...user,
          _id: getId(user),
          name:
            user.name ||
            user.fullName ||
            user.username ||
            user.email ||
            "Unknown Member",
        };
      });

      setMembers(
        normalizedMembers.filter((member) => member._id)
      );
    } catch (err) {
      console.error("Fetch Members Error:", err);
      setMembers([]);
    }
  }, [orgId]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  // ================= FILTER TASKS =================

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const projectId = getProjectId(task);
      const assignedMembers = getAssignees(task);

      const matchesProject =
        filters.project === "All" ||
        projectId === filters.project;

      const matchesMember =
        filters.member === "All" ||
        assignedMembers.some(
          (member) => member._id === filters.member
        );

      const matchesPriority =
        filters.priority === "All" ||
        normalizePriority(task.priority) === filters.priority;

      const matchesStatus =
        filters.status === "All" ||
        normalizeStatus(task.status) === filters.status;

      return (
        matchesProject &&
        matchesMember &&
        matchesPriority &&
        matchesStatus
      );
    });
  }, [tasks, filters]);

  // ================= CREATE TASK MODAL =================

  const openCreateModal = () => {
    setError("");

    if (projectsLoading) return;

    if (projects.length === 0) {
      setError(
        "No projects are available. Create a project before creating a task."
      );
      return;
    }

    setShowModal(true);
  };

  const handleTaskCreated = async () => {
    await fetchTasks();
  };

  // ================= UPDATE TASK STATUS =================

  const handleStatusChange = async (task) => {
    const currentStatus = normalizeStatus(task.status);

    const currentIndex = columns.findIndex(
      (column) => column.value === currentStatus
    );

    if (currentIndex === -1) {
      setError("This task has an unsupported status.");
      return;
    }

    const nextStatus =
      columns[(currentIndex + 1) % columns.length].value;

    try {
      setUpdatingTask(task._id);
      setError("");

      await updateLeaderTask(orgId, task._id, {
        status: nextStatus,
      });

      await fetchTasks();
    } catch (err) {
      console.error("Update Task Error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to update task status."
      );
    } finally {
      setUpdatingTask(null);
    }
  };

  // ================= DELETE TASK =================

  const handleDeleteTask = async (taskId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    try {
      setUpdatingTask(taskId);
      setError("");

      await deleteLeaderTask(orgId, taskId);

      setTasks((previous) =>
        previous.filter((task) => task._id !== taskId)
      );
    } catch (err) {
      console.error("Delete Task Error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to delete task."
      );
    } finally {
      setUpdatingTask(null);
    }
  };

  // ================= RESET FILTERS =================

  const resetFilters = () => {
    setFilters({
      project: "All",
      member: "All",
      priority: "All",
      status: "All",
    });
  };

  // ================= TASK CARD =================

  const TaskCard = ({ task }) => {
    const overdue = isOverdue(task.dueDate, task.status);
    const assignees = getAssignees(task);
    const priority = normalizePriority(task.priority);

    return (
      <div className="rounded-xl border border-gray-200 bg-white px-4 py-4 transition hover:shadow-md dark:bg-slate-900">
        <div className="mb-3 flex items-center justify-between">
          <span
            className={`rounded-md px-2 py-1 text-[10px] font-semibold uppercase ${
              priorityStyles[priority] ||
              "bg-gray-50 text-gray-500"
            }`}
          >
            {priority || "No priority"}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleStatusChange(task)}
              disabled={updatingTask === task._id}
              title="Move to next status"
              className="text-gray-400 hover:text-violet-600 disabled:opacity-50"
            >
              ⋯
            </button>

            <button
              type="button"
              onClick={() => handleDeleteTask(task._id)}
              disabled={updatingTask === task._id}
              title="Delete task"
              className="text-gray-400 hover:text-red-500 disabled:opacity-50"
            >
              ×
            </button>
          </div>
        </div>

        <h3 className="mb-2 text-xs font-semibold text-gray-800">
          {task.title}
        </h3>

        <p className="text-[10px] text-gray-400">
          {task.project?.name || "No project"}
        </p>

        <div className="mt-5 flex items-center justify-between">
          <span
            className={`text-[10px] ${
              overdue ? "text-red-500" : "text-gray-500"
            }`}
          >
            {formatDate(task.dueDate)}
            {overdue && " · Overdue"}
          </span>

          <div className="flex -space-x-2">
            {assignees.map((member, index) => (
              <div
                key={member._id || index}
                title={member.name}
                className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-purple-100 text-[9px] font-bold text-purple-700"
              >
                {getInitials(member.name)}
              </div>
            ))}

            {assignees.length === 0 && (
              <span className="text-[10px] text-gray-400">
                Unassigned
              </span>
            )}
          </div>
        </div>
      </div>
    );
  };

  // ================= LOADING STATE =================

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <TasksSkeleton />
      </div>
    );
  }

  // ================= MAIN UI =================

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="flex-1 p-5 md:p-7">
          {/* HEADER */}
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">
                Task Management
              </h1>

              <p className="mt-2 text-xs text-gray-500">
                Create, assign and monitor work across your team.
              </p>
            </div>

            <button
              type="button"
              onClick={openCreateModal}
              disabled={projectsLoading}
              className="rounded-lg bg-violet-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {projectsLoading
                ? "Loading projects..."
                : "+ Create Task"}
            </button>
          </div>

          {/* ERROR */}
          {error && (
            <div className="mb-5 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-600">
              <span>{error}</span>

              <button
                type="button"
                onClick={() => setError("")}
                className="ml-3 font-semibold"
              >
                ×
              </button>
            </div>
          )}

          {/* TOOLBAR */}
          <div className="mb-5 rounded-xl border border-gray-200 bg-white p-3 dark:bg-slate-900">
            <div className="flex flex-col justify-between gap-3 xl:flex-row xl:items-center">
              {/* VIEW SWITCH */}
              <div className="flex gap-2">
                {["Kanban", "List"].map((item) => (
                  <button
                    type="button"
                    key={item}
                    onClick={() => setView(item)}
                    className={`rounded-lg px-4 py-2 text-xs font-medium ${
                      view === item
                        ? "bg-purple-50 text-violet-700"
                        : "text-gray-500 hover:bg-gray-50"
                    }`}
                  >
                    {item === "Kanban" ? "▦" : "☰"} {item}
                  </button>
                ))}
              </div>

              {/* FILTERS */}
              <div className="flex flex-wrap gap-2">
                <FilterSelect
                  value={filters.project}
                  onChange={(value) =>
                    setFilters((previous) => ({
                      ...previous,
                      project: value,
                    }))
                  }
                  options={[
                    { value: "All", label: "All Projects" },
                    ...projects.map((project) => ({
                      value: project._id,
                      label: project.name || "Untitled Project",
                    })),
                  ]}
                />

                <FilterSelect
                  value={filters.member}
                  onChange={(value) =>
                    setFilters((previous) => ({
                      ...previous,
                      member: value,
                    }))
                  }
                  options={[
                    { value: "All", label: "All Members" },
                    ...members.map((member) => ({
                      value: member._id,
                      label: member.name,
                    })),
                  ]}
                />

                <FilterSelect
                  value={filters.priority}
                  onChange={(value) =>
                    setFilters((previous) => ({
                      ...previous,
                      priority: value,
                    }))
                  }
                  options={[
                    { value: "All", label: "All Priorities" },
                    { value: "urgent", label: "Urgent" },
                    { value: "high", label: "High" },
                    { value: "medium", label: "Medium" },
                    { value: "low", label: "Low" },
                  ]}
                />

                <FilterSelect
                  value={filters.status}
                  onChange={(value) =>
                    setFilters((previous) => ({
                      ...previous,
                      status: value,
                    }))
                  }
                  options={[
                    { value: "All", label: "All Statuses" },
                    ...columns.map((column) => ({
                      value: column.value,
                      label: column.label,
                    })),
                  ]}
                />

                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-500 hover:bg-gray-50"
                >
                  Reset
                </button>
              </div>
            </div>
          </div>

          {/* EMPTY STATE */}
          {filteredTasks.length === 0 && (
            <div className="rounded-xl border border-gray-200 bg-white p-10 text-center dark:bg-slate-900">
              <h3 className="text-sm font-semibold text-gray-700">
                No tasks found
              </h3>

              <p className="mt-2 text-xs text-gray-400">
                Create a task or change your filters.
              </p>

              <button
                type="button"
                onClick={openCreateModal}
                disabled={projectsLoading || projects.length === 0}
                className="mt-4 rounded-lg bg-violet-600 px-4 py-2 text-xs text-white disabled:opacity-50"
              >
                Create Task
              </button>
            </div>
          )}

          {/* KANBAN VIEW */}
          {view === "Kanban" && filteredTasks.length > 0 && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
              {columns.map((column) => {
                const columnTasks = filteredTasks.filter(
                  (task) =>
                    normalizeStatus(task.status) === column.value
                );

                return (
                  <div
                    key={column.value}
                    className="min-h-100 rounded-xl bg-[#f1f2f7] p-3"
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2 w-2 rounded-full ${column.color}`}
                        />

                        <h2 className="text-xs font-semibold text-gray-800">
                          {column.label}
                        </h2>

                        <span className="text-[10px] text-gray-400">
                          {columnTasks.length}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={openCreateModal}
                        disabled={projectsLoading || projects.length === 0}
                        className="text-lg text-gray-400 hover:text-violet-600 disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>

                    <div className="space-y-3">
                      {columnTasks.map((task) => (
                        <TaskCard key={task._id} task={task} />
                      ))}

                      <button
                        type="button"
                        onClick={openCreateModal}
                        disabled={projectsLoading || projects.length === 0}
                        className="w-full py-2 text-left text-[10px] text-gray-400 hover:text-violet-600 disabled:opacity-40"
                      >
                        + Add task
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* LIST VIEW */}
          {view === "List" && filteredTasks.length > 0 && (
            <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white dark:bg-slate-900">
              <table className="w-full min-w-212.5 text-left">
                <thead className="bg-gray-50">
                  <tr className="text-[11px] text-gray-400">
                    {[
                      "Task Name",
                      "Project",
                      "Assigned Members",
                      "Priority",
                      "Deadline",
                      "Status",
                      "Actions",
                    ].map((heading) => (
                      <th
                        key={heading}
                        className="px-4 py-4 font-medium"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {filteredTasks.map((task) => {
                    const assignees = getAssignees(task);
                    const priority = normalizePriority(task.priority);

                    return (
                      <tr
                        key={task._id}
                        className="border-t border-gray-100"
                      >
                        <td className="px-4 py-4 text-xs font-semibold">
                          {task.title}
                        </td>

                        <td className="px-4 py-4 text-xs text-gray-500">
                          {task.project?.name || "—"}
                        </td>

                        <td className="px-4 py-4 text-xs text-gray-600">
                          {assignees.length
                            ? assignees
                                .map((member) => member.name)
                                .join(", ")
                            : "Unassigned"}
                        </td>

                        <td className="px-4 py-4">
                          <span
                            className={`rounded px-2 py-1 text-[10px] font-semibold ${
                              priorityStyles[priority] || ""
                            }`}
                          >
                            {priority || "—"}
                          </span>
                        </td>

                        <td
                          className={`px-4 py-4 text-xs ${
                            isOverdue(task.dueDate, task.status)
                              ? "text-red-500"
                              : "text-gray-500"
                          }`}
                        >
                          {formatDate(task.dueDate)}
                        </td>

                        <td className="px-4 py-4 text-xs text-gray-600">
                          {formatStatus(task.status)}
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex gap-3">
                            <button
                              type="button"
                              onClick={() => handleStatusChange(task)}
                              disabled={updatingTask === task._id}
                              className="text-xs text-violet-600 disabled:opacity-50"
                            >
                              Next status
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteTask(task._id)}
                              disabled={updatingTask === task._id}
                              className="text-xs text-red-500 disabled:opacity-50"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>

      {/* CREATE TASK MODAL */}
      {showModal && (
        <CreateTaskModal
          onClose={() => setShowModal(false)}
          onTaskCreated={handleTaskCreated}
        />
      )}
    </div>
  );
};

// ================= REUSABLE FILTER =================

const FilterSelect = ({ value, onChange, options }) => (
  <select
    value={value}
    onChange={(e) => onChange(e.target.value)}
    className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-[10px] text-gray-600 outline-none focus:border-violet-500 dark:bg-slate-900"
  >
    {options.map((option) => (
      <option key={option.value} value={option.value}>
        {option.label}
      </option>
    ))}
  </select>
);

export default Tasks;