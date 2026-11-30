
import React from "react";
import { useTheme } from "../../../Context/ThemeContext";

export const TaskTable = ({ tasks = [], compact = false }) => {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const priorityStyle = {
    High: isDark
      ? "bg-rose-500/15 text-rose-300"
      : "bg-rose-50 text-rose-600",
    Medium: isDark
      ? "bg-orange-500/15 text-orange-300"
      : "bg-orange-50 text-orange-600",
    Low: isDark
      ? "bg-emerald-500/15 text-emerald-300"
      : "bg-emerald-50 text-emerald-600",
  };

  const statusStyle = {
    "In Progress": isDark
      ? "bg-violet-500/15 text-violet-300"
      : "bg-violet-50 text-violet-700",
    "To Do": isDark
      ? "bg-slate-700 text-slate-300"
      : "bg-slate-100 text-slate-600",
    "In Review": isDark
      ? "bg-sky-500/15 text-sky-300"
      : "bg-sky-50 text-sky-700",
    Completed: isDark
      ? "bg-emerald-500/15 text-emerald-300"
      : "bg-emerald-50 text-emerald-700",
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left">
        <thead
          className={`border-y text-[10px] font-bold uppercase tracking-wide ${
            isDark
              ? "border-slate-700 bg-[#252b3b] text-slate-400"
              : "border-slate-200 bg-slate-50/80 text-slate-400"
          }`}
        >
          <tr>
            <th className="px-6 py-3">Task name</th>
            <th className="px-5 py-3">Project</th>
            <th className="px-5 py-3">Priority</th>
            <th className="px-5 py-3">Due date</th>
            <th className="px-5 py-3">Status</th>
            {!compact && <th className="px-5 py-3"> </th>}
          </tr>
        </thead>

        <tbody
          className={`divide-y ${
            isDark ? "divide-slate-700" : "divide-slate-100"
          }`}
        >
          {tasks.map((task) => (
            <tr
              key={task.id}
              className={
                isDark
                  ? "hover:bg-slate-700/30"
                  : "hover:bg-slate-50/70"
              }
            >
              <td className="px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    defaultChecked={task.status === "Completed"}
                    className="h-4 w-4 rounded border-slate-300 accent-violet-600"
                  />

                  <span className={`text-xs font-semibold ${
                    isDark ? "text-slate-100" : "text-slate-800"
                  }`}>
                    {task.title}
                  </span>
                </div>
              </td>

              <td className={`px-4 py-3.5 text-xs ${
                isDark ? "text-slate-400" : "text-slate-500"
              }`}>
                {task.project}
              </td>

              <td className="px-4 py-3.5">
                <span className={`rounded-lg px-2.5 py-1 text-[10px] font-semibold ${
                  priorityStyle[task.priority] || priorityStyle.Low
                }`}>
                  ● {task.priority}
                </span>
              </td>

              <td className={`px-4 py-3.5 text-xs ${
                isDark ? "text-slate-300" : "text-slate-600"
              }`}>
                <span className={task.overdue ? "text-rose-500" : ""}>
                  {task.dueDate}
                </span>

                {task.overdue && (
                  <span className="mt-1 block text-[10px] text-rose-500">
                    Overdue
                  </span>
                )}
              </td>

              <td className="px-4 py-3.5">
                <span className={`rounded-lg px-2.5 py-1 text-[10px] font-semibold ${
                  statusStyle[task.status] || statusStyle["To Do"]
                }`}>
                  {task.status}
                </span>
              </td>

              {!compact && (
                <td className="px-4 py-3.5 text-slate-400">
                  •••
                </td>
              )}
            </tr>
          ))}

          {tasks.length === 0 && (
            <tr>
              <td
                colSpan={compact ? 5 : 6}
                className="px-6 py-10 text-center text-sm text-slate-400"
              >
                No tasks to display.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};
