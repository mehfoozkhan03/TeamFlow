
import React from "react";

// Reusable Components
import { Sidebar } from "../../../ResuableComponents/Sidebar";
import { Topbar } from "../../../ResuableComponents/Topbar";

// Task Data
const tasks = [
  {
    name: "Finalize dashboard wireframes",
    project: "Website Redesign",
    initials: "MS",
    member: "Maya",
    priority: "High",
    due: "Today",
    status: "In Review",
  },
  {
    name: "Set up analytics events",
    project: "Website Redesign",
    initials: "AK",
    member: "Arnav",
    priority: "Medium",
    due: "Jun 26",
    status: "In Progress",
  },
  {
    name: "Write launch email copy",
    project: "Product Launch",
    initials: "NW",
    member: "Noah",
    priority: "High",
    due: "Jun 27",
    status: "To Do",
  },
  {
    name: "QA mobile navigation",
    project: "Mobile App",
    initials: "LP",
    member: "Lena",
    priority: "Low",
    due: "Jun 29",
    status: "Completed",
  },
  {
    name: "Update component library",
    project: "Mobile App",
    initials: "MS",
    member: "Maya",
    priority: "Medium",
    due: "Jun 20",
    status: "Overdue",
  },
];

// Members Data
const members = [
  { initials: "MS", color: "bg-purple-100 text-purple-700" },
  { initials: "AK", color: "bg-blue-100 text-blue-700" },
  { initials: "NW", color: "bg-orange-100 text-orange-700" },
  { initials: "LP", color: "bg-green-100 text-green-700" },
];

// Styles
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

// Main Project Details Component
const  Projects = () => {
  return (
    <div className="flex min-h-screen bg-[#f8f9fc] text-gray-800">

      {/* Reusable Sidebar */}
      <Sidebar />

      {/* Main Section */}
      <div className="flex-1 min-w-0 flex flex-col">

        {/* Reusable Topbar */}
        <Topbar />

        {/* Project Content */}
        <main className="flex-1 p-5 md:p-7 overflow-x-hidden">

          {/* Breadcrumb */}
          <div className="flex flex-wrap items-center gap-2 text-sm text-gray-400 mb-7">
            <span>Workspace</span>
            <span>/</span>
            <span>Nova Studio</span>
            <span>/</span>
            <span className="font-semibold text-gray-700">
              Website Redesign
            </span>
          </div>

          {/* Project Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 mb-7">

            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center text-xl font-bold">
                W
              </div>

              <div>
                <p className="text-[10px] font-bold tracking-widest text-purple-600 mb-1">
                  PROJECT
                </p>

                <h1 className="text-2xl font-semibold text-gray-900">
                  Website Redesign
                </h1>

                <p className="text-sm text-gray-500 mt-1">
                  Refresh the TeamFlow marketing website and improve conversion.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button className="px-5 py-2.5 border border-gray-200 bg-white rounded-lg text-sm font-medium hover:bg-gray-50">
                Edit Project
              </button>

              <button className="px-5 py-2.5 bg-violet-600 text-white rounded-lg text-sm font-medium hover:bg-violet-700 shadow-sm">
                + Add Task
              </button>
            </div>
          </div>

          {/* Project Information */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 bg-white border border-gray-200 rounded-xl mb-5 overflow-hidden">

            <InfoItem label="STATUS">
              <span className="flex items-center gap-2 font-semibold">
                <span className="w-2 h-2 rounded-full bg-purple-500" />
                In Progress
              </span>
            </InfoItem>

            <InfoItem label="PROGRESS">
              <span className="font-semibold">63%</span>
            </InfoItem>

            <InfoItem label="DEADLINE">
              <span className="font-semibold">July 8, 2025</span>
            </InfoItem>

            <InfoItem label="PROJECT LEAD">
              <div className="flex items-center gap-2">
                <Avatar initials="MS" />
                <span className="font-semibold">Maya Singh</span>
              </div>
            </InfoItem>

          </div>

          {/* Main Content */}
          <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_260px] gap-5">

            {/* Project Tasks */}
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">

              <div className="flex items-center justify-between px-5 py-5 border-b border-gray-100">
                <h2 className="font-semibold text-gray-900">
                  Project tasks
                </h2>

                <button className="px-4 py-2 border border-gray-200 rounded-lg text-sm hover:bg-gray-50">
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
                          className="px-3 py-4 font-medium whitespace-nowrap"
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {tasks.map((task, index) => (
                      <tr
                        key={index}
                        className="border-t border-gray-100 hover:bg-gray-50/70 transition"
                      >
                        <td className="px-3 py-5 text-xs font-semibold whitespace-nowrap">
                          {task.name}
                        </td>

                        <td className="px-3 py-5 text-xs text-gray-500 whitespace-nowrap">
                          {task.project}
                        </td>

                        <td className="px-3 py-5">
                          <div className="flex items-center gap-2">
                            <Avatar initials={task.initials} />
                            <span className="text-xs text-gray-600">
                              {task.member}
                            </span>
                          </div>
                        </td>

                        <td className="px-3 py-5">
                          <span className={`px-2 py-1 rounded-md text-[10px] font-semibold ${priorityStyles[task.priority]}`}>
                            {task.priority}
                          </span>
                        </td>

                        <td className={`px-3 py-5 text-xs whitespace-nowrap ${
                          task.status === "Overdue"
                            ? "text-red-500"
                            : "text-gray-500"
                        }`}>
                          {task.due}
                        </td>

                        <td className="px-3 py-5">
                          <span className={`px-2 py-1 rounded-md text-[10px] font-medium whitespace-nowrap ${statusStyles[task.status]}`}>
                            {task.status}
                          </span>
                        </td>

                        <td className="px-3 py-5 text-gray-400 text-lg">
                          ⋯
                        </td>
                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>
            </div>

            {/* Right Section */}
            <div className="flex flex-col gap-5">

              {/* Project Progress */}
              <div className="bg-white border border-gray-200 rounded-xl p-5">

                <h2 className="font-semibold text-sm mb-6">
                  Project progress
                </h2>

                <div className="flex justify-center mb-5">
                  <div
                    className="w-28 h-28 rounded-full flex items-center justify-center"
                    style={{
                      background:
                        "conic-gradient(#7028e8 0% 63%, #ede9f5 63% 100%)",
                    }}
                  >
                    <div className="w-20 h-20 bg-white rounded-full flex flex-col items-center justify-center">
                      <span className="text-xl font-bold">63%</span>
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
                    count="15"
                  />

                  <ProgressLegend
                    color="bg-blue-400"
                    label="In progress"
                    count="6"
                  />

                  <ProgressLegend
                    color="bg-gray-300"
                    label="To do"
                    count="3"
                  />
                </div>
              </div>

              {/* Project Members */}
              <div className="bg-white border border-gray-200 rounded-xl p-5">

                <h2 className="font-semibold text-sm mb-5">
                  Project members
                </h2>

                <div className="flex items-center">
                  {members.map((member, index) => (
                    <div
                      key={index}
                      className={`w-9 h-9 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-bold -ml-1 first:ml-0 ${member.color}`}
                    >
                      {member.initials}
                    </div>
                  ))}
                </div>

                <p className="text-[11px] text-gray-400 mt-3">
                  4 members assigned to this project.
                </p>
              </div>

            </div>
          </div>

        </main>
      </div>
    </div>
  );
}

// Reusable Information Item
function InfoItem({ label, children }) {
  return (
    <div className="px-5 py-5 border-b sm:border-r border-gray-100 last:border-r-0">
      <p className="text-[9px] text-gray-400 font-medium mb-3">
        {label}
      </p>

      <div className="text-xs text-gray-800">
        {children}
      </div>
    </div>
  );
}

// Reusable Avatar
function Avatar({ initials }) {
  return (
    <div className="w-7 h-7 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-[10px] font-bold shrink-0">
      {initials}
    </div>
  );
}

// Reusable Progress Legend
function ProgressLegend({ color, label, count }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-gray-500">
        <span className={`w-2 h-2 rounded-full ${color}`} />
        {label}
      </div>

      <span className="font-semibold text-gray-700">
        {count}
      </span>
    </div>
  );
}

export default Projects;