
import { useEffect, useMemo, useState, useCallback } from "react";
import { useOutletContext } from "react-router-dom";

import {
  Search,
  MoreHorizontal,
  RefreshCw,
} from "lucide-react";

import PageHeader from "../Components/PageHeader";
import TableWrapper from "../Components/TableWrapper";
import StatusBadge from "../Components/StatusBadge";

import CreateProjectModal from "../../../Components/Modals/CreateProjectModal";

import {
  getOwnerProjects,
  createOwnerProject,
} from "../../../Services/OwnerServices";

export const Projects = () => {
  console.log("PROJECTS COMPONENT MOUNTED");
  const { organizationId } = useOutletContext();
console.log("PROJECTS ORGANIZATION ID:", organizationId);
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  // Fetch organization projects
  const fetchProjects = useCallback(async () => {
    console.log("FETCH PROJECTS STARTED");
console.log("Organization ID:", organizationId);

const response = await getOwnerProjects(organizationId);

console.log("PROJECTS API RESPONSE:", response);
    if (!organizationId) {
      setError("Organization ID is missing.");
      setProjects([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      console.log("Fetching projects for organization:", organizationId);

      const response = await getOwnerProjects(organizationId);

      console.log("Owner Projects API Response:", response);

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

  // Fetch projects when organization changes
  useEffect(() => {
  console.log("PROJECTS COMPONENT MOUNTED");
  console.log("Outlet Context:", useOutletContext);
  console.log("Organization ID:", organizationId);

  if (!organizationId) {
    console.error("Organization ID is missing!");

    setError("Organization ID is missing.");
    setLoading(false);
    return;
  }

  fetchProjects();
}, [organizationId, fetchProjects]);

  // Create project
  const handleCreateProject = async (projectData) => {
    if (!organizationId) {
      throw new Error("Organization ID is missing.");
    }

    try {
      setCreating(true);
      setError("");

      console.log("Creating project for organization:", organizationId);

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
    <div>
      {/* Page Header */}
      <PageHeader
        title="Projects"
        description="Manage and monitor all organization projects."
        action="Create Project"
        onAction={() => setIsModalOpen(true)}
      />

      {/* Create Project Modal */}
      <CreateProjectModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateProject}
        loading={creating}
      />

      {/* Search and Refresh */}
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 sm:max-w-sm">
          <Search size={18} className="text-slate-400" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full min-w-0 appearance-none border-0 !bg-transparent p-0 text-sm text-white shadow-none outline-none placeholder:text-slate-400 focus:!bg-transparent focus:ring-0"
          />
        </div>

        <button
          onClick={fetchProjects}
          disabled={loading}
          className="rounded-lg border border-slate-200 p-3 hover:bg-slate-50 disabled:opacity-50"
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
        <div className="mb-4 flex items-center justify-between rounded-lg bg-red-50 p-3 text-sm text-red-600">
          <span>{error}</span>

          <button
            onClick={fetchProjects}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Projects Table */}
      <TableWrapper
        headers={[
          "Project",
          "Team Leader",
          "Members",
          "Progress",
          "Status",
          "Action",
        ]}
      >
        {loading ? (
          <tr>
            <td colSpan={6} className="px-5 py-8 text-center">
              Loading projects...
            </td>
          </tr>
        ) : filteredProjects.length === 0 ? (
          <tr>
            <td
              colSpan={6}
              className="px-5 py-8 text-center text-slate-500"
            >
              {error
                ? "Unable to display projects."
                : search
                  ? "No matching projects found."
                  : "No projects found."}
            </td>
          </tr>
        ) : (
          filteredProjects.map((project) => {
            const progress = getProgress(project);

            return (
              <tr key={project._id}>
                <td className="px-5 py-4 text-sm font-semibold text-slate-800">
                  {project.name}
                </td>

                <td className="px-5 py-4 text-sm text-slate-600">
                  {project.owner?.name || "Not assigned"}
                </td>

                <td className="px-5 py-4 text-sm text-slate-600">
                  {project.members?.length || 0}
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-2 rounded-full bg-purple-600"
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    <span className="text-xs text-slate-500">
                      {progress}%
                    </span>
                  </div>
                </td>

                <td className="px-5 py-4">
                  <StatusBadge status={project.status} />
                </td>

                <td className="px-5 py-4">
                  <button
                    aria-label={`Options for ${project.name}`}
                  >
                    <MoreHorizontal size={20} />
                  </button>
                </td>
              </tr>
            );
          })
        )}
      </TableWrapper>
    </div>
  );
};
