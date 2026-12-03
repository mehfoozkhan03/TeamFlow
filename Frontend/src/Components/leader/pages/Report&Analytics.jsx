
import React from "react";

// Reusable Components
import { Sidebar } from "../../../ResuableComponents/Sidebar";
import { Topbar } from "../../../ResuableComponents/Topbar";

// Analytics Summary Data
const summary = [
  { title: "Overall completion", value: "63%", note: "↑ 8% from last month", color: "text-green-600" },
  { title: "Completed tasks", value: "30", note: "of 54 total tasks", color: "text-gray-400" },
  { title: "Pending tasks", value: "22", note: "12 currently in progress", color: "text-gray-400" },
  { title: "Overdue tasks", value: "2", note: "Needs attention", color: "text-red-500" },
];

// Project Progress Data
const projects = [
  { name: "Website Redesign", icon: "W", progress: 63, color: "bg-violet-600", text: "text-violet-600" },
  { name: "Mobile App", icon: "M", progress: 72, color: "bg-blue-500", text: "text-blue-600" },
  { name: "Product Launch", icon: "P", progress: 17, color: "bg-orange-400", text: "text-orange-500" },
];

// Chart Data
const chartData = [13, 15, 14, 16, 15, 17, 16, 18, 17, 19, 18, 20];

// Task Status Data
const taskStatus = [
  { label: "To do", count: 12, color: "bg-violet-600" },
  { label: "In progress", count: 10, color: "bg-blue-500" },
  { label: "In review", count: 2, color: "bg-amber-400" },
  { label: "Completed", count: 30, color: "bg-gray-300" },
];

// Team Workload Data
const teamWorkload = [
  { initials: "MS", name: "Maya Singh", workload: 78 },
  { initials: "LP", name: "Lena Park", workload: 64 },
  { initials: "AK", name: "Arnav Kharade", workload: 52 },
  { initials: "NW", name: "Noah Williams", workload: 36 },
];

const avatarColors = [
  "bg-purple-100 text-purple-700",
  "bg-blue-100 text-blue-700",
  "bg-indigo-100 text-indigo-700",
  "bg-orange-100 text-orange-700",
];

// Summary Card
const SummaryCard = ({ item }) => (
  <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
    <p className="text-xs text-gray-400 mb-3">{item.title}</p>
    <h2 className={`text-2xl font-bold ${item.title === "Overdue tasks" ? "text-red-500" : "text-gray-900"}`}>
      {item.value}
    </h2>
    <p className={`text-[10px] mt-2 ${item.color}`}>
      {item.note}
    </p>
  </div>
);

// Project Progress
const ProjectProgress = () => (
  <div className="bg-white border border-gray-200 rounded-xl p-5">
    <h2 className="font-semibold text-sm mb-6">Project progress</h2>

    <div className="space-y-6">
      {projects.map((project) => (
        <div key={project.name}>
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center gap-3">
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${project.text} bg-gray-50`}>
                {project.icon}
              </div>
              <span className="text-xs font-semibold text-gray-700">
                {project.name}
              </span>
            </div>
            <span className="text-xs font-semibold text-gray-700">
              {project.progress}%
            </span>
          </div>

          <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${project.color}`}
              style={{ width: `${project.progress}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  </div>
);

// Task Completion Trend
const TaskCompletionChart = () => (
  <div className="bg-white border border-gray-200 rounded-xl p-5">
    <h2 className="font-semibold text-sm mb-6">
      Task completion trend
    </h2>

    <div className="flex h-48">
      <div className="flex flex-col justify-between text-[9px] text-gray-400 pr-3 pb-5">
        {[20, 15, 10, 5, 0].map((number) => (
          <span key={number}>{number}</span>
        ))}
      </div>

      <div className="flex-1 relative border-b border-gray-200">
        <div className="absolute inset-0 flex flex-col justify-between">
          {[0, 1, 2, 3, 4].map((line) => (
            <div key={line} className="border-t border-gray-100 w-full" />
          ))}
        </div>

        <div className="relative z-10 h-full flex items-end justify-around gap-2 px-2">
          {chartData.map((value, index) => (
            <div key={index} className="flex-1 h-full flex flex-col justify-end items-center">
              <div
                className="w-full max-w-5 rounded-t-md bg-gradient-to-t from-violet-500 to-violet-600 hover:opacity-75 transition"
                style={{ height: `${(value / 20) * 100}%` }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>

    <div className="flex justify-around ml-8 mt-2 text-[9px] text-gray-400">
      {["W1", "W2", "W3", "W4", "W5", "W6"].map((week) => (
        <span key={week}>{week}</span>
      ))}
    </div>
  </div>
);

// Tasks By Status
const TasksByStatus = () => (
  <div className="bg-white border border-gray-200 rounded-xl p-5">
    <h2 className="font-semibold text-sm mb-7">Tasks by status</h2>

    <div className="flex flex-col sm:flex-row items-center justify-around gap-7">
      <div
        className="w-36 h-36 rounded-full flex items-center justify-center shrink-0"
        style={{
          background: "conic-gradient(#7028e8 0% 22.22%, #3b82f6 22.22% 40.74%, #fbbf24 40.74% 44.44%, #cbd5e1 44.44% 100%)",
        }}
      >
        <div className="w-24 h-24 rounded-full bg-white flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-gray-800">54</span>
          <span className="text-[10px] text-gray-400">Total tasks</span>
        </div>
      </div>

      <div className="flex-1 space-y-4 w-full">
        {taskStatus.map((item) => (
          <div key={item.label} className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className={`w-2 h-2 rounded-full ${item.color}`} />
              <span className="text-xs text-gray-500">{item.label}</span>
            </div>
            <span className="text-xs font-semibold text-gray-700">
              {item.count}
            </span>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// Team Workload
const TeamWorkload = () => (
  <div className="bg-white border border-gray-200 rounded-xl p-5">
    <h2 className="font-semibold text-sm mb-6">Team workload</h2>

    <div className="space-y-5">
      {teamWorkload.map((member, index) => (
        <div key={member.initials}>
          <div className="flex items-center justify-between gap-3 mb-2">
            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold ${avatarColors[index]}`}>
                {member.initials}
              </div>
              <span className="text-xs font-semibold text-gray-700">
                {member.name}
              </span>
            </div>

            <span className="text-[10px] text-gray-400">
              {member.workload}% allocated
            </span>
          </div>

          <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-violet-600 rounded-full"
              style={{ width: `${member.workload}%` }}
            />
          </div>
        </div>
      ))}
    </div>

    <p className="text-[10px] text-gray-400 mt-6">
      Workload reflects assigned tasks and capacity, not individual performance.
    </p>
  </div>
);

// MAIN REPORT ANALYTICS PAGE
const ReportAnalytics = () => {
  return (
    <div className="flex min-h-screen bg-[#f8f9fc]">

      {/* Reusable Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">

        {/* Reusable Topbar */}
        <Topbar />

        {/* Analytics Content */}
        <main className="flex-1 min-w-0 p-5 md:p-7">

          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">
                Reports & Analytics
              </h1>

              <p className="text-xs text-gray-500 mt-2">
                Understand project health, delivery trends and team workload.
              </p>
            </div>

            <button className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50">
              <span>▦</span>
              Last 30 days
              <span>⌄</span>
            </button>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
            {summary.map((item) => (
              <SummaryCard key={item.title} item={item} />
            ))}
          </div>

          {/* First Row */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mb-5">
            <TaskCompletionChart />
            <ProjectProgress />
          </div>

          {/* Second Row */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            <TasksByStatus />
            <TeamWorkload />
          </div>

        </main>
      </div>
    </div>
  );
};

export default ReportAnalytics;
