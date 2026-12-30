import React, { useCallback, useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import StatCard from "../Components/StatCard";
import CreateProjectModal from "../../Modals/CreateProjectModal";
import { LeaderOverviewSkeleton } from "../../../ResuableComponents/DashboardSkeleton/DashboardSkeleton";

import {
  Users,
  FolderKanban,
  ListTodo,
  CheckCircle,
  AlertTriangle,
  Sparkles,
  UserPlus,
  Plus,
  ArrowRight,
  Check,
  AlertCircle,
} from "lucide-react";

import {
  getLeaderOrganization,
  getLeaderDashboardStats,
} from "../../../Services/LeaderServices";

const LOADING_DURATION = 1000;

// ================= GETTING STARTED CARD =================

const StepCard = ({ number, title, description, completed }) => (
  <div
    className={`min-h-30 rounded-[18px] border p-4 sm:rounded-[22px] sm:p-5 ${
      completed
        ? "border-emerald-200 bg-emerald-50/60"
        : "border-slate-200 bg-white"
    }`}
  >
    <div className="flex items-center gap-3">
      <div
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
          completed
            ? "bg-emerald-600 text-white"
            : "border border-slate-300 text-slate-400"
        }`}
      >
        {completed ? (
          <Check size={15} />
        ) : (
          <span className="text-xs">{number}</span>
        )}
      </div>

      <h3 className="text-xs font-semibold leading-relaxed text-slate-800 sm:text-sm">
        {title}
      </h3>
    </div>

    <p className="ml-9 mt-2 text-xs leading-relaxed text-slate-400">
      {description}
    </p>

    {!completed && (
      <button
        type="button"
        className="ml-9 mt-4 text-xs font-semibold text-purple-600 hover:text-purple-800"
      >
        Start now →
      </button>
    )}
  </div>
);

// ================= HELPER FUNCTIONS =================

const unwrapResponse = (response) => {
  return response?.data ?? response ?? {};
};

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

// ================= LEADER DASHBOARD =================

const Overview = () => {
  const {
    orgId,
    organization: layoutOrganization,
    organizationName: layoutOrganizationName,
  } = useOutletContext();

  const [organization, setOrganization] = useState(null);
  const [dashboard, setDashboard] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [mode, setMode] = useState("New team");

  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [creatingProject, setCreatingProject] = useState(false);

  const loadingTimeoutRef = useRef(null);

  // ================= FETCH DASHBOARD DATA =================

  const fetchDashboard = useCallback(async () => {
    if (loadingTimeoutRef.current) {
      clearTimeout(loadingTimeoutRef.current);
      loadingTimeoutRef.current = null;
    }

    if (!orgId) {
      setError("Organization ID is missing from the workspace context.");
      setLoading(false);
      return;
    }

    const startTime = Date.now();

    try {
      setLoading(true);
      setError("");

      const [orgResponse, statsResponse] = await Promise.all([
        getLeaderOrganization(orgId),
        getLeaderDashboardStats(orgId),
      ]);

      const orgData = unwrapResponse(orgResponse);
      const dashboardResponse = unwrapResponse(statsResponse);
      const dashboardData = dashboardResponse.data ?? dashboardResponse;

      setOrganization(
        orgData.organization ||
          dashboardData.organization ||
          orgData ||
          layoutOrganization
      );

      setDashboard({
        teamMembers: dashboardData.stats?.totalMembers ?? 0,
        activeProjects: dashboardData.stats?.totalProjects ?? 0,
        totalTasks: dashboardData.stats?.totalTasks ?? 0,
        completedTasks: dashboardData.stats?.completedTasks ?? 0,
        overdueTasks: dashboardData.stats?.overdueTasks ?? 0,
        productivity: dashboardData.stats?.productivity ?? 0,
        activities: dashboardData.activities ?? [],
        onboarding: dashboardData.onboarding ?? {},
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load dashboard information."
      );
    } finally {
      const elapsedTime = Date.now() - startTime;
      const remainingTime = Math.max(0, LOADING_DURATION - elapsedTime);

      loadingTimeoutRef.current = setTimeout(() => {
        setLoading(false);
        loadingTimeoutRef.current = null;
      }, remainingTime);
    }
  }, [orgId, layoutOrganization]);

  useEffect(() => {
    fetchDashboard();

    return () => {
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
        loadingTimeoutRef.current = null;
      }
    };
  }, [fetchDashboard]);

  // ================= LOADING STATE =================

  if (loading) {
    return <LeaderOverviewSkeleton cards={5} />;
  }

  // ================= ERROR STATE =================

  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-md text-center">
          <AlertCircle size={35} className="mx-auto text-red-500" />
          <p className="mt-4 wrap-break-word text-sm text-slate-700">
            {error}
          </p>
          <button
            type="button"
            onClick={fetchDashboard}
            className="mt-5 rounded-lg bg-purple-600 px-5 py-2.5 text-sm text-white hover:bg-purple-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // ================= DYNAMIC VALUES =================

  const teamMembers = dashboard?.teamMembers ?? 0;
  const activeProjects = dashboard?.activeProjects ?? 0;
  const totalTasks = dashboard?.totalTasks ?? 0;
  const completedTasks = dashboard?.completedTasks ?? 0;
  const overdueTasks = dashboard?.overdueTasks ?? 0;

  const organizationName =
    organization?.name ||
    organization?.organizationName ||
    layoutOrganizationName ||
    "Your Organization";

  const inviteCode =
    organization?.inviteCode ||
    organization?.organizationCode ||
    dashboard?.inviteCode ||
    "Not available";

  const createdAt = organization?.createdAt || dashboard?.createdAt;

  // ================= ONBOARDING =================

  const onboarding = dashboard?.onboarding || {};

  const steps = [
    {
      number: 1,
      title: "Team successfully created",
      description: "Your workspace is live.",
      completed: onboarding.teamCreated ?? !!organization?._id,
    },
    {
      number: 2,
      title: "Invite team members",
      description: "Share your unique code.",
      completed: onboarding.membersInvited ?? teamMembers > 1,
    },
    {
      number: 3,
      title: "Create your first project",
      description: "Define goals and timelines.",
      completed: onboarding.projectCreated ?? activeProjects > 0,
    },
    {
      number: 4,
      title: "Assign tasks",
      description: "Give everyone clear ownership.",
      completed: onboarding.tasksAssigned ?? totalTasks > 0,
    },
  ];

  const completedSteps = steps.filter((step) => step.completed).length;
  const progress = Math.round((completedSteps / steps.length) * 100);

  // ================= STATISTICS =================

  const stats = [
    {
      icon: Users,
      value: teamMembers,
      title: "Team Members",
      subtitle: "Total members",
      color: "bg-purple-100 text-purple-600",
    },
    {
      icon: FolderKanban,
      value: activeProjects,
      title: "Active Projects",
      subtitle: "Currently active",
      color: "bg-blue-100 text-blue-600",
    },
    {
      icon: ListTodo,
      value: totalTasks,
      title: "Total Tasks",
      subtitle: "Across all projects",
      color: "bg-orange-100 text-orange-600",
    },
    {
      icon: CheckCircle,
      value: completedTasks,
      title: "Completed Tasks",
      subtitle: "Successfully completed",
      color: "bg-emerald-100 text-emerald-600",
    },
    {
      icon: AlertTriangle,
      value: overdueTasks,
      title: "Overdue Tasks",
      subtitle: "Tasks past due date",
      color: "bg-rose-100 text-rose-600",
    },
  ];

  const handleOpenProjectModal = () => setIsProjectModalOpen(true);
  const handleCloseProjectModal = () => setIsProjectModalOpen(false);

  // ================= UI =================

  return (
    <div className="min-h-full w-full overflow-x-hidden bg-[#F7F8FC] px-4 py-4">
      <main className="min-h-full w-full">
        <div className="w-full p-4 sm:p-5 md:p-6 lg:p-8">
          {/* WELCOME SECTION */}
          <section className="mb-6 flex flex-col gap-5 sm:mb-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0 flex-1">
              <p className="mb-3 text-[10px] font-bold tracking-[2px] text-purple-600 sm:mb-5 sm:text-[11px] sm:tracking-[3px]">
                ● TEAM LEADER WORKSPACE
              </p>

              <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
                Welcome to your team workspace!
              </h1>

              <p className="mt-3 max-w-2xl text-xs leading-relaxed text-slate-500 sm:mt-4 sm:text-sm">
                Your team is ready. Invite your members, create projects and
                start organizing your work.
              </p>
            </div>

            {/* ACTION BUTTONS */}
            <div className="flex w-full flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center lg:w-auto lg:shrink-0">
              <div className="flex w-full rounded-xl border border-slate-200 bg-white p-1 sm:w-auto">
                {["New team", "With data"].map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setMode(item)}
                    className={`flex-1 rounded-xl px-3 py-3 text-xs font-semibold transition sm:flex-none sm:px-4 ${
                      mode === item
                        ? "bg-slate-900 text-white"
                        : "text-slate-500 hover:bg-slate-50"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-800 transition hover:bg-slate-50 sm:px-5 sm:text-sm"
                >
                  <UserPlus size={17} />
                  Invite Members
                </button>

                <button
                  type="button"
                  onClick={handleOpenProjectModal}
                  className="flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-4 py-3 text-xs font-semibold text-white shadow-lg shadow-purple-200 transition hover:bg-purple-700 sm:px-5 sm:text-sm"
                >
                  <Plus size={18} />
                  Create Project
                </button>
              </div>
            </div>
          </section>

          {/* WORKSPACE BANNER */}
          <section className="mb-6 flex flex-col gap-5 rounded-[18px] border border-purple-200 bg-purple-50 p-4 sm:rounded-[22px] sm:p-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 items-start gap-3 sm:gap-5">
              <div className="shrink-0 rounded-full bg-purple-600 p-3 text-white sm:p-4">
                <Sparkles size={21} className="sm:h-6 sm:w-6" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                  <h2 className="wrap-break-word text-sm font-bold leading-relaxed text-slate-900 sm:text-base">
                    {organizationName} is ready for its collaborators
                  </h2>

                  <span className="rounded-full bg-purple-100 px-3 py-1.5 text-[10px] font-bold text-purple-700 sm:py-2 sm:text-xs">
                    Team Leader
                  </span>
                </div>

                <p className="mt-2 wrap-break-word text-xs leading-relaxed text-slate-500 sm:mt-3">
                  Created {formatDate(createdAt)} · Invite your team with code{" "}
                  <span className="font-bold text-purple-700">
                    {inviteCode}
                  </span>
                </p>
              </div>
            </div>

            <button
              type="button"
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-purple-600 px-5 py-3.5 text-xs font-semibold text-white shadow-lg shadow-purple-200 transition hover:bg-purple-700 sm:w-auto sm:px-6 sm:py-4 sm:text-sm"
            >
              Invite your first member
              <ArrowRight size={18} />
            </button>
          </section>

          {/* STATISTICS CARDS */}
          <section className="mb-6 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:gap-4 xl:grid-cols-5">
            {stats.map((stat) => (
              <StatCard key={stat.title} {...stat} />
            ))}
          </section>

          {/* GETTING STARTED */}
          <section className="rounded-[18px] border border-slate-200 bg-white p-4 sm:rounded-[22px] sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                  Getting started
                </h2>
                <p className="mt-2 text-xs text-slate-500 sm:text-sm">
                  {completedSteps} of 4 steps complete
                </p>
              </div>

              <span className="shrink-0 text-xs font-bold text-purple-600 sm:text-sm">
                {progress}%
              </span>
            </div>

            <div className="mb-6 mt-5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-purple-600 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {steps.map((step) => (
                <StepCard key={step.number} {...step} />
              ))}
            </div>
          </section>
        </div>

        <CreateProjectModal
          isOpen={isProjectModalOpen}
          onClose={handleCloseProjectModal}
          onSubmit={async (projectData) => {
            setCreatingProject(true);
            try {
              // Hook up your create project API call here.
            } finally {
              setCreatingProject(false);
            }
          }}
          loading={creatingProject}
        />
      </main>
    </div>
  );
};

export default Overview;