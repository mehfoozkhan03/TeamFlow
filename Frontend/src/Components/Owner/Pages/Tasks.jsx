
import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
  CheckSquare,
  Clock,
  CheckCircle,
  Search,
  RefreshCw,
} from "lucide-react";

import PageHeader from "../Components/PageHeader";
import StatCard from "../Components/StatCard";
import TableWrapper from "../Components/TableWrapper";
import StatusBadge from "../Components/StatusBadge";

import { getOwnerTasks } from "../../../Services/OwnerServices";

export const Tasks = () => {
  const { orgId } = useParams();

  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch organization tasks
  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getOwnerTasks(orgId);

      setTasks(response?.data || []);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to fetch organization tasks"
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch tasks when organization ID changes
  useEffect(() => {
    if (orgId) {
      fetchTasks();
    }
  }, [orgId]);

  // Calculate task statistics
  const totalTasks = tasks.length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === "in_progress"
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === "done"
  ).length;

  // Search tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const searchValue = search.toLowerCase();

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

    return statusLabels[status] || status;
  };

  return (
    <div>
      <PageHeader
        title="Tasks"
        description="View and monitor tasks across your organization."
      />

      {/* Task Statistics */}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Tasks"
          value={totalTasks}
          icon={CheckSquare}
        />

        <StatCard
          title="In Progress"
          value={inProgressTasks}
          icon={Clock}
        />

        <StatCard
          title="Completed"
          value={completedTasks}
          icon={CheckCircle}
        />
      </div>

      {/* Search and Refresh */}
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 sm:max-w-sm">
          <Search size={18} className="text-slate-400" />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="w-full text-sm outline-none"
          />
        </div>

        <button
          onClick={fetchTasks}
          disabled={loading}
          className="rounded-lg border border-slate-200 p-3 hover:bg-slate-50 disabled:opacity-50"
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
        <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Tasks Table */}
      <TableWrapper
        headers={["Task", "Project", "Assigned To", "Status"]}
      >
        {loading ? (
          <tr>
            <td colSpan={4} className="px-5 py-8 text-center">
              Loading tasks...
            </td>
          </tr>
        ) : filteredTasks.length === 0 ? (
          <tr>
            <td
              colSpan={4}
              className="px-5 py-8 text-center text-slate-500"
            >
              {search ? "No matching tasks found." : "No tasks found."}
            </td>
          </tr>
        ) : (
          filteredTasks.map((task) => (
            <tr key={task._id}>
              <td className="px-5 py-4 text-sm font-semibold text-slate-800">
                {task.title}
              </td>

              <td className="px-5 py-4 text-sm text-slate-600">
                {task.project?.name || "No project"}
              </td>

              <td className="px-5 py-4 text-sm text-slate-600">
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
  );
};
