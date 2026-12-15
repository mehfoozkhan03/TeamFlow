
import { useEffect, useMemo, useState, useCallback } from "react";
import { useOutletContext } from "react-router-dom";
import {
  CheckSquare,
  Clock,
  CheckCircle,
  Search,
  RefreshCw,
} from "lucide-react";

import { useTheme } from "../../../Context/ThemeContext";

import PageHeader from "../Components/PageHeader";
import StatCard from "../Components/StatCard";
import TableWrapper from "../Components/TableWrapper";
import StatusBadge from "../Components/StatusBadge";

import { getOwnerTasks } from "../../../Services/OwnerServices";

export const Tasks = () => {
  const { organizationId } = useOutletContext();
  const { theme } = useTheme();

  const isDark = theme === "dark";

  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Theme styles
  const pageStyle = isDark
    ? "bg-[#171923] text-slate-100"
    : "bg-[#f7f8fc] text-slate-900";

  const cardStyle = isDark
    ? "border-slate-700 bg-[#202433]"
    : "border-slate-200 bg-white";

  const headingStyle = isDark
    ? "text-slate-100"
    : "text-slate-800";

  const descriptionStyle = isDark
    ? "text-slate-400"
    : "text-slate-500";

  const inputStyle = isDark
    ? "text-slate-100 placeholder:text-slate-500"
    : "text-slate-800 placeholder:text-slate-400";

  const tableTextStyle = isDark
    ? "text-slate-300"
    : "text-slate-600";

  const tableHeadingStyle = isDark
    ? "text-slate-200"
    : "text-slate-800";

  const mutedStyle = isDark
    ? "text-slate-400"
    : "text-slate-500";

  // Fetch organization tasks
  const fetchTasks = useCallback(async () => {
    if (!organizationId) {
      setError("Organization ID is missing.");
      setTasks([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await getOwnerTasks(organizationId);

      const taskList = Array.isArray(response)
        ? response
        : Array.isArray(response?.tasks)
          ? response.tasks
          : Array.isArray(response?.data?.tasks)
            ? response.data.tasks
            : Array.isArray(response?.data)
              ? response.data
              : [];

      setTasks(taskList);
    } catch (err) {
      console.error("Fetch Tasks Error:", err);

      setError(
        err?.response?.data?.message ||
        err?.response?.data?.msg ||
        err?.message ||
        "Unable to fetch organization tasks."
      );

      setTasks([]);
    } finally {
      setLoading(false);
    }
  }, [organizationId]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Task statistics
  const totalTasks = tasks.length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === "in_progress"
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === "done"
  ).length;

  // Search tasks
  const filteredTasks = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

    if (!searchValue) return tasks;

    return tasks.filter((task) => {
      return (
        task.title?.toLowerCase().includes(searchValue) ||
        task.project?.name?.toLowerCase().includes(searchValue) ||
        task.assignees?.some((assignee) =>
          assignee.name?.toLowerCase().includes(searchValue)
        )
      );
    });
  }, [tasks, search]);

  // Format task status
  const formatStatus = (status) => {
    const statusLabels = {
      todo: "To Do",
      in_progress: "In Progress",
      in_review: "In Review",
      blocked: "Blocked",
      done: "Completed",
    };

    return statusLabels[status] || status || "Unknown";
  };

  return (
    <div className={`min-h-screen px-4 py-4 transition-colors duration-300 ${pageStyle}`}>

      {/* Page Header */}
      <PageHeader
        title="Tasks"
        description="View and monitor tasks across your organization."
      />

      {/* Task Statistics */}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Tasks"
          value={loading ? "..." : totalTasks}
          icon={CheckSquare}
        />

        <StatCard
          title="In Progress"
          value={loading ? "..." : inProgressTasks}
          icon={Clock}
        />

        <StatCard
          title="Completed"
          value={loading ? "..." : completedTasks}
          icon={CheckCircle}
        />
      </div>

      {/* Search and Refresh */}
      <div className="mb-5 flex items-center justify-between gap-3">

        {/* Search */}
        <div
          className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 transition-colors sm:max-w-sm ${cardStyle}`}
        >
          <Search size={18} className={mutedStyle} />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className={`w-full min-w-0 border-0 !bg-transparent p-0 text-sm shadow-none outline-none focus:ring-0 ${inputStyle}`}
          />
        </div>

        {/* Refresh */}
        <button
          onClick={fetchTasks}
          disabled={loading}
          className={`rounded-lg border p-3 transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
            isDark
              ? "border-slate-700 bg-[#202433] text-slate-300 hover:bg-slate-700"
              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
          }`}
          title="Refresh tasks"
        >
          <RefreshCw
            size={18}
            className={loading ? "animate-spin" : ""}
          />
        </button>
      </div>

      {/* Error */}
      {error && (
        <div
          className={`mb-4 flex items-center justify-between gap-3 rounded-lg border p-3 text-sm ${
            isDark
              ? "border-red-900/60 bg-red-950/40 text-red-300"
              : "border-red-200 bg-red-50 text-red-600"
          }`}
        >
          <span>{error}</span>

          <button
            onClick={fetchTasks}
            className="shrink-0 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Tasks Table */}
      <div
        className={`overflow-hidden rounded-xl border transition-colors ${cardStyle}`}
      >
        <TableWrapper
          headers={["Task", "Project", "Assigned To", "Status"]}
        >
          {loading ? (
            <tr>
              <td
                colSpan={4}
                className={`px-5 py-8 text-center text-sm ${mutedStyle}`}
              >
                Loading tasks...
              </td>
            </tr>
          ) : filteredTasks.length === 0 ? (
            <tr>
              <td
                colSpan={4}
                className={`px-5 py-8 text-center text-sm ${mutedStyle}`}
              >
                {error
                  ? "Unable to display tasks."
                  : search
                    ? "No matching tasks found."
                    : "No tasks found."}
              </td>
            </tr>
          ) : (
            filteredTasks.map((task) => (
              <tr
                key={task._id}
                className={`border-t transition-colors ${
                  isDark
                    ? "border-slate-700 hover:bg-slate-800/60"
                    : "border-slate-100 hover:bg-slate-50"
                }`}
              >
                <td
                  className={`px-5 py-4 text-sm font-semibold ${tableHeadingStyle}`}
                >
                  {task.title || "Untitled task"}
                </td>

                <td
                  className={`px-5 py-4 text-sm ${tableTextStyle}`}
                >
                  {task.project?.name || "No project"}
                </td>

                <td
                  className={`px-5 py-4 text-sm ${tableTextStyle}`}
                >
                  {task.assignees?.length
                    ? task.assignees
                        .map((assignee) => assignee.name)
                        .filter(Boolean)
                        .join(", ") || "Not assigned"
                    : "Not assigned"}
                </td>

                <td className="px-5 py-4">
                  <StatusBadge status={formatStatus(task.status)} />
                </td>
              </tr>
            ))
          )}
        </TableWrapper>
      </div>
    </div>
  );
};
