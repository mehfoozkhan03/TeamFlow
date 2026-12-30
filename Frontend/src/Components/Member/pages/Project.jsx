
import React, { useCallback, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";

import {
  Folder,
  Check,
  Activity,
  CalendarDays,
  ChevronRight,
} from "lucide-react";

import { StatisticCard } from "../components/StatisticCard";

import {
  getMemberProjects,
  getMyOrganizationTasks,
} from "../../../Services/MemberServices";

import { useTheme } from "../../../Context/ThemeContext";
import { ProjectsSkeleton } from "../../../ResuableComponents/DashboardSkeleton/DashboardSkeleton";


// Generate initials from a populated user.
const getInitials = (user) => {
  const name =
    user?.name ||
    user?.fullName ||
    user?.email?.split("@")[0] ||
    "";

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
};

// Format project deadline.
const formatDate = (date) => {
  if (!date) return "No deadline";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "No deadline";
  }

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
};

export const Projects = () => {
  const { organizationId } = useOutletContext() || {};

  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const cardStyle = isDark
    ? "border-slate-700 bg-[#202433]"
    : "border-slate-200 bg-white";

  const headingStyle = isDark
    ? "text-slate-100"
    : "text-slate-800";

  const descriptionStyle = isDark
    ? "text-slate-400"
    : "text-slate-500";


    const LOADING_DURATION = 1000;

  const fetchProjects = useCallback(async () => {
  if (!organizationId) {
    setLoading(false);
    return;
  }
   const startTime = Date.now();
  try {
    setLoading(true);
    setError("");

    const response = await getMemberProjects(organizationId);

    console.log("Organization ID:", organizationId);
    console.log("Project API Response:", response);

    setProjects(response?.projects || []);

  } catch (error) {
    console.error("Fetch Projects Error:", error);

    setError(
      error.response?.data?.message ||
      "Unable to fetch projects"
    );
  } finally {
    const elapsedTime = Date.now() - startTime;

    const remainingTime = Math.max(
      0,
      LOADING_DURATION - elapsedTime
    );

    setTimeout(() => {
      setLoading(false);
    }, remainingTime);
  }
}, [organizationId]);

useEffect(() => {
  fetchProjects();
}, [fetchProjects]);

  // Calculate project progress and details.
  const projectData = projects.map((project) => {
    const projectTasks = tasks.filter(
      (task) =>
        String(task.project?._id || task.project) ===
        String(project._id)
    );

    const completedTasks = projectTasks.filter(
      (task) => task.status === "done"
    ).length;

    const progress =
      projectTasks.length > 0
        ? Math.round(
            (completedTasks / projectTasks.length) * 100
          )
        : 0;

    // Get unique assigned members from populated task assignees.
    const memberMap = new Map();

    projectTasks.forEach((task) => {
      (task.assignees || []).forEach((member) => {
        if (member && typeof member === "object" && member._id) {
          memberMap.set(String(member._id), {
            id: member._id,
            initials: getInitials(member),
          });
        }
      });
    });

    const members = Array.from(memberMap.values());

    // Calculate project status using actual task statuses.
    let status = "Planning";

    if (projectTasks.length > 0) {
      if (completedTasks === projectTasks.length) {
        status = "Completed";
      } else if (
        projectTasks.some(
          (task) => task.status === "in_progress"
        )
      ) {
        status = "In Progress";
      } else if (
        projectTasks.some(
          (task) => task.status === "in_review"
        )
      ) {
        status = "In Review";
      } else if (
        projectTasks.some(
          (task) => task.status === "blocked"
        )
      ) {
        status = "Blocked";
      } else {
        status = "To Do";
      }
    }

    return {
      ...project,
      totalTasks: projectTasks.length,
      completedTasks,
      progress,
      members,
      status,
    };
  });

  const activeProjects = projectData.filter(
    (project) => project.status !== "Completed"
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === "done"
  ).length;

  if (loading) return <ProjectsSkeleton />;

  return (
    <div
      className={`min-h-screen p-6 transition-colors duration-200 ${
        isDark ? "bg-[#171923]" : "bg-slate-50"
      }`}
    >
      <main className="flex-1">
        {/* Header */}
        <div className="mb-6">
          <h1 className={`text-2xl font-bold ${headingStyle}`}>
            Projects
          </h1>

          <p className={`mt-1 text-sm ${descriptionStyle}`}>
            Manage and track all your projects in one place.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 flex items-center justify-between rounded-xl border border-rose-300 bg-rose-50 p-3 text-sm text-rose-600">
            <span>{error}</span>

            <button
              onClick={fetchProjects}
              className="font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Project Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatisticCard
            title="Active Projects"
            value={loading ? "..." : activeProjects}
            icon={Folder}
          />

          <StatisticCard
            title="Tasks Across Projects"
            value={loading ? "..." : tasks.length}
            icon={Activity}
          />

          <StatisticCard
            title="Completed Tasks"
            value={loading ? "..." : completedTasks}
            icon={Check}
          />
        </div>

        {/* Loading */}
        {loading && (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className={`h-72 animate-pulse rounded-2xl border ${cardStyle}`}
              />
            ))}
          </div>
        )}

        {/* Project Cards */}
        {!loading && projectData.length > 0 && (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {projectData.map((project) => (
              <article
                key={project._id}
                className={`overflow-hidden rounded-2xl border shadow-[0_4px_18px_rgba(15,23,42,0.03)] transition-all duration-300 ease-in-out hover:-translate-y-1 hover:shadow-md ${cardStyle}`}
              >
                <div className="p-5">
                  {/* Project Header */}
                  <div className="mb-4 flex items-start justify-between">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                        isDark
                          ? "bg-violet-500/15 text-violet-300"
                          : "bg-violet-100 text-violet-600"
                      }`}
                    >
                      <Folder size={21} />
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        project.status === "Completed"
                          ? "bg-emerald-500/10 text-emerald-500"
                          : project.status === "Blocked"
                            ? "bg-rose-500/10 text-rose-500"
                            : "bg-violet-500/10 text-violet-500"
                      }`}
                    >
                      {project.status}
                    </span>
                  </div>

                  {/* Project Name */}
                  <h2 className={`text-lg font-semibold ${headingStyle}`}>
                    {project.name}
                  </h2>

                  <p className={`mt-1 text-sm ${descriptionStyle}`}>
                    {project.description || "No project description available."}
                  </p>

                  {/* Progress */}
                  <div className="mt-6">
                    <div className="mb-2 flex items-center justify-between">
                      <span
                        className={`text-sm font-medium ${descriptionStyle}`}
                      >
                        Progress
                      </span>

                      <span className="text-sm font-semibold text-violet-600">
                        {project.progress}%
                      </span>
                    </div>

                    <div
                      className={`h-2 overflow-hidden rounded-full ${
                        isDark ? "bg-slate-700" : "bg-slate-100"
                      }`}
                    >
                      <div
                        className="h-full rounded-full bg-violet-500 transition-all duration-300"
                        style={{
                          width: `${project.progress}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Project Details */}
                  <div className="mt-6 grid grid-cols-2 gap-4">
                    <div>
                      <p className={`text-xs ${descriptionStyle}`}>
                        Total Tasks
                      </p>

                      <p className={`mt-1 text-lg font-semibold ${headingStyle}`}>
                        {project.totalTasks}
                      </p>
                    </div>

                    <div>
                      <p className={`text-xs ${descriptionStyle}`}>
                        Completed
                      </p>

                      <p className={`mt-1 text-lg font-semibold ${headingStyle}`}>
                        {project.completedTasks}
                      </p>
                    </div>
                  </div>

                  {/* Team Members */}
                  <div className="mt-6 flex items-center justify-between">
                    <div className="flex -space-x-2">
                      {project.members.slice(0, 5).map((member) => (
                        <div
                          key={member.id}
                          title={member.initials}
                          className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-semibold ${
                            isDark
                              ? "border-[#202433] bg-violet-500/20 text-violet-300"
                              : "border-white bg-violet-100 text-violet-700"
                          }`}
                        >
                          {member.initials || "?"}
                        </div>
                      ))}

                      {project.members.length > 5 && (
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-[10px] font-semibold ${
                            isDark
                              ? "border-[#202433] bg-slate-700 text-slate-200"
                              : "border-white bg-slate-100 text-slate-600"
                          }`}
                        >
                          +{project.members.length - 5}
                        </div>
                      )}

                      {project.members.length === 0 && (
                        <span className={`text-xs ${descriptionStyle}`}>
                          No assigned members
                        </span>
                      )}
                    </div>

                    <div className={`flex items-center gap-1 text-xs ${descriptionStyle}`}>
                      <CalendarDays size={14} />
                      {formatDate(project.dueDate)}
                    </div>
                  </div>
                </div>

                <div
                  className={`border-t px-5 py-3 ${
                    isDark ? "border-slate-700" : "border-slate-100"
                  }`}
                >
                  <div
                    className={`flex w-full items-center justify-between text-sm font-medium ${
                      isDark ? "text-violet-300" : "text-violet-600"
                    }`}
                  >
                    Project overview
                    <ChevronRight size={17} />
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && projectData.length === 0 && (
          <div
            className={`rounded-2xl border px-5 py-16 text-center ${cardStyle}`}
          >
            <Folder
              size={38}
              className="mx-auto mb-3 text-violet-500"
            />

            <h2 className={`text-lg font-semibold ${headingStyle}`}>
              No projects found
            </h2>

            <p className={`mt-2 text-sm ${descriptionStyle}`}>
              Projects available to you will appear here.
            </p>
          </div>
        )}
      </main>
    </div>
  );
};
