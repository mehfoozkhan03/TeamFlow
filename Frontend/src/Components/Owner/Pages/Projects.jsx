
import { useEffect, useMemo, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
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
  const { orgId } = useParams();

  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  // Fetch organization projects
  const fetchProjects = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getOwnerProjects(orgId);

      setProjects(
        response?.data?.projects ||
        response?.data ||
        response?.projects ||
        []
      );
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to fetch projects"
      );
    } finally {
      setLoading(false);
    }
  }, [orgId]);

  // Fetch projects when organization changes
  useEffect(() => {
    if (orgId) {
      fetchProjects();
    }
  }, [orgId, fetchProjects]);

  // Create project
  const handleCreateProject = async (projectData) => {
    try {
      setCreating(true);

      await createOwnerProject(orgId, projectData);

      await fetchProjects();

    } catch (error) {
      throw error;
    } finally {
      setCreating(false);
    }
  };

  // Search projects
  const filteredProjects = useMemo(() => {
    return projects.filter((project) =>
      project.name?.toLowerCase().includes(search.toLowerCase())
    );
  }, [projects, search]);

  // Calculate project progress
  const getProgress = (project) => {
    if (typeof project.progress === "number") {
      return Math.min(100, Math.max(0, project.progress));
    }

    const tasks = project.tasks || [];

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
            className="w-full text-sm outline-none"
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
        <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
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
              {search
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
                    <div className="h-2 w-24 rounded-full bg-slate-100">
                      <div
                        className="h-2 rounded-full bg-purple-600"
                        style={{
                          width: `${progress}%`,
                        }}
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
