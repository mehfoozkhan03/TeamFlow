
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useOutletContext  } from "react-router-dom";

import {
  FolderKanban,
  Search,
  CalendarDays,
  ArrowUpRight,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  ListTodo,
  CheckCircle2,
  Clock3,
} from "lucide-react";

import StatCard from "../Components/StatCard.jsx";

import { getLeaderProjects } from "../../../Services/LeaderServices";

// ================= HELPERS =================

const getProjectsFromResponse = (response) => {
  const result = response?.data ?? response;

  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.projects)) return result.projects;
  if (Array.isArray(result?.data?.projects)) return result.data.projects;

  return [];
};

const formatDate = (date) => {
  if (!date) return "No deadline";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Invalid date";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getProjectStatus = (project) => {
  return project.status || "Not Started";
};

const getStatusColor = (status) => {
  const normalized = status?.toLowerCase();

  if (normalized === "completed") {
    return "bg-green-50 text-green-600";
  }

  if (normalized === "in progress") {
    return "bg-blue-50 text-blue-600";
  }

  if (normalized === "on hold") {
    return "bg-amber-50 text-amber-600";
  }

  return "bg-gray-100 text-gray-600";
};

const getProjectProgress = (project) => {
  const value = Number(project.progress);

  if (Number.isFinite(value)) {
    return Math.min(100, Math.max(0, value));
  }

  return 0;
};

// ================= PROJECT LIST =================

const Projects = () => {
  const navigate = useNavigate();
  const { orgId, teamId } = useOutletContext();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // ================= FETCH PROJECTS =================

  const fetchProjects = useCallback(async () => {
  if (!orgId) {
    setError("Organization ID is missing from workspace context.");
    setLoading(false);
    return;
  }

  try {
    setLoading(true);
    setError("");

    const response = await getLeaderProjects(orgId);

    const projectList = getProjectsFromResponse(response);

    setProjects(projectList);
  } catch (err) {
    console.error("Get Leader Projects Error:", err);

    setError(
      err.response?.data?.message ||
        "Unable to load projects. Please try again."
    );
  } finally {
    setLoading(false);
  }
}, [orgId]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  // ================= PROJECT NAVIGATION =================

  const handleProjectClick = (projectId) => {
    if (!projectId) return;

    navigate(
      `/leader/projects/${projectId}`
    );
  };

  // ================= SEARCH AND FILTER =================

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const name = project.name || "";
      const description = project.description || "";
      const status = getProjectStatus(project);

      const matchesSearch =
        name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        description.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "All" ||
        status.toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [projects, searchTerm, statusFilter]);

  // ================= STATISTICS =================

  const statistics = useMemo(() => {
    return {
      total: projects.length,

      completed: projects.filter(
        (project) =>
          getProjectStatus(project).toLowerCase() === "completed"
      ).length,

      inProgress: projects.filter(
        (project) =>
          getProjectStatus(project).toLowerCase() === "in progress"
      ).length,

      notStarted: projects.filter(
        (project) =>
          ["not started", "todo", "to do"].includes(
            getProjectStatus(project).toLowerCase()
          )
      ).length,
    };
  }, [projects]);

  // ================= LOADING =================

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <LoaderCircle
            size={35}
            className="mx-auto animate-spin text-violet-600"
          />

          <p className="mt-3 text-sm text-gray-500">
            Loading projects...
          </p>
        </div>
      </div>
    );
  }

  // ================= ERROR =================

  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="max-w-sm text-center">
          <AlertCircle
            size={35}
            className="mx-auto text-red-500"
          />

          <p className="mt-3 text-sm text-gray-600">
            {error}
          </p>

          <button
            onClick={fetchProjects}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-700"
          >
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      </div>
    );
  }

  // ================= UI =================

  return (
    <div className="min-h-full bg-[#f8f9fc] p-5 text-gray-800 md:p-7">

      {/* HEADER */}

      <div className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-center">

        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-violet-600">
            Workspace
          </p>

          <h1 className="text-2xl font-bold text-gray-900">
            Projects
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage and track your organization projects.
          </p>
        </div>

        <button
          onClick={fetchProjects}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium hover:bg-gray-50"
        >
          <RefreshCw size={15} />
          Refresh
        </button>

      </div>

      {/* STATISTICS */}

      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          icon={<FolderKanban size={22} />}
          value={statistics.total}
          title="Total Projects"
          subtitle="All organization projects"
          color="bg-purple-100 text-purple-600"
        />

        <StatCard
          icon={<CheckCircle2 size={22} />}
          value={statistics.completed}
          title="Completed"
          subtitle="Successfully completed"
          color="bg-green-100 text-green-600"
        />

        <StatCard
          icon={<Clock3 size={22} />}
          value={statistics.inProgress}
          title="In Progress"
          subtitle="Currently active"
          color="bg-blue-100 text-blue-600"
        />

        <StatCard
          icon={<ListTodo size={22} />}
          value={statistics.notStarted}
          title="Not Started"
          subtitle="Waiting to begin"
          color="bg-amber-100 text-amber-600"
        />

      </div>

      {/* SEARCH AND FILTER */}

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

        <div className="relative w-full sm:max-w-sm">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            placeholder="Search projects..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-violet-400"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-400"
        >
          <option value="All">All Status</option>
          <option value="Not Started">Not Started</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="On Hold">On Hold</option>
        </select>

      </div>

      {/* PROJECT COUNT */}

      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-800">
          All Projects ({filteredProjects.length})
        </h2>
      </div>

      {/* PROJECT CARDS */}

      {filteredProjects.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">

          {filteredProjects.map((project) => {
            const status = getProjectStatus(project);
            const progress = getProjectProgress(project);

            return (
              <div
                key={project._id}
                onClick={() => handleProjectClick(project._id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleProjectClick(project._id);
                  }
                }}
                role="button"
                tabIndex={0}
                className="group cursor-pointer rounded-2xl border border-gray-200 bg-white p-5 transition duration-200 hover:-translate-y-1 hover:border-violet-200 hover:shadow-lg"
              >

                {/* CARD HEADER */}

                <div className="mb-5 flex items-start justify-between">

                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-100 text-purple-600">
                    <FolderKanban size={21} />
                  </div>

                  <ArrowUpRight
                    size={19}
                    className="text-gray-400 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-violet-600"
                  />

                </div>

                {/* PROJECT INFORMATION */}

                <div className="mb-4">

                  <h3 className="truncate text-base font-semibold text-gray-900 group-hover:text-violet-700">
                    {project.name || "Untitled Project"}
                  </h3>

                  <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-gray-500">
                    {project.description ||
                      "No project description available."}
                  </p>

                </div>

                {/* STATUS */}

                <div className="mb-5">
                  <span
                    className={`rounded-md px-3 py-1.5 text-[10px] font-semibold ${getStatusColor(status)}`}
                  >
                    {status}
                  </span>
                </div>

                {/* PROGRESS */}

                <div className="mb-5">

                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs text-gray-500">
                      Progress
                    </span>

                    <span className="text-xs font-semibold text-gray-700">
                      {progress}%
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className="h-full rounded-full bg-violet-600 transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                </div>

                {/* CARD FOOTER */}

                <div className="flex items-center justify-between border-t border-gray-100 pt-4">

                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <CalendarDays size={15} />

                    <span>
                      {formatDate(project.dueDate)}
                    </span>
                  </div>

                  <span className="text-xs font-medium text-violet-600">
                    View Details
                  </span>

                </div>

              </div>
            );
          })}

        </div>
      ) : (
        /* EMPTY STATE */

        <div className="rounded-xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center">

          <FolderKanban
            size={40}
            className="mx-auto text-gray-300"
          />

          <h3 className="mt-4 font-semibold text-gray-800">
            {projects.length === 0
              ? "No projects found"
              : "No matching projects"}
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            {projects.length === 0
              ? "Projects created in your organization will appear here."
              : "Try changing your search or status filter."}
          </p>

          {(searchTerm || statusFilter !== "All") && (
            <button
              onClick={() => {
                setSearchTerm("");
                setStatusFilter("All");
              }}
              className="mt-4 text-sm font-medium text-violet-600 hover:text-violet-700"
            >
              Clear filters
            </button>
          )}

        </div>
      )}

    </div>
  );
};

export default Projects;
