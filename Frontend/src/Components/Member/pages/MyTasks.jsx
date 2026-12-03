
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useOutletContext } from "react-router-dom";

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  pointerWithin,
  rectIntersection,
  useDraggable,
  useDroppable,
} from "@dnd-kit/core";

import {
  CalendarDays,
  ClipboardList,
  Columns2,
  Folder,
  List,
  MoreHorizontal,
  Search,
  GripVertical,
  RefreshCw,
} from "lucide-react";

import {
  getMyOrganizationTasks,
  updateMemberTask,
} from "../../../Services/MemberServices";

// ======================================
// HELPERS
// ======================================

const getTaskId = (task) => task?._id || task?.id;

const STATUS_MAP = {
  todo: "To Do",
  in_progress: "In Progress",
  in_review: "In Review",
  blocked: "Blocked",
  done: "Completed",
};

const REVERSE_STATUS_MAP = {
  "To Do": "todo",
  "In Progress": "in_progress",
  "In Review": "in_review",
  Blocked: "blocked",
  Completed: "done",
};

const normalizeStatus = (status) => {
  if (!status) return "todo";

  const value = String(status).toLowerCase();

  return STATUS_MAP[value]
    ? value
    : REVERSE_STATUS_MAP[status] || "todo";
};

const getStatusLabel = (status) =>
  STATUS_MAP[normalizeStatus(status)];

const getPriorityLabel = (priority) => {
  if (!priority) return "Medium";

  return (
    priority.charAt(0).toUpperCase() +
    priority.slice(1).toLowerCase()
  );
};

const getProjectName = (project) => {
  if (!project) return "No project";
  if (typeof project === "string") return project;

  return project.name || project.title || "No project";
};

const getAssigneeName = (task) => {
  const assignees = task.assignees || [];

  if (!assignees.length) return "Unassigned";

  const first = assignees[0];

  if (typeof first === "string") return "Team Member";

  return (
    first.name ||
    first.fullName ||
    first.username ||
    first.email ||
    "Team Member"
  );
};

const getInitials = (name) => {
  if (!name || name === "Unassigned") return "?";

  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
};

const isOverdue = (task) => {
  if (!task.dueDate || normalizeStatus(task.status) === "done") {
    return false;
  }

  const dueDate = new Date(task.dueDate);
  const today = new Date();

  if (Number.isNaN(dueDate.getTime())) return false;

  dueDate.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  return dueDate < today;
};

const formatDueDate = (date) => {
  if (!date) return "No deadline";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "No deadline";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
};

const extractTasks = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.tasks)) return response.tasks;
  if (Array.isArray(response?.data?.tasks)) return response.data.tasks;
  if (Array.isArray(response?.data)) return response.data;

  return [];
};

// ======================================
// CONSTANTS
// ======================================

const columns = [
  { id: "todo", title: "To Do", color: "bg-slate-400" },
  {
    id: "in_progress",
    title: "In Progress",
    color: "bg-violet-600",
  },
  {
    id: "in_review",
    title: "In Review",
    color: "bg-sky-500",
  },
  {
    id: "done",
    title: "Completed",
    color: "bg-emerald-500",
  },
];

const priorityColors = {
  urgent: "bg-rose-50 text-rose-600",
  high: "bg-rose-50 text-rose-600",
  medium: "bg-orange-50 text-orange-600",
  low: "bg-emerald-50 text-emerald-600",
};

// ======================================
// COLLISION DETECTION
// ======================================

const collisionDetectionStrategy = (args) => {
  const columnContainers = args.droppableContainers.filter(
    (container) =>
      columns.some(
        (column) => column.id === String(container.id)
      )
  );

  const columnArgs = {
    ...args,
    droppableContainers: columnContainers,
  };

  const pointerCollisions = pointerWithin(columnArgs);

  if (pointerCollisions.length) return pointerCollisions;

  return rectIntersection(columnArgs);
};

// ======================================
// TASK CARD
// ======================================

const TaskCard = ({
  task,
  openTask,
  setOpenTask,
  updateStatus,
  updatingTaskId,
}) => {
  const taskId = getTaskId(task);

  const priority = getPriorityLabel(task.priority);
  const priorityColor =
    priorityColors[String(task.priority || "medium").toLowerCase()];

  const assignee = getAssigneeName(task);

  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    isDragging,
  } = useDraggable({
    id: String(taskId),
    data: { taskId, task },
    disabled: updatingTaskId === taskId,
  });

  return (
    <article
      ref={setNodeRef}
      className={`relative rounded-xl border border-slate-200 bg-white p-4 shadow-[0_2px_8px_rgba(15,23,42,0.03)] transition-shadow hover:shadow-md ${
        isDragging ? "opacity-30" : ""
      }`}
    >
      <div className="flex items-center justify-between">
        <span
          className={`rounded-md px-2 py-1 text-[10px] font-semibold ${priorityColor}`}
        >
          <span className="mr-1">●</span>
          {priority}
        </span>

        <div className="flex items-center gap-2">
          <button
            ref={setActivatorNodeRef}
            {...attributes}
            {...listeners}
            type="button"
            aria-label="Drag task"
            className="cursor-grab touch-none text-slate-400 hover:text-violet-600 active:cursor-grabbing"
          >
            <GripVertical size={18} />
          </button>

          <button
            type="button"
            onClick={() =>
              setOpenTask(openTask === taskId ? null : taskId)
            }
            aria-label="Task options"
            className="text-slate-400 hover:text-slate-700"
          >
            <MoreHorizontal size={19} />
          </button>
        </div>
      </div>

      <h3 className="mt-3 text-sm font-medium text-slate-900">
        {task.title}
      </h3>

      <p className="mt-2 flex items-center gap-2 text-[10px] text-slate-400">
        <Folder size={14} />
        {getProjectName(task.project)}
      </p>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
        <div>
          <span className="flex items-center gap-2 text-[10px] text-slate-400">
            <CalendarDays size={15} />
            {formatDueDate(task.dueDate)}
          </span>

          {isOverdue(task) && (
            <span className="mt-1 block text-[10px] font-semibold text-rose-500">
              Overdue
            </span>
          )}
        </div>

        <span className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-indigo-500 text-[9px] font-bold text-white">
            {getInitials(assignee)}
          </span>

          <span className="max-w-[90px] truncate text-[9px] text-slate-400">
            {assignee}
          </span>
        </span>
      </div>

      {openTask === taskId && (
        <div className="absolute right-3 top-11 z-30 w-36 rounded-lg border border-slate-200 bg-white p-2 shadow-lg">
          <p className="px-2 py-1 text-[10px] font-semibold text-slate-400">
            Move to
          </p>

          {columns.map((column) => (
            <button
              key={column.id}
              type="button"
              disabled={updatingTaskId === taskId}
              onClick={() => updateStatus(taskId, column.id)}
              className="block w-full rounded-md px-2 py-2 text-left text-[11px] text-slate-600 hover:bg-violet-50 hover:text-violet-700 disabled:opacity-50"
            >
              {column.title}
            </button>
          ))}
        </div>
      )}
    </article>
  );
};

// ======================================
// DRAG PREVIEW
// ======================================

const TaskDragPreview = ({ task }) => {
  if (!task) return null;

  const priority = getPriorityLabel(task.priority);
  const priorityColor =
    priorityColors[String(task.priority || "medium").toLowerCase()];

  const assignee = getAssigneeName(task);

  return (
    <article className="w-[260px] rotate-1 cursor-grabbing rounded-xl border border-violet-300 bg-white p-4 shadow-2xl">
      <span
        className={`rounded-md px-2 py-1 text-[10px] font-semibold ${priorityColor}`}
      >
        {priority}
      </span>

      <h3 className="mt-3 break-words text-sm font-semibold text-slate-900">
        {task.title}
      </h3>

      <p className="mt-2 flex items-center gap-2 text-[10px] text-slate-400">
        <Folder size={14} />
        {getProjectName(task.project)}
      </p>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
        <span className="flex items-center gap-2 text-[10px] text-slate-400">
          <CalendarDays size={14} />
          {formatDueDate(task.dueDate)}
        </span>

        <span className="grid h-7 w-7 place-items-center rounded-full bg-indigo-500 text-[9px] font-bold text-white">
          {getInitials(assignee)}
        </span>
      </div>
    </article>
  );
};

// ======================================
// KANBAN COLUMN
// ======================================

const TaskColumn = ({
  column,
  columnTasks,
  openTask,
  setOpenTask,
  updateStatus,
  updatingTaskId,
}) => {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: { status: column.id },
  });

  return (
    <section
      ref={setNodeRef}
      className={`min-h-[440px] rounded-xl border p-3 transition-all duration-200 ${
        isOver
          ? "border-violet-400 bg-violet-50 ring-2 ring-violet-100"
          : "border-slate-100 bg-[#f8f9fb]"
      }`}
    >
      <div className="mb-3 flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
<<<<<<< HEAD

          <span className="relative flex h-2 w-2">
            <span
              className={`absolute inline-flex h-full w-full animate-ping rounded-full ${column.color} opacity-75`}
            />
            <span
              className={`relative inline-flex h-2 w-2 rounded-full ${column.color}`}
            />
          </span>
=======
          <span className={`h-2 w-2 rounded-full ${column.color}`} />
>>>>>>> b30e18125d752e876561e27ff1465c23b2d1f062

          <h2 className="text-xs font-semibold text-slate-800">
            {column.title}
          </h2>

          <span className="rounded-full bg-slate-200/70 px-2 py-1 text-[10px] text-slate-600">
            {columnTasks.length}
          </span>
        </div>

        <MoreHorizontal size={18} className="text-slate-400" />
      </div>

      <div className="min-h-[350px] space-y-2.5">
        {columnTasks.map((task) => (
          <TaskCard
            key={String(getTaskId(task))}
            task={task}
            openTask={openTask}
            setOpenTask={setOpenTask}
            updateStatus={updateStatus}
            updatingTaskId={updatingTaskId}
          />
        ))}

        {columnTasks.length === 0 && (
          <div
            className={`flex min-h-[120px] flex-col items-center justify-center rounded-xl border border-dashed text-center ${
              isOver
                ? "border-violet-400 bg-violet-100"
                : "border-slate-300"
            }`}
          >
            <ClipboardList size={19} className="text-slate-400" />

            <p className="mt-2 text-[10px] text-slate-400">
              Drop tasks here
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

// ======================================
// MAIN COMPONENT
// ======================================

export const MyTasks = () => {
  const { organizationId } = useOutletContext() || {};

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingTaskId, setUpdatingTaskId] = useState(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [priorityFilter, setPriorityFilter] = useState("All priorities");
  const [projectFilter, setProjectFilter] = useState("All projects");

  const [view, setView] = useState("Board");
  const [deadlineOrder, setDeadlineOrder] = useState("default");
  const [openTask, setOpenTask] = useState(null);
  const [activeTask, setActiveTask] = useState(null);

  // ======================================
  // DND SENSORS
  // ======================================

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor)
  );

  // ======================================
  // FETCH TASKS
  // ======================================

  const fetchTasks = useCallback(async () => {
    if (!organizationId) {
      setTasks([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await getMyOrganizationTasks(organizationId);

      setTasks(extractTasks(response));
    } catch (err) {
      console.error("Fetch member tasks error:", err);

      setError(
        err.response?.data?.message || "Failed to load your tasks."
      );
    } finally {
      setLoading(false);
    }
  }, [organizationId]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // ======================================
  // PROJECT FILTER OPTIONS
  // ======================================

  const projectOptions = useMemo(() => {
    const names = tasks
      .map((task) => getProjectName(task.project))
      .filter((name) => name !== "No project");

    return [...new Set(names)];
  }, [tasks]);

  // ======================================
  // FILTER TASKS
  // ======================================

  const filteredTasks = useMemo(() => {
    return tasks
      .filter((task) =>
        (task.title || "")
          .toLowerCase()
          .includes(search.toLowerCase())
      )
      .filter(
        (task) =>
          statusFilter === "All statuses" ||
          getStatusLabel(task.status) === statusFilter
      )
      .filter(
        (task) =>
          priorityFilter === "All priorities" ||
          getPriorityLabel(task.priority) === priorityFilter
      )
      .filter(
        (task) =>
          projectFilter === "All projects" ||
          getProjectName(task.project) === projectFilter
      )
      .sort((a, b) => {
        if (deadlineOrder === "early") {
          return (
            new Date(a.dueDate || "9999-12-31") -
            new Date(b.dueDate || "9999-12-31")
          );
        }

        if (deadlineOrder === "late") {
          return (
            new Date(b.dueDate || "1900-01-01") -
            new Date(a.dueDate || "1900-01-01")
          );
        }

        return String(getTaskId(a)).localeCompare(
          String(getTaskId(b)),
          undefined,
          { numeric: true }
        );
      });
  }, [
    tasks,
    search,
    statusFilter,
    priorityFilter,
    projectFilter,
    deadlineOrder,
  ]);

  // ======================================
  // UPDATE TASK STATUS
  // ======================================

  const updateStatus = async (taskId, newStatus) => {
    if (!taskId || !newStatus || !organizationId) return;

    const task = tasks.find(
      (item) => String(getTaskId(item)) === String(taskId)
    );

    if (!task) return;

    const oldStatus = normalizeStatus(task.status);

    if (oldStatus === newStatus) {
      setOpenTask(null);
      return;
    }

    // Optimistic update
    setTasks((current) =>
      current.map((item) =>
        String(getTaskId(item)) === String(taskId)
          ? { ...item, status: newStatus }
          : item
      )
    );

    setUpdatingTaskId(taskId);
    setOpenTask(null);
    setError("");

    try {
      await updateMemberTask(organizationId, taskId, {
        status: newStatus,
      });
    } catch (err) {
      console.error("Update task status error:", err);

      // Rollback if API fails
      setTasks((current) =>
        current.map((item) =>
          String(getTaskId(item)) === String(taskId)
            ? { ...item, status: oldStatus }
            : item
        )
      );

      setError(
        err.response?.data?.message ||
          "Could not update task status. Please try again."
      );
    } finally {
      setUpdatingTaskId(null);
    }
  };

  // ======================================
  // DRAG HANDLERS
  // ======================================

  const handleDragStart = ({ active }) => {
    const selectedTask = tasks.find(
      (task) => String(getTaskId(task)) === String(active.id)
    );

    setActiveTask(selectedTask || null);
    setOpenTask(null);
  };

  const handleDragEnd = ({ active, over }) => {
    setActiveTask(null);

    if (!over) return;

    const task = tasks.find(
      (item) => String(getTaskId(item)) === String(active.id)
    );

    if (!task) return;

    const newStatus = String(over.id);

    if (!columns.some((column) => column.id === newStatus)) return;

    if (normalizeStatus(task.status) === newStatus) return;

    updateStatus(getTaskId(task), newStatus);
  };

  const handleDragCancel = () => {
    setActiveTask(null);
  };

  // ======================================
  // DEADLINE SORT
  // ======================================

  const changeDeadlineOrder = () => {
    setDeadlineOrder((current) =>
      current === "default" || current === "late"
        ? "early"
        : "late"
    );
  };

  // ======================================
  // UI
  // ======================================

  return (
    <main className="min-h-full w-full min-w-0 bg-[#f7f8fc] p-4 sm:p-6 lg:p-8">
      {/* PAGE HEADER */}

      <div className="mb-7 flex items-center justify-between gap-5 max-md:flex-col max-md:items-start">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            My Tasks
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            View and manage the work assigned to you.
          </p>
        </div>

        <div className="flex shrink-0 gap-3">
          <button
            type="button"
            onClick={fetchTasks}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <div className="flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setView("Board")}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold ${
                view === "Board"
                  ? "bg-violet-50 text-violet-700"
                  : "text-slate-500 hover:bg-slate-50"
              }`}
            >
              <Columns2 size={17} />
              Board
            </button>

            <button
              type="button"
              onClick={() => setView("List")}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold ${
                view === "List"
                  ? "bg-violet-50 text-violet-700"
                  : "text-slate-500 hover:bg-slate-50"
              }`}
            >
              <List size={17} />
              List
            </button>
          </div>
        </div>
      </div>

      {/* TASK CONTAINER */}

      <section className="w-full min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {/* SEARCH AND FILTERS */}

        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 p-4 lg:p-5">
          <div className="flex h-10 min-w-[220px] flex-1 items-center gap-3 rounded-lg border border-slate-200 px-3 text-slate-400">
            <Search size={18} />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search your tasks..."
              className="w-full min-w-0 bg-transparent text-xs outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-600 outline-none"
          >
            <option>All statuses</option>
            <option>To Do</option>
            <option>In Progress</option>
            <option>In Review</option>
            <option>Blocked</option>
            <option>Completed</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(event) => setPriorityFilter(event.target.value)}
            className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-600 outline-none"
          >
            <option>All priorities</option>
            <option>Urgent</option>
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>

          <select
            value={projectFilter}
            onChange={(event) => setProjectFilter(event.target.value)}
            className="h-10 max-w-[180px] rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-600 outline-none"
          >
            <option>All projects</option>

            {projectOptions.map((project) => (
              <option key={project} value={project}>
                {project}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={changeDeadlineOrder}
            className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs text-slate-600 hover:bg-slate-50"
          >
            <CalendarDays size={17} />
            Deadline
            {deadlineOrder === "early"
              ? " ↑"
              : deadlineOrder === "late"
                ? " ↓"
                : ""}
          </button>
        </div>

        {/* TASK COUNT */}

        <div className="flex items-center justify-between px-5 py-4 text-[11px]">
          <p className="text-slate-400">
            <span className="font-bold text-slate-900">
              {filteredTasks.length}
            </span>{" "}
            tasks assigned to you
          </p>

          <p className="text-slate-400">
            {updatingTaskId
              ? "Saving changes..."
              : `${tasks.length} total tasks`}
          </p>
        </div>

        {/* ERROR */}

        {error && (
          <div className="mx-5 mb-4 flex items-center justify-between rounded-lg bg-rose-50 px-4 py-3 text-xs text-rose-600">
            <span>{error}</span>

            <button
              type="button"
              onClick={() => setError("")}
              className="font-semibold"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* LOADING */}

        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <div className="flex items-center gap-3 text-sm text-slate-400">
              <RefreshCw size={18} className="animate-spin" />
              Loading your tasks...
            </div>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="flex min-h-[250px] flex-col items-center justify-center text-center">
            <ClipboardList size={35} className="text-slate-300" />

            <h3 className="mt-3 text-sm font-semibold text-slate-700">
              No tasks found
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              No tasks match your current search or filters.
            </p>
          </div>
        ) : view === "Board" ? (
          /* BOARD VIEW */

          <DndContext
            sensors={sensors}
            collisionDetection={collisionDetectionStrategy}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragCancel={handleDragCancel}
          >
            <div className="w-full min-w-0 overflow-x-auto px-4 pb-5 lg:px-5">
              <div className="grid min-w-[1050px] grid-cols-4 items-start gap-4">
                {columns.map((column) => {
                  const columnTasks = filteredTasks.filter(
                    (task) =>
                      normalizeStatus(task.status) === column.id
                  );

                  return (
                    <TaskColumn
                      key={column.id}
                      column={column}
                      columnTasks={columnTasks}
                      openTask={openTask}
                      setOpenTask={setOpenTask}
                      updateStatus={updateStatus}
                      updatingTaskId={updatingTaskId}
                    />
                  );
                })}
              </div>
            </div>

            <DragOverlay dropAnimation={null}>
              {activeTask ? (
                <TaskDragPreview task={activeTask} />
              ) : null}
            </DragOverlay>
          </DndContext>
        ) : (
          /* LIST VIEW */

          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead className="border-y border-slate-100 bg-slate-50 text-[10px] font-semibold uppercase text-slate-400">
                <tr>
                  <th className="px-6 py-3">Task</th>
                  <th className="px-4 py-3">Project</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Deadline</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredTasks.map((task) => (
                  <tr key={String(getTaskId(task))}>
                    <td className="px-6 py-4 text-xs font-medium text-slate-800">
                      {task.title}
                    </td>

                    <td className="px-4 py-4 text-xs text-slate-500">
                      {getProjectName(task.project)}
                    </td>

                    <td className="px-4 py-4 text-xs text-slate-500">
                      {getPriorityLabel(task.priority)}
                    </td>

                    <td className="px-4 py-4 text-xs text-slate-500">
                      {formatDueDate(task.dueDate)}

                      {isOverdue(task) && (
                        <span className="ml-2 font-semibold text-rose-500">
                          Overdue
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-4">
                      <select
                        value={normalizeStatus(task.status)}
                        disabled={updatingTaskId === getTaskId(task)}
                        onChange={(event) =>
                          updateStatus(
                            getTaskId(task),
                            event.target.value
                          )
                        }
                        className="rounded-md border border-slate-200 bg-white px-2 py-2 text-xs text-slate-600 outline-none disabled:opacity-50"
                      >
                        {columns.map((column) => (
                          <option
                            key={column.id}
                            value={column.id}
                          >
                            {column.title}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
};
