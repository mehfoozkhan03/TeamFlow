
import { useEffect, useMemo, useState, useCallback } from "react";
import { useOutletContext } from "react-router-dom";

import {
  Search,
  MoreHorizontal,
  RefreshCw,
  Users,
  FolderKanban,
  UserRound,
} from "lucide-react";

import PageHeader from "../Components/PageHeader";
import StatusBadge from "../Components/StatusBadge";

import CreateProjectModal from "../../../Components/Modals/CreateProjectModal";

import {
  getOwnerProjects,
  createOwnerProject,
} from "../../../Services/OwnerServices";

export const Projects = () => {
  const { organizationId } = useOutletContext();

  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  // Fetch organization projects
  const fetchProjects = useCallback(async () => {
    if (!organizationId) {
      setError("Organization ID is missing.");
      setProjects([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await getOwnerProjects(organizationId);

      const projectList = Array.isArray(response)
        ? response
        : Array.isArray(response?.projects)
          ? response.projects
          : Array.isArray(response?.data?.projects)
            ? response.data.projects
            : Array.isArray(response?.data)
              ? response.data
              : [];

      setProjects(projectList);
    } catch (err) {
      console.error("Fetch Projects Error:", err);

      setError(
        err?.response?.data?.message ||
          err?.response?.data?.msg ||
          err?.message ||
          "Unable to fetch projects."
      );

      setProjects([]);
    } finally {
      setLoading(false);
    }
  }, [organizationId]);

  // Fetch when organization changes
  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  // Create project
  const handleCreateProject = async (projectData) => {
    if (!organizationId) {
      throw new Error("Organization ID is missing.");
    }

    try {
      setCreating(true);
      setError("");

      const response = await createOwnerProject(
        organizationId,
        projectData
      );

      console.log("Create Project Response:", response);

      setIsModalOpen(false);
      await fetchProjects();
    } catch (err) {
      console.error("Create Project Error:", err);

      setError(
        err?.response?.data?.message ||
          err?.response?.data?.msg ||
          err?.message ||
          "Unable to create project."
      );

      throw err;
    } finally {
      setCreating(false);
    }
  };

  // Search projects
  const filteredProjects = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

    if (!searchValue) return projects;

    return projects.filter((project) =>
      project.name?.toLowerCase().includes(searchValue)
    );
  }, [projects, search]);

  // Calculate project progress
  const getProgress = (project) => {
    if (typeof project.progress === "number") {
      return Math.min(100, Math.max(0, project.progress));
    }

    const tasks = Array.isArray(project.tasks)
      ? project.tasks
      : [];

    if (!tasks.length) return 0;

    const completed = tasks.filter(
      (task) => task.status === "done"
    ).length;

    return Math.round((completed / tasks.length) * 100);
  };

  return (
    <div className="mx-auto w-full min-w-0 max-w-full space-y-5 py-4 px-4">

      {/* Page Header */}
      <div className="w-full min-w-0">
        <PageHeader
          title="Projects"
          description="Manage and monitor all organization projects."
          action="Create Project"
          onAction={() => setIsModalOpen(true)}
        />
      </div>

      {/* Create Project Modal */}
      <CreateProjectModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateProject}
        loading={creating}
      />

      {/* Search and Refresh */}
      <div className="flex w-full min-w-0 items-center gap-2 sm:gap-3">

        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-3 sm:gap-3 sm:px-4">
          <Search
            size={18}
            className="shrink-0 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full min-w-0 appearance-none border-0 !border-none bg-transparent !bg-transparent p-0 text-sm text-white no-underline shadow-none outline-none ring-0 placeholder:text-slate-400 focus:!border-none focus:!bg-transparent focus:outline-none focus:ring-0 focus:shadow-none"
          />
        </div>

        <button
          type="button"
          onClick={fetchProjects}
          disabled={loading}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-700 text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
          title="Refresh projects"
        >
          <RefreshCw
            size={18}
            className={loading ? "animate-spin" : ""}
          />
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
          <span className="min-w-0 flex-1 break-words">
            {error}
          </span>

          <button
            type="button"
            onClick={fetchProjects}
            className="shrink-0 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-8 text-center text-sm text-slate-400">
          Loading projects...
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredProjects.length === 0 && (
        <div className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-10 text-center">
          <FolderKanban
            size={32}
            className="mx-auto mb-3 text-slate-500"
          />

          <p className="font-semibold text-white">
            {error
              ? "Unable to display projects."
              : search
                ? "No matching projects found."
                : "No projects found."}
          </p>

          <p className="mt-1 text-sm text-slate-400">
            {search
              ? "Try another search term."
              : "Create your first project to get started."}
          </p>
        </div>
      )}

      {/* Mobile Project Cards */}
      {!loading && filteredProjects.length > 0 && (
        <div className="grid w-full min-w-0 grid-cols-1 gap-4 md:hidden">

          {filteredProjects.map((project) => {
            const progress = getProgress(project);

            return (
              <article
                key={project._id}
                className="w-full min-w-0 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-sm"
              >

                {/* Card Header */}
                <div className="flex min-w-0 items-start justify-between gap-3 border-b border-slate-800 p-4">

                  <div className="min-w-0 flex-1">
                    <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-500">
                      Project
                    </p>

                    <h3 className="break-words text-base font-semibold text-white">
                      {project.name}
                    </h3>
                  </div>

                  <button
                    type="button"
                    aria-label={`Options for ${project.name}`}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-800 hover:text-white"
                  >
                    <MoreHorizontal size={21} />
                  </button>
                </div>

                {/* Project Information */}
                <div className="grid min-w-0 grid-cols-2 gap-x-3 gap-y-5 p-4">

                  {/* Team Leader */}
                  <div className="min-w-0">
                    <div className="mb-2 flex items-center gap-2 text-xs text-slate-500">
                      <UserRound size={14} className="shrink-0" />
                      <span>Team Leader</span>
                    </div>

                    <p className="break-words text-sm font-medium text-slate-200">
                      {project.owner?.name || "Not assigned"}
                    </p>
                  </div>

                  {/* Members */}
                  <div className="min-w-0">
                    <div className="mb-2 flex items-center gap-2 text-xs text-slate-500">
                      <Users size={14} className="shrink-0" />
                      <span>Members</span>
                    </div>

                    <p className="text-sm font-medium text-slate-200">
                      {project.members?.length || 0}
                    </p>
                  </div>

                  {/* Progress */}
                  <div className="col-span-2 min-w-0">
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <span className="text-xs text-slate-500">
                        Progress
                      </span>

                      <span className="shrink-0 text-xs font-semibold text-slate-300">
                        {progress}%
                      </span>
                    </div>

                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-700">
                      <div
                        className="h-full rounded-full bg-purple-600 transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="flex min-w-0 items-center justify-between gap-3 border-t border-slate-800 bg-slate-800/30 px-4 py-3">

                  <div className="min-w-0">
                    <p className="mb-1 text-xs text-slate-500">
                      Status
                    </p>

                    <StatusBadge status={project.status} />
                  </div>

                  <div className="min-w-0 text-right">
                    <p className="mb-1 text-xs text-slate-500">
                      Project ID
                    </p>

                    <span className="text-xs text-slate-400">
                      {String(project._id).slice(-6)}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Tablet and Desktop Table */}
      {!loading && filteredProjects.length > 0 && (
        <div className="hidden w-full min-w-0 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 md:block">

          <div className="w-full overflow-x-auto overscroll-x-contain">
            <table className="w-full min-w-[800px] border-collapse text-left">

              <thead className="border-b border-slate-800 bg-slate-800/50">
                <tr>
                  {[
                    "Project",
                    "Team Leader",
                    "Members",
                    "Progress",
                    "Status",
                    "Action",
                  ].map((header) => (
                    <th
                      key={header}
                      className="whitespace-nowrap px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-400"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800">
                {filteredProjects.map((project) => {
                  const progress = getProgress(project);

                  return (
                    <tr
                      key={project._id}
                      className="transition hover:bg-slate-800/40"
                    >
                      <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-white">
                        {project.name}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-300">
                        {project.owner?.name || "Not assigned"}
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-300">
                        {project.members?.length || 0}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-24 shrink-0 overflow-hidden rounded-full bg-slate-700">
                            <div
                              className="h-full rounded-full bg-purple-600"
                              style={{ width: `${progress}%` }}
                            />
                          </div>

                          <span className="whitespace-nowrap text-xs text-slate-400">
                            {progress}%
                          </span>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <StatusBadge status={project.status} />
                      </td>

                      <td className="px-5 py-4">
                        <button
                          type="button"
                          aria-label={`Options for ${project.name}`}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-700 hover:text-white"
                        >
                          <MoreHorizontal size={20} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Projects;
