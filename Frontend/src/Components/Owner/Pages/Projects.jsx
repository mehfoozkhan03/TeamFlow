import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback,
} from "react";
import { useOutletContext } from "react-router-dom";

import {
  Search,
  MoreHorizontal,
  RefreshCw,
  Users,
  FolderKanban,
  UserRound,
} from "lucide-react";

import { useTheme } from "../../../Context/ThemeContext";

import PageHeader from "../Components/PageHeader";
import StatusBadge from "../Components/StatusBadge";

import CreateProjectModal from "../../../Components/Modals/CreateProjectModal";

import {
  getOwnerProjects,
  createOwnerProject,
} from "../../../Services/OwnerServices";

const LOADING_DURATION = 1000;

const ProjectsSkeleton = ({ cardStyle, isDark }) => {
  const bar = isDark ? "bg-slate-600/75" : "bg-slate-200/90";

  return (
    <div
      aria-busy="true"
      aria-label="Loading projects"
      className={`overflow-hidden rounded-2xl border ${cardStyle}`}
    >
      <div
        className={`hidden grid-cols-6 gap-4 border-b px-5 py-3.5 md:grid ${
          isDark
            ? "border-slate-700 bg-slate-800"
            : "border-slate-200 bg-slate-50"
        }`}
      >
        {[0, 1, 2, 3, 4, 5].map((col) => (
          <div key={col} className={`h-3.5 w-20 animate-pulse rounded ${bar}`} />
        ))}
      </div>

      <div className="space-y-4 p-5">
        {[0, 1, 2, 3].map((row) => (
          <div
            key={row}
            className={`flex items-center justify-between gap-4 border-b pb-4 last:border-b-0 last:pb-0 ${
              isDark ? "border-slate-700/70" : "border-slate-100"
            }`}
          >
            <div className="flex-1 space-y-2">
              <div className={`h-4 w-44 animate-pulse rounded ${bar}`} />
              <div className={`h-3 w-28 animate-pulse rounded ${bar}`} />
            </div>
            <div className={`hidden h-3 w-24 animate-pulse rounded sm:block ${bar}`} />
            <div className={`hidden h-2 w-24 animate-pulse rounded-full md:block ${bar}`} />
            <div className={`h-6 w-20 animate-pulse rounded-full ${bar}`} />
          </div>
        ))}
      </div>
    </div>
  );
};

export const Projects = () => {
  const { organizationId } = useOutletContext() || {};

  // GLOBAL THEME
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  const loadingTimeoutRef = useRef(null);
  const requestIdRef = useRef(0);

  // ================= THEME STYLES =================

  const pageStyle = isDark
    ? "bg-[#171923] text-slate-100"
    : "bg-[#f7f8fc] text-slate-900";

  const cardStyle = isDark
    ? "border-slate-700 bg-[#202433]"
    : "border-slate-200 bg-white";

  const headingStyle = isDark
    ? "text-slate-100"
    : "text-slate-900";

  const descriptionStyle = isDark
    ? "text-slate-400"
    : "text-slate-500";

  const inputContainerStyle = isDark
    ? "border-slate-700 bg-[#202433]"
    : "border-slate-200 bg-white";

  const inputStyle = isDark
    ? "text-white placeholder:text-slate-500"
    : "text-slate-900 placeholder:text-slate-400";

  const buttonStyle = isDark
    ? "border-slate-700 text-slate-300 hover:bg-slate-700"
    : "border-slate-200 text-slate-500 hover:bg-slate-100";

  const tableHeaderStyle = isDark
    ? "border-slate-700 bg-slate-800 text-slate-400"
    : "border-slate-200 bg-slate-50 text-slate-500";

  const tableRowStyle = isDark
    ? "divide-slate-700"
    : "divide-slate-200";

  useEffect(() => {
    return () => {
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
    };
  }, []);

  // ================= FETCH PROJECTS =================

  const fetchProjects = useCallback(
    async ({ isRefresh = false } = {}) => {
      const currentRequestId = ++requestIdRef.current;

      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
        loadingTimeoutRef.current = null;
      }

      if (!organizationId) {
        setError("Organization ID is missing.");
        setProjects([]);
        setLoading(false);
        setRefreshing(false);
        return;
      }

      const startTime = Date.now();

      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }
        setError("");

        const response = await getOwnerProjects(organizationId);

        if (currentRequestId !== requestIdRef.current) return;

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
        if (currentRequestId !== requestIdRef.current) return;

        console.error("Fetch Projects Error:", err);

        setError(
          err?.response?.data?.message ||
            err?.response?.data?.msg ||
            err?.message ||
            "Unable to fetch projects."
        );

        setProjects([]);
      } finally {
        if (currentRequestId !== requestIdRef.current) return;

        setRefreshing(false);

        if (!isRefresh) {
          const elapsedTime = Date.now() - startTime;
          const remainingTime = Math.max(0, LOADING_DURATION - elapsedTime);

          loadingTimeoutRef.current = setTimeout(() => {
            setLoading(false);
            loadingTimeoutRef.current = null;
          }, remainingTime);
        } else {
          setLoading(false);
        }
      }
    },
    [organizationId]
  );

  // ================= INITIAL FETCH =================

  useEffect(() => {
    fetchProjects({ isRefresh: false });
  }, [fetchProjects]);

  // ================= CREATE PROJECT =================

  const handleCreateProject = async (projectData) => {
    if (!organizationId) {
      throw new Error("Organization ID is missing.");
    }

    try {
      setCreating(true);
      setError("");

      await createOwnerProject(organizationId, projectData);

      setIsModalOpen(false);

      await fetchProjects({ isRefresh: true });
    } catch (err) {
      console.error("Create Project Error:", err);
      throw err;
    } finally {
      setCreating(false);
    }
  };

  // ================= SEARCH PROJECTS =================

  const filteredProjects = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

    if (!searchValue) return projects;

    return projects.filter((project) =>
      project.name?.toLowerCase().includes(searchValue)
    );
  }, [projects, search]);

  // ================= PROJECT PROGRESS =================

  const getProgress = (project) => {
    if (typeof project.progress === "number") {
      return Math.min(100, Math.max(0, project.progress));
    }

    const tasks = Array.isArray(project.tasks) ? project.tasks : [];

    if (!tasks.length) return 0;

    const completed = tasks.filter((task) => task.status === "done").length;

    return Math.round((completed / tasks.length) * 100);
  };

  // ================= UI =================

  return (
    <div
      className={`min-h-full w-full min-w-0 space-y-5 px-4 py-4 transition-colors duration-200 ${pageStyle}`}
    >
      {/* PAGE HEADER */}

      <PageHeader
  title="Projects"
  description="Manage and monitor all organization projects."
  action="Create Project"
  onAction={() => setIsModalOpen(true)}
  loading={loading}
/>

      {/* CREATE PROJECT MODAL */}

      <CreateProjectModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateProject}
        loading={creating}
      />

      {/* SEARCH AND REFRESH */}

      <div className="flex w-full min-w-0 items-center gap-3">
        <div
          className={`flex min-w-0 flex-1 items-center gap-3 rounded-xl border px-4 py-3 ${inputContainerStyle}`}
        >
          <Search size={18} className={descriptionStyle} />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className={`w-full min-w-0 bg-transparent text-sm outline-none ${inputStyle}`}
          />
        </div>

        <button
          type="button"
          onClick={() => fetchProjects({ isRefresh: true })}
          disabled={loading || refreshing}
          title="Refresh projects"
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition disabled:opacity-50 ${buttonStyle}`}
        >
          <RefreshCw
            size={18}
            className={loading || refreshing ? "animate-spin" : ""}
          />
        </button>
      </div>

      {/* ERROR */}

      {error && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 text-sm ${
            isDark
              ? "border-red-900 bg-red-950/40 text-red-300"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          <span>{error}</span>

          <button
            type="button"
            onClick={() => fetchProjects({ isRefresh: true })}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* LOADING */}

      {loading && <ProjectsSkeleton cardStyle={cardStyle} isDark={isDark} />}

      {/* EMPTY STATE */}

      {!loading && filteredProjects.length === 0 && (
        <div className={`rounded-2xl border px-4 py-10 text-center ${cardStyle}`}>
          <FolderKanban size={34} className="mx-auto mb-3 text-slate-400" />

          <h3 className={`font-semibold ${headingStyle}`}>
            {search ? "No matching projects found" : "No projects found"}
          </h3>

          <p className={`mt-1 text-sm ${descriptionStyle}`}>
            {search
              ? "Try another search term."
              : "Create your first project to get started."}
          </p>

          {!search && (
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="mt-5 rounded-lg bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-purple-700"
            >
              Create Project
            </button>
          )}
        </div>
      )}

      {/* MOBILE PROJECT CARDS */}

      {!loading && filteredProjects.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:hidden">
          {filteredProjects.map((project) => {
            const progress = getProgress(project);

            return (
              <article
                key={project._id}
                className={`overflow-hidden rounded-2xl border shadow-sm ${cardStyle}`}
              >
                <div
                  className={`flex items-start justify-between gap-3 border-b p-4 ${
                    isDark ? "border-slate-700" : "border-slate-200"
                  }`}
                >
                  <div className="min-w-0">
                    <p className={`mb-1 text-xs ${descriptionStyle}`}>
                      PROJECT
                    </p>

                    <h3 className={`break-words font-semibold ${headingStyle}`}>
                      {project.name || "Untitled Project"}
                    </h3>
                  </div>

                  <button
                    type="button"
                    aria-label="Project options"
                    className={`rounded-lg p-2 ${buttonStyle}`}
                  >
                    <MoreHorizontal size={20} />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-5 p-4">
                  <div>
                    <div
                      className={`mb-2 flex items-center gap-2 text-xs ${descriptionStyle}`}
                    >
                      <UserRound size={14} />
                      Team Leader
                    </div>

                    <p className={`text-sm font-medium ${headingStyle}`}>
                      {project.owner?.name || "Not assigned"}
                    </p>
                  </div>

                  <div>
                    <div
                      className={`mb-2 flex items-center gap-2 text-xs ${descriptionStyle}`}
                    >
                      <Users size={14} />
                      Members
                    </div>

                    <p className={`text-sm font-medium ${headingStyle}`}>
                      {project.members?.length || 0}
                    </p>
                  </div>

                  <div className="col-span-2">
                    <div className="mb-2 flex justify-between text-xs">
                      <span className={descriptionStyle}>Progress</span>
                      <span className={headingStyle}>{progress}%</span>
                    </div>

                    <div
                      className={`h-2 overflow-hidden rounded-full ${
                        isDark ? "bg-slate-700" : "bg-slate-100"
                      }`}
                    >
                      <div
                        className="h-full rounded-full bg-purple-600 transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div
                  className={`flex items-center justify-between border-t px-4 py-3 ${
                    isDark
                      ? "border-slate-700 bg-slate-800/50"
                      : "border-slate-200 bg-slate-50"
                  }`}
                >
                  <div>
                    <p className={`mb-1 text-xs ${descriptionStyle}`}>
                      Status
                    </p>
                    <StatusBadge status={project.status} />
                  </div>

                  <div className="text-right">
                    <p className={`mb-1 text-xs ${descriptionStyle}`}>
                      Project ID
                    </p>
                    <span className={`text-xs ${descriptionStyle}`}>
                      {String(project._id || "").slice(-6)}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* DESKTOP PROJECT TABLE */}

      {!loading && filteredProjects.length > 0 && (
        <div
          className={`hidden overflow-hidden rounded-2xl border shadow-sm md:block ${cardStyle}`}
        >
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[800px] border-collapse text-left">
              <thead className={`border-b ${tableHeaderStyle}`}>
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
                      className="whitespace-nowrap px-5 py-4 text-xs font-semibold uppercase tracking-wide"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className={`divide-y ${tableRowStyle}`}>
                {filteredProjects.map((project) => {
                  const progress = getProgress(project);

                  return (
                    <tr
                      key={project._id}
                      className={`transition-colors ${
                        isDark ? "hover:bg-slate-800/50" : "hover:bg-slate-50"
                      }`}
                    >
                      <td
                        className={`whitespace-nowrap px-5 py-4 text-sm font-semibold ${headingStyle}`}
                      >
                        {project.name || "Untitled Project"}
                      </td>

                      <td
                        className={`whitespace-nowrap px-5 py-4 text-sm ${descriptionStyle}`}
                      >
                        {project.owner?.name || "Not assigned"}
                      </td>

                      <td className={`px-5 py-4 text-sm ${descriptionStyle}`}>
                        {project.members?.length || 0}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <div
                            className={`h-2 w-24 overflow-hidden rounded-full ${
                              isDark ? "bg-slate-700" : "bg-slate-100"
                            }`}
                          >
                            <div
                              className="h-full rounded-full bg-purple-600"
                              style={{ width: `${progress}%` }}
                            />
                          </div>

                          <span className={`text-xs ${descriptionStyle}`}>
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
                          aria-label="Project options"
                          className={`rounded-lg p-2 transition ${buttonStyle}`}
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