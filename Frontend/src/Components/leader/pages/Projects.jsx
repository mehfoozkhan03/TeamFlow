import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";

import {
  FolderKanban,
  Search,
  CalendarDays,
  ArrowUpRight,
  RefreshCw,
  LoaderCircle,
  ListTodo,
  CheckCircle2,
  Clock3,
  Plus,
  X,
} from "lucide-react";

import { getLeaderProjects } from "../../../Services/LeaderServices";
import { ApiCall } from "../../../Api/ApiCall";
import { ProjectsSkeleton } from "../../../ResuableComponents/DashboardSkeleton/DashboardSkeleton";

const LOADING_DURATION = 1000;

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

  if (Number.isNaN(parsedDate.getTime())) return "Invalid date";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getProjectStatus = (project) => project.status || "Not Started";

const getStatusColor = (status) => {
  const normalized = status?.toLowerCase();

  if (normalized === "completed")
    return "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400";

  if (normalized === "in progress")
    return "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400";

  if (normalized === "on hold")
    return "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400";

  return "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300";
};

const getProjectProgress = (project) => {
  const value = Number(project.progress);

  return Number.isFinite(value)
    ? Math.min(100, Math.max(0, value))
    : 0;
};

// ================= PROJECT STAT CARD =================

const ProjectStatCard = ({ icon, value, title, subtitle, color }) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900">
    <div className="mb-5 flex items-start justify-between">
      <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${color} dark:bg-opacity-15`}>
        {icon}
      </div>
    </div>
    <p className="text-3xl font-bold text-slate-900 dark:text-white">{value}</p>
    <h3 className="mt-1 text-sm font-semibold text-slate-700 dark:text-slate-200">{title}</h3>
    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
  </div>
);

// ================= CREATE PROJECT MODAL =================

const CreateProjectModal = ({ isOpen, onClose, onSubmit, loading }) => {
  const [formData, setFormData] = useState({
    name: "",
    key: "",
    description: "",
    status: "planning",
    visibility: "organization",
    startDate: "",
    dueDate: "",
  });

  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setError("");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: name === "key" ? value.toUpperCase() : value,
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      setError("Project name is required.");
      return;
    }

    if (!formData.key.trim()) {
      setError("Project key is required.");
      return;
    }

    if (!/^[A-Z0-9_-]{1,12}$/.test(formData.key.trim())) {
      setError("Project key must contain up to 12 letters, numbers, _ or -.");
      return;
    }

    if (
      formData.startDate &&
      formData.dueDate &&
      formData.dueDate < formData.startDate
    ) {
      setError("Due date cannot be before start date.");
      return;
    }

    try {
      await onSubmit({
        ...formData,
        name: formData.name.trim(),
        key: formData.key.trim().toUpperCase(),
        startDate: formData.startDate || null,
        dueDate: formData.dueDate || null,
      });

      setFormData({
        name: "",
        key: "",
        description: "",
        status: "planning",
        visibility: "organization",
        startDate: "",
        dueDate: "",
      });
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Unable to create project."
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white text-slate-900 shadow-2xl dark:bg-slate-900 dark:text-slate-100">
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Create New Project
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Add a project to your organization workspace.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X size={21} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Project Name *
            </label>
            <input
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter project name"
              maxLength={180}
              required
              className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Project Key *
            </label>
            <input
              name="key"
              value={formData.key}
              onChange={handleChange}
              placeholder="Example: TEAM01"
              maxLength={12}
              required
              className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm uppercase text-slate-900 outline-none placeholder:text-slate-400 focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe your project..."
              rows={3}
              maxLength={10000}
              className="w-full resize-none rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="planning">Planning</option>
                <option value="active">Active</option>
                <option value="on_hold">On Hold</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Visibility
              </label>
              <select
                name="visibility"
                value={formData.visibility}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="organization">Organization</option>
                <option value="private">Private</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Start Date
              </label>
              <input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Due Date
              </label>
              <input
                type="date"
                name="dueDate"
                value={formData.dueDate}
                min={formData.startDate || undefined}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-4 dark:border-slate-700 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-lg border border-slate-200 px-5 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus size={17} />
                  Create Project
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ================= PROJECT LIST =================

const Projects = () => {
  const navigate = useNavigate();
  const { orgId } = useOutletContext();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);

  const loadingTimeoutRef = useRef(null);

  // ================= FETCH PROJECTS =================

  const fetchProjects = useCallback(async () => {
    if (loadingTimeoutRef.current) {
      clearTimeout(loadingTimeoutRef.current);
      loadingTimeoutRef.current = null;
    }

    if (!orgId) {
      setError("Organization ID is missing from workspace context.");
      setLoading(false);
      return;
    }

    const startTime = Date.now();

    try {
      setLoading(true);
      setError("");

      const response = await getLeaderProjects(orgId);
      setProjects(getProjectsFromResponse(response));
    } catch (err) {
      console.error("Get Leader Projects Error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load projects. Please try again."
      );
    } finally {
      const elapsedTime = Date.now() - startTime;
      const remainingTime = Math.max(0, LOADING_DURATION - elapsedTime);

      loadingTimeoutRef.current = setTimeout(() => {
        setLoading(false);
        loadingTimeoutRef.current = null;
      }, remainingTime);
    }
  }, [orgId]);

  useEffect(() => {
    fetchProjects();

    return () => {
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
        loadingTimeoutRef.current = null;
      }
    };
  }, [fetchProjects]);

  // ================= CREATE PROJECT =================

  const handleCreateProject = async (projectData) => {
    if (!orgId) {
      throw new Error("Organization ID is missing.");
    }

    try {
      setCreating(true);
      setError("");

      await ApiCall.post(
        `/organizations/${orgId}/projects`,
        projectData
      );

      setIsProjectModalOpen(false);
      await fetchProjects();
    } catch (err) {
      console.error("Create Project Error:", err);
      throw err;
    } finally {
      setCreating(false);
    }
  };

  // ================= FILTER PROJECTS =================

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

  const statistics = useMemo(() => ({
    total: projects.length,
    completed: projects.filter(
      (p) => getProjectStatus(p).toLowerCase() === "completed"
    ).length,
    inProgress: projects.filter(
      (p) => ["in progress", "active"].includes(
        getProjectStatus(p).toLowerCase()
      )
    ).length,
    notStarted: projects.filter(
      (p) => ["not started", "todo", "to do", "planning"].includes(
        getProjectStatus(p).toLowerCase()
      )
    ).length,
  }), [projects]);

  // ================= PROJECT NAVIGATION =================

  const handleProjectClick = (projectId) => {
    if (!projectId) return;
    navigate(`/leader/projects/${projectId}`);
  };

  // ================= LOADING =================

  if (loading) {
    return <ProjectsSkeleton />;
  }

  // ================= UI =================

  return (
    <div className="min-h-full w-full overflow-x-hidden bg-slate-50 px-4 py-4 text-slate-800 dark:bg-slate-950 dark:text-slate-100">
      <main className="w-full p-4 sm:p-5 md:p-7">
        {/* HEADER */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-400">
              Workspace
            </p>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Projects
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Manage and track your organization projects.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setIsProjectModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700"
            >
              <Plus size={18} />
              Create Project
            </button>

            <button
              type="button"
              onClick={fetchProjects}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 py-3 text-sm font-medium text-white hover:bg-slate-800 dark:border dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
            >
              <RefreshCw size={15} />
              Refresh
            </button>
          </div>
        </div>

        {/* CREATE PROJECT MODAL */}
        <CreateProjectModal
          isOpen={isProjectModalOpen}
          onClose={() => setIsProjectModalOpen(false)}
          onSubmit={handleCreateProject}
          loading={creating}
        />

        {/* STATISTICS */}
        <div className="mb-7 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-4">
          <ProjectStatCard
            icon={<FolderKanban size={22} />}
            value={statistics.total}
            title="Total Projects"
            subtitle="All organization projects"
            color="bg-purple-100 text-purple-600"
          />

          <ProjectStatCard
            icon={<CheckCircle2 size={22} />}
            value={statistics.completed}
            title="Completed"
            subtitle="Successfully completed"
            color="bg-green-100 text-green-600"
          />

          <ProjectStatCard
            icon={<Clock3 size={22} />}
            value={statistics.inProgress}
            title="In Progress"
            subtitle="Currently active"
            color="bg-blue-100 text-blue-600"
          />

          <ProjectStatCard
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
              className="w-full rounded-lg border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-violet-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none sm:w-auto dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="All">All Status</option>
            <option value="Not Started">Not Started</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="On Hold">On Hold</option>
            <option value="planning">Planning</option>
            <option value="active">Active</option>
          </select>
        </div>

        {/* ERROR */}
        {error && (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
            <span>{error}</span>
            <button onClick={fetchProjects} className="font-semibold">
              Retry
            </button>
          </div>
        )}

        {/* PROJECT COUNT */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            All Projects ({filteredProjects.length})
          </h2>
        </div>

        {/* PROJECT CARDS */}
        {filteredProjects.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredProjects.map((project) => {
              const status = getProjectStatus(project);
              const progress = getProjectProgress(project);

              return (
                <div
                  key={project._id}
                  onClick={() => handleProjectClick(project._id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleProjectClick(project._id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  className="group flex cursor-pointer flex-col rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:border-violet-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-violet-700"
                >
                  <div className="mb-5 flex items-start justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100 text-purple-600">
                      <FolderKanban size={22} />
                    </div>
                    <ArrowUpRight
                      size={19}
                      className="text-gray-400 transition group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-violet-600"
                    />
                  </div>

                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                    {project.name || "Untitled Project"}
                  </h3>

                  <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-slate-500 dark:text-slate-400">
                    {project.description || "No project description available."}
                  </p>

                  <div className="my-4">
                    <span className={`inline-flex rounded-md px-3 py-1.5 text-xs font-semibold ${getStatusColor(status)}`}>
                      {status}
                    </span>
                  </div>

                  <div className="mb-5">
                    <div className="mb-2 flex justify-between text-xs">
                      <span className="text-slate-500 dark:text-slate-400">Progress</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        {progress}%
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-violet-600 transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-auto flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-700">
                    <span className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <CalendarDays size={15} />
                      {formatDate(project.dueDate)}
                    </span>

                    <span className="text-xs font-medium text-violet-600">
                      View Details
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center dark:border-slate-700 dark:bg-slate-900">
            <FolderKanban
              size={40}
              className="mx-auto text-slate-300 dark:text-slate-600"
            />
            <h3 className="mt-4 text-sm font-semibold text-slate-800 dark:text-slate-200">
              {projects.length === 0
                ? "No projects found"
                : "No matching projects"}
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
              {projects.length === 0
                ? "Create your first project to get started."
                : "Try changing your search or status filter."}
            </p>
            {projects.length === 0 && (
              <button
                type="button"
                onClick={() => setIsProjectModalOpen(true)}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700"
              >
                <Plus size={17} />
                Create First Project
              </button>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default Projects;