
import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  BarChart3,
  TrendingUp,
  FolderKanban,
  CheckCircle,
  Users,
  RefreshCw,
} from "lucide-react";

import PageHeader from "../Components/PageHeader";
import StatCard from "../Components/StatCard";

import {
  getOwnerProjects,
  getOwnerTasks,
  getOwnerMembers,
} from "../../../Services/OwnerServices";

export const Reports = () => {
  const { organizationId } = useOutletContext();

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch organization analytics data
  const fetchReports = async () => {
    try {
      setLoading(true);
      setError("");

      const [projectResponse, taskResponse, memberResponse] =
        await Promise.all([
          getOwnerProjects(organizationId),
          getOwnerTasks(organizationId),
          getOwnerMembers(organizationId),
        ]);

      setProjects(projectResponse?.data || []);
      setTasks(taskResponse?.tasks || []);
      setMembers(memberResponse?.data || []);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to fetch organization reports"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (organizationId) {
      fetchReports();
    }
  }, [organizationId]);

  // ================= STATISTICS =================

  const totalProjects = projects.length;
  const totalTasks = tasks.length;

  const completedProjects = projects.filter(
    (project) => project.status === "completed"
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === "done"
  ).length;

  const activeMembers = members.filter(
    (member) => member.status === "active"
  ).length;

  const projectCompletion = totalProjects
    ? Math.round((completedProjects / totalProjects) * 100)
    : 0;

  const taskCompletion = totalTasks
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;

  // Average completion rate across members with assigned tasks
  const memberRates = members
    .map((member) => {
      const userId = member.user?._id || member.user;

      const assignedTasks = tasks.filter((task) =>
        task.assignees?.some((assignee) => {
          const assigneeId = assignee?._id || assignee;
          return String(assigneeId) === String(userId);
        })
      );

      if (!assignedTasks.length) return null;

      const completed = assignedTasks.filter(
        (task) => task.status === "done"
      ).length;

      return (completed / assignedTasks.length) * 100;
    })
    .filter((rate) => rate !== null);

  const teamProductivity = memberRates.length
    ? Math.round(
        memberRates.reduce((total, rate) => total + rate, 0) /
          memberRates.length
      )
    : 0;

  // ================= PROJECT PERFORMANCE =================

  const projectPerformance = projects.map((project) => {
    const projectTasks = tasks.filter((task) => {
      const projectId = task.project?._id || task.project;

      return String(projectId) === String(project._id);
    });

    const completed = projectTasks.filter(
      (task) => task.status === "done"
    ).length;

    const progress = projectTasks.length
      ? Math.round((completed / projectTasks.length) * 100)
      : project.status === "completed"
        ? 100
        : 0;

    return {
      id: project._id,
      name: project.name,
      progress,
    };
  });

  // ================= TEAM PRODUCTIVITY =================

  const teamPerformance = members
    .map((member) => {
      const userId = member.user?._id || member.user;

      const assignedTasks = tasks.filter((task) =>
        task.assignees?.some((assignee) => {
          const assigneeId = assignee?._id || assignee;
          return String(assigneeId) === String(userId);
        })
      );

      const completed = assignedTasks.filter(
        (task) => task.status === "done"
      ).length;

      const productivity = assignedTasks.length
        ? Math.round((completed / assignedTasks.length) * 100)
        : 0;

      return {
        id: member._id,
        name: member.user?.name || "Unknown Member",
        totalTasks: assignedTasks.length,
        productivity,
      };
    })
    .filter((member) => member.totalTasks > 0)
    .sort((a, b) => b.productivity - a.productivity)
    .slice(0, 5);

  return (
    <div className="px-4 py-4">
      <PageHeader
        title="Reports & Analytics"
        description="Analyze organization performance and productivity."
      />

      {/* Refresh and Error */}
      <div className="mb-5 flex justify-end">
        <button
          onClick={fetchReports}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Project Completion"
          value={loading ? "..." : `${projectCompletion}%`}
          icon={FolderKanban}
        />

        <StatCard
          title="Task Completion"
          value={loading ? "..." : `${taskCompletion}%`}
          icon={CheckCircle}
        />

        <StatCard
          title="Team Productivity"
          value={loading ? "..." : `${teamProductivity}%`}
          icon={TrendingUp}
        />

        <StatCard
          title="Active Members"
          value={loading ? "..." : activeMembers}
          icon={Users}
        />
      </div>

      {/* Analytics Charts */}
      <div className="mt-7 grid gap-6 lg:grid-cols-2">

        {/* Project Performance */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2">
            <BarChart3 size={20} className="text-purple-600" />
            <h2 className="font-bold text-slate-900">
              Project Performance
            </h2>
          </div>

          {loading ? (
            <p className="mt-6 text-sm text-slate-500">
              Loading project performance...
            </p>
          ) : projectPerformance.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">
              No project data available.
            </p>
          ) : (
            <div className="mt-6 space-y-5">
              {projectPerformance.map((project) => (
                <div key={project.id}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="truncate text-sm font-medium text-slate-700">
                      {project.name}
                    </span>

                    <span className="text-sm font-semibold text-slate-600">
                      {project.progress}%
                    </span>
                  </div>

                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-purple-600 transition-all"
                      style={{
                        width: `${project.progress}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Team Productivity */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2">
            <TrendingUp size={20} className="text-purple-600" />
            <h2 className="font-bold text-slate-900">
              Team Productivity
            </h2>
          </div>

          {loading ? (
            <p className="mt-6 text-sm text-slate-500">
              Loading team productivity...
            </p>
          ) : teamPerformance.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">
              No assigned task data available.
            </p>
          ) : (
            <div className="mt-6 space-y-5">
              {teamPerformance.map((member) => (
                <div key={member.id}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-slate-700">
                        {member.name}
                      </p>
                      <p className="text-xs text-slate-400">
                        {member.totalTasks} assigned tasks
                      </p>
                    </div>

                    <span className="text-sm font-semibold text-slate-600">
                      {member.productivity}%
                    </span>
                  </div>

                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-purple-600 transition-all"
                      style={{
                        width: `${member.productivity}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
