
import React, { useState } from "react";

// Reusable Components
import { Sidebar } from "../../../ResuableComponents/Sidebar";
import { Topbar } from "../../../ResuableComponents/Topbar";

// Initial Tasks
const initialTasks = [
  {
    id: 1,
    title: "Write launch email copy",
    project: "Product Launch",
    priority: "High",
    status: "To Do",
    dueDate: "Jun 27",
    member: "NW",
    color: "bg-orange-100 text-orange-700",
  },
  {
    id: 2,
    title: "Update component library",
    project: "Mobile App",
    priority: "Medium",
    status: "To Do",
    dueDate: "Jun 20",
    member: "MS",
    color: "bg-purple-100 text-purple-700",
    overdue: true,
  },
  {
    id: 3,
    title: "Set up analytics events",
    project: "Website Redesign",
    priority: "Medium",
    status: "In Progress",
    dueDate: "Jun 26",
    member: "AK",
    color: "bg-blue-100 text-blue-700",
  },
  {
    id: 4,
    title: "Finalize dashboard wireframes",
    project: "Website Redesign",
    priority: "High",
    status: "In Review",
    dueDate: "Today",
    member: "MS",
    color: "bg-purple-100 text-purple-700",
  },
  {
    id: 5,
    title: "QA mobile navigation",
    project: "Mobile App",
    priority: "Low",
    status: "Completed",
    dueDate: "Jun 29",
    member: "LP",
    color: "bg-green-100 text-green-700",
  },
];

const columns = [
  { name: "To Do", color: "bg-gray-400" },
  { name: "In Progress", color: "bg-violet-500" },
  { name: "In Review", color: "bg-blue-500" },
  { name: "Completed", color: "bg-green-500" },
];

const priorityStyles = {
  High: "text-red-500",
  Medium: "text-amber-600",
  Low: "text-blue-500",
};

// Main Component
const Tasks = () => {
  const [tasks, setTasks] = useState(initialTasks);
  const [view, setView] = useState("Kanban");
  const [showModal, setShowModal] = useState(false);

  const [filters, setFilters] = useState({
    project: "All",
    member: "All",
    priority: "All",
    status: "All",
    deadline: "All",
  });

  const [newTask, setNewTask] = useState({
    title: "",
    project: "Website Redesign",
    priority: "Medium",
    status: "To Do",
    dueDate: "",
    member: "AK",
  });

  // Filter Tasks
  const filteredTasks = tasks.filter((task) => {
    return (
      (filters.project === "All" || task.project === filters.project) &&
      (filters.member === "All" || task.member === filters.member) &&
      (filters.priority === "All" || task.priority === filters.priority) &&
      (filters.status === "All" || task.status === filters.status)
    );
  });

  // Create New Task
  const handleCreateTask = (e) => {
    e.preventDefault();

    if (!newTask.title.trim()) return;

    setTasks((prev) => [
      ...prev,
      {
        ...newTask,
        id: Date.now(),
        dueDate: newTask.dueDate || "Not set",
        color: "bg-purple-100 text-purple-700",
      },
    ]);

    setNewTask({
      title: "",
      project: "Website Redesign",
      priority: "Medium",
      status: "To Do",
      dueDate: "",
      member: "AK",
    });

    setShowModal(false);
  };

  return (
    <div className="flex min-h-screen bg-[#f8f9fc]">

      {/* Reusable Sidebar */}
      <Sidebar />

      {/* Main Section */}
      <div className="flex-1 min-w-0 flex flex-col">

        {/* Reusable Topbar */}
        <Topbar />

        <main className="flex-1 p-5 md:p-7">

          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">

            <div>
              <h1 className="text-2xl font-semibold text-gray-900">
                Task Management
              </h1>

              <p className="text-xs text-gray-500 mt-2">
                Create, assign and monitor work across your team.
              </p>
            </div>

            <button
              onClick={() => setShowModal(true)}
              className="px-5 py-2.5 bg-violet-600 text-white rounded-lg text-xs font-semibold hover:bg-violet-700 shadow-sm"
            >
              + Create Task
            </button>

          </div>

          {/* Toolbar */}
          <div className="bg-white border border-gray-200 rounded-xl p-3 mb-5">

            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">

              {/* View Toggle */}
              <div className="flex gap-2">

                <button
                  onClick={() => setView("Kanban")}
                  className={`px-4 py-2 rounded-lg text-xs font-medium ${
                    view === "Kanban"
                      ? "bg-purple-50 text-violet-700"
                      : "text-gray-500 hover:bg-gray-50"
                  }`}
                >
                  ▦ Kanban
                </button>

                <button
                  onClick={() => setView("List")}
                  className={`px-4 py-2 rounded-lg text-xs font-medium ${
                    view === "List"
                      ? "bg-purple-50 text-violet-700"
                      : "text-gray-500 hover:bg-gray-50"
                  }`}
                >
                  ☰ List
                </button>

              </div>

              {/* Filters */}
              <div className="flex flex-wrap gap-2">

                <FilterSelect
                  value={filters.project}
                  onChange={(value) =>
                    setFilters({ ...filters, project: value })
                  }
                  options={["All", "Website Redesign", "Mobile App", "Product Launch"]}
                  placeholder="Project"
                />

                <FilterSelect
                  value={filters.member}
                  onChange={(value) =>
                    setFilters({ ...filters, member: value })
                  }
                  options={["All", "MS", "AK", "NW", "LP"]}
                  placeholder="Assigned Member"
                />

                <FilterSelect
                  value={filters.priority}
                  onChange={(value) =>
                    setFilters({ ...filters, priority: value })
                  }
                  options={["All", "High", "Medium", "Low"]}
                  placeholder="Priority"
                />

                <FilterSelect
                  value={filters.status}
                  onChange={(value) =>
                    setFilters({ ...filters, status: value })
                  }
                  options={["All", "To Do", "In Progress", "In Review", "Completed"]}
                  placeholder="Status"
                />

                <button
                  onClick={() =>
                    setFilters({
                      project: "All",
                      member: "All",
                      priority: "All",
                      status: "All",
                      deadline: "All",
                    })
                  }
                  className="px-3 py-2 border border-gray-200 rounded-lg text-xs text-gray-500 hover:bg-gray-50"
                >
                  Reset
                </button>

              </div>
            </div>
          </div>

          {/* Kanban View */}
          {view === "Kanban" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">

              {columns.map((column) => {
                const columnTasks = filteredTasks.filter(
                  (task) => task.status === column.name
                );

                return (
                  <div
                    key={column.name}
                    className="bg-[#f1f2f7] rounded-xl p-3 min-h-[400px]"
                  >

                    {/* Column Header */}
                    <div className="flex items-center justify-between mb-4">

                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${column.color}`} />

                        <h2 className="text-xs font-semibold text-gray-800">
                          {column.name}
                        </h2>

                        <span className="text-[10px] text-gray-400">
                          {columnTasks.length}
                        </span>
                      </div>

                      <button
                        onClick={() => {
                          setNewTask((prev) => ({
                            ...prev,
                            status: column.name,
                          }));
                          setShowModal(true);
                        }}
                        className="text-gray-400 hover:text-violet-600 text-lg"
                      >
                        +
                      </button>

                    </div>

                    {/* Task Cards */}
                    <div className="space-y-3">

                      {columnTasks.map((task) => (
                        <div
                          key={task.id}
                          className="bg-white border border-gray-200 rounded-xl p-3 hover:shadow-md transition"
                        >

                          <div className="flex items-center justify-between mb-3">
                            <span className={`text-[10px] font-semibold ${priorityStyles[task.priority]}`}>
                              {task.priority}
                            </span>

                            <button
                              onClick={() =>
                                setTasks((prev) =>
                                  prev.map((item) =>
                                    item.id === task.id
                                      ? {
                                          ...item,
                                          status:
                                            columns[
                                              (columns.findIndex(
                                                (col) => col.name === item.status
                                              ) + 1) % columns.length
                                            ].name,
                                        }
                                      : item
                                  )
                                )
                              }
                              title="Move to next status"
                              className="text-gray-400 hover:text-violet-600"
                            >
                              ⋯
                            </button>
                          </div>

                          <h3 className="text-xs font-semibold text-gray-800 mb-2">
                            {task.title}
                          </h3>

                          <p className="text-[10px] text-gray-400">
                            {task.project}
                          </p>

                          <div className="flex items-center justify-between mt-5">

                            <div className="flex items-center gap-2">
                              <span className="text-gray-400 text-xs">
                                ▢
                              </span>

                              <span className={`text-[10px] ${
                                task.overdue
                                  ? "text-red-500"
                                  : "text-gray-500"
                              }`}>
                                {task.dueDate}
                              </span>
                            </div>

                            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[9px] font-bold ${task.color}`}>
                              {task.member}
                            </div>

                          </div>
                        </div>
                      ))}

                      {/* Add Task Button */}
                      <button
                        onClick={() => {
                          setNewTask((prev) => ({
                            ...prev,
                            status: column.name,
                          }));
                          setShowModal(true);
                        }}
                        className="w-full text-left text-[10px] text-gray-400 hover:text-violet-600 py-2"
                      >
                        + Add task
                      </button>

                    </div>
                  </div>
                );
              })}

            </div>
          )}

          {/* List View */}
          {view === "List" && (
            <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">

              <table className="w-full min-w-[750px] text-left">

                <thead className="bg-gray-50">
                  <tr className="text-[11px] text-gray-400">
                    {[
                      "Task Name",
                      "Project",
                      "Assigned Member",
                      "Priority",
                      "Deadline",
                      "Status",
                    ].map((heading) => (
                      <th key={heading} className="px-4 py-4 font-medium">
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {filteredTasks.map((task) => (
                    <tr key={task.id} className="border-t border-gray-100">

                      <td className="px-4 py-4 text-xs font-semibold">
                        {task.title}
                      </td>

                      <td className="px-4 py-4 text-xs text-gray-500">
                        {task.project}
                      </td>

                      <td className="px-4 py-4 text-xs">
                        {task.member}
                      </td>

                      <td className={`px-4 py-4 text-xs font-semibold ${priorityStyles[task.priority]}`}>
                        {task.priority}
                      </td>

                      <td className="px-4 py-4 text-xs text-gray-500">
                        {task.dueDate}
                      </td>

                      <td className="px-4 py-4 text-xs text-gray-600">
                        {task.status}
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}

        </main>
      </div>

      {/* Create Task Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">

          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">

            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-gray-900">
                Create New Task
              </h2>

              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 text-xl"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4">

              <div>
                <label className="block text-xs font-medium mb-2">
                  Task Name
                </label>
                <input
                  required
                  value={newTask.title}
                  onChange={(e) =>
                    setNewTask({ ...newTask, title: e.target.value })
                  }
                  placeholder="Enter task name"
                  className="w-full border border-gray-200 rounded-lg p-3 text-xs outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-2">
                  Project
                </label>
                <select
                  value={newTask.project}
                  onChange={(e) =>
                    setNewTask({ ...newTask, project: e.target.value })
                  }
                  className="w-full border border-gray-200 rounded-lg p-3 text-xs"
                >
                  <option>Website Redesign</option>
                  <option>Mobile App</option>
                  <option>Product Launch</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">

                <div>
                  <label className="block text-xs font-medium mb-2">
                    Priority
                  </label>
                  <select
                    value={newTask.priority}
                    onChange={(e) =>
                      setNewTask({ ...newTask, priority: e.target.value })
                    }
                    className="w-full border border-gray-200 rounded-lg p-3 text-xs"
                  >
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-2">
                    Status
                  </label>
                  <select
                    value={newTask.status}
                    onChange={(e) =>
                      setNewTask({ ...newTask, status: e.target.value })
                    }
                    className="w-full border border-gray-200 rounded-lg p-3 text-xs"
                  >
                    {columns.map((column) => (
                      <option key={column.name}>{column.name}</option>
                    ))}
                  </select>
                </div>

              </div>

              <div className="grid grid-cols-2 gap-3">

                <div>
                  <label className="block text-xs font-medium mb-2">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={newTask.dueDate}
                    onChange={(e) =>
                      setNewTask({ ...newTask, dueDate: e.target.value })
                    }
                    className="w-full border border-gray-200 rounded-lg p-3 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-2">
                    Assigned Member
                  </label>
                  <select
                    value={newTask.member}
                    onChange={(e) =>
                      setNewTask({ ...newTask, member: e.target.value })
                    }
                    className="w-full border border-gray-200 rounded-lg p-3 text-xs"
                  >
                    <option value="MS">Maya</option>
                    <option value="AK">Arnav</option>
                    <option value="NW">Noah</option>
                    <option value="LP">Lena</option>
                  </select>
                </div>

              </div>

              <div className="flex justify-end gap-3 pt-3">

                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 border border-gray-200 rounded-lg text-xs"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-5 py-2.5 bg-violet-600 text-white rounded-lg text-xs font-semibold hover:bg-violet-700"
                >
                  Create Task
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

// Reusable Filter Component
const FilterSelect = ({ value, onChange, options, placeholder }) => (
  <select
    value={value}
    onChange={(e) => onChange(e.target.value)}
    className="px-3 py-2 border border-gray-200 rounded-lg text-[10px] text-gray-600 bg-white outline-none focus:border-violet-500"
  >
    {options.map((option) => (
      <option key={option} value={option}>
        {option === "All" ? `All ${placeholder}` : option}
      </option>
    ))}
  </select>
);

export default Tasks;
