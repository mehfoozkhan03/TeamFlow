
import React, { useState } from "react";

// Reusable Components
import { Sidebar } from "../../../ResuableComponents/Sidebar";
import { Topbar } from "../../../ResuableComponents/Topbar";

// Activity Data
const initialActivities = [
  {
    id: 1,
    group: "Today",
    type: "completed",
    title: 'Maya completed "Create visual design concepts"',
    description: "Website Redesign",
    time: "12 minutes ago",
  },
  {
    id: 2,
    group: "Today",
    type: "task",
    title: 'Arnav moved "Finalize dashboard wireframes" to In Review',
    description: "Website Redesign",
    time: "1 hour ago",
  },
  {
    id: 3,
    group: "Yesterday",
    type: "member",
    title: "Lena Park joined Nova Studio",
    description: "Invited by Arnav Kharade",
    time: "Yesterday, 4:32 PM",
  },
  {
    id: 4,
    group: "Yesterday",
    type: "project",
    title: "Noah created Product Launch",
    description: "Project created",
    time: "Yesterday, 11:08 AM",
  },
  {
    id: 5,
    group: "Earlier",
    type: "task",
    title: 'Arnav assigned "Set up analytics events" to himself',
    description: "Website Redesign",
    time: "Monday, 2:16 PM",
  },
  {
    id: 6,
    group: "Earlier",
    type: "member",
    title: "Maya Singh joined Nova Studio",
    description: "Invited by Arnav Kharade",
    time: "June 20, 2025",
  },
];

// Activity Icon
const ActivityIcon = ({ type }) => {
  const icons = {
    completed: "✓",
    task: "⌁",
    member: "♧",
    project: "▱",
  };

  return (
    <div className="relative z-10 w-9 h-9 rounded-full bg-purple-50 text-violet-600 flex items-center justify-center text-lg font-semibold border-4 border-white">
      {icons[type]}
    </div>
  );
};

// Main Activity Component
const Activitys = () => {
  const [activities] = useState(initialActivities);
  const [filter, setFilter] = useState("All activity");
  const [showFilter, setShowFilter] = useState(false);

  // Filter Activities
  const filteredActivities = activities.filter((activity) => {
    if (filter === "All activity") return true;
    if (filter === "Tasks") {
      return ["task", "completed"].includes(activity.type);
    }
    if (filter === "Projects") return activity.type === "project";
    if (filter === "Members") return activity.type === "member";

    return true;
  });

  // Group Activities
  const groups = ["Today", "Yesterday", "Earlier"];

  return (
    <div className="flex min-h-screen bg-[#f8f9fc]">

      {/* Reusable Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">

        {/* Reusable Topbar */}
        <Topbar />

        <main className="flex-1 p-5 md:p-7">

          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">

            <div>
              <h1 className="text-2xl font-semibold text-gray-900">
                Activity
              </h1>

              <p className="text-xs text-gray-500 mt-2">
                A chronological history of work happening in Nova Studio.
              </p>
            </div>

            {/* Filter Button */}
            <div className="relative">

              <button
                onClick={() => setShowFilter(!showFilter)}
                className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50"
              >
                <span>⚲</span>
                Filter activity
                <span className="text-gray-400">⌄</span>
              </button>

              {showFilter && (
                <div className="absolute right-0 top-12 z-30 bg-white border border-gray-200 shadow-lg rounded-lg w-44 py-2">

                  {[
                    "All activity",
                    "Tasks",
                    "Projects",
                    "Members",
                  ].map((item) => (
                    <button
                      key={item}
                      onClick={() => {
                        setFilter(item);
                        setShowFilter(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 text-xs hover:bg-purple-50 ${
                        filter === item
                          ? "text-violet-600 font-semibold bg-purple-50"
                          : "text-gray-600"
                      }`}
                    >
                      {item}
                    </button>
                  ))}

                </div>
              )}

            </div>
          </div>

          {/* Activity Timeline */}
          <div className="bg-white border border-gray-200 rounded-xl p-5 md:p-7">

            {groups.map((group) => {
              const groupActivities = filteredActivities.filter(
                (activity) => activity.group === group
              );

              if (groupActivities.length === 0) return null;

              return (
                <div key={group} className="mb-5 last:mb-0">

                  {/* Group Heading */}
                  <h3 className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-4">
                    {group}
                  </h3>

                  {/* Timeline */}
                  <div className="relative">

                    {/* Vertical Line */}
                    <div className="absolute left-[17px] top-4 bottom-0 w-px bg-gray-200" />

                    {groupActivities.map((activity) => (

                      <div
                        key={activity.id}
                        className="relative flex items-start gap-4 pb-8 last:pb-7"
                      >

                        {/* Icon */}
                        <ActivityIcon type={activity.type} />

                        {/* Activity Details */}
                        <div className="flex-1 min-w-0 pt-1">

                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">

                            <h4 className="text-xs font-semibold text-gray-800 leading-relaxed">
                              {activity.title}
                            </h4>

                            <span className="text-[10px] text-gray-400 whitespace-nowrap">
                              {activity.time}
                            </span>

                          </div>

                          <p className="text-[10px] text-gray-400 mt-2">
                            {activity.description}
                          </p>

                        </div>

                      </div>

                    ))}

                  </div>
                </div>
              );
            })}

            {/* Empty State */}
            {filteredActivities.length === 0 && (
              <div className="py-16 text-center">
                <div className="text-3xl mb-3">◷</div>

                <h3 className="text-sm font-semibold text-gray-700">
                  No activities found
                </h3>

                <p className="text-xs text-gray-400 mt-2">
                  There are no activities in this category yet.
                </p>
              </div>
            )}

          </div>

        </main>
      </div>
    </div>
  );
};

export default Activitys;