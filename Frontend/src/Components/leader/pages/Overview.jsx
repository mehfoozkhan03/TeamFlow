
import React, { useEffect, useState } from "react";

import { useOutletContext  } from "react-router-dom";
import StatCard from "../Components/StatCard";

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
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import {
  getLeaderOrganization,
  getLeaderDashboardStats,
} from "../../../Services/LeaderServices";



// ================= GETTING STARTED CARD =================
const StepCard = ({ number, title, description, completed }) => (
  <div
    className={`min-h-[120px] rounded-[22px] border p-5 ${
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

      <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
    </div>

    <p className="ml-9 mt-2 text-xs text-slate-400">{description}</p>

    {!completed && (
      <button className="ml-9 mt-4 text-xs font-semibold text-purple-600 hover:text-purple-800">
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
  const {orgId,teamId,organization: layoutOrganization,team,organizationName: layoutOrganizationName,teamName,leaderUser,} = useOutletContext();
  const [organization, setOrganization] = useState(null);
  const [dashboard, setDashboard] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [mode, setMode] = useState("New team");

  // ================= FETCH DASHBOARD DATA =================
  
const fetchDashboard = async () => {
  if (!orgId) {
    setError("Organization ID is missing from the workspace context.");
    setLoading(false);
    return;
  }

  try {
    setLoading(true);
    setError("");

    const [orgResponse, statsResponse] = await Promise.all([
      getLeaderOrganization(orgId),
      getLeaderDashboardStats(orgId),
    ]);

    console.log("Organization API:", orgResponse);
    console.log("Dashboard API:", statsResponse);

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
    console.error("Leader Dashboard Error:", err);

    setError(
      err.response?.data?.message ||
      "Unable to load dashboard information."
    );
  } finally {
    setLoading(false);
  }
};


useEffect(() => {
  fetchDashboard();
}, [orgId]);

  // ================= LOADING STATE =================
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <LoaderCircle
            size={35}
            className="mx-auto animate-spin text-purple-600"
          />
          <p className="mt-4 text-sm text-slate-500">
            Loading leader dashboard...
          </p>
        </div>
      </div>
    );
  }

  // ================= ERROR STATE =================
  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <AlertCircle
            size={35}
            className="mx-auto text-red-500"
          />

          <p className="mt-4 text-sm text-slate-700">{error}</p>

          <button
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

  const createdAt =
    organization?.createdAt || dashboard?.createdAt;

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
      completed:
        onboarding.membersInvited ?? teamMembers > 1,
    },
    {
      number: 3,
      title: "Create your first project",
      description: "Define goals and timelines.",
      completed:
        onboarding.projectCreated ?? activeProjects > 0,
    },
    {
      number: 4,
      title: "Assign tasks",
      description: "Give everyone clear ownership.",
      completed:
        onboarding.tasksAssigned ?? totalTasks > 0,
    },
  ];

  const completedSteps = steps.filter(
    (step) => step.completed
  ).length;

  const progress = Math.round(
    (completedSteps / steps.length) * 100
  );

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

  // ================= UI =================

  return (
    <div className="min-h-full w-full bg-[#F7F8FC]">
      <main className="min-h-full overflow-y-auto">
        <div className="min-h-full p-5 sm:p-6 lg:p-8">

          {/* WELCOME SECTION */}
          <section className="mb-8 flex flex-wrap items-center justify-between gap-6">
            <div>
              <p className="mb-5 text-[11px] font-bold tracking-[3px] text-purple-600">
                ● TEAM LEADER WORKSPACE
              </p>

              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 lg:text-4xl">
                Welcome to your team workspace!
              </h1>

              <p className="mt-4 text-sm text-slate-500">
                Your team is ready. Invite your members, create projects
                and start organizing your work.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex rounded-xl border border-slate-200 bg-white p-1">
                {["New team", "With data"].map((item) => (
                  <button
                    key={item}
                    onClick={() => setMode(item)}
                    className={`rounded-xl px-4 py-3 text-xs font-semibold transition ${
                      mode === item
                        ? "bg-slate-900 text-white"
                        : "text-slate-500 hover:bg-slate-50"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                <UserPlus size={18} />
                Invite Members
              </button>

              <button
                type="button"
                className="flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-200 hover:bg-purple-700"
              >
                <Plus size={19} />
                Create Project
              </button>
            </div>
          </section>

          {/* WORKSPACE BANNER */}
          <section className="mb-6 flex flex-wrap items-center justify-between gap-5 rounded-[22px] border border-purple-200 bg-purple-50 p-6">
            <div className="flex items-center gap-5">
              <div className="rounded-full bg-purple-600 p-4 text-white">
                <Sparkles size={24} />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="font-bold text-slate-900">
                    {organizationName} is ready for its collaborators
                  </h2>

                  <span className="rounded-full bg-purple-100 px-3 py-2 text-xs font-bold text-purple-700">
                    Team Leader
                  </span>
                </div>

                <p className="mt-3 text-xs text-slate-500">
                  Created {formatDate(createdAt)} · Invite your team
                  with code{" "}
                  <span className="font-bold text-purple-700">
                    {inviteCode}
                  </span>
                </p>
              </div>
            </div>

            <button
              type="button"
              className="flex items-center gap-3 rounded-xl bg-purple-600 px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-purple-200 hover:bg-purple-700"
            >
              Invite your first member
              <ArrowRight size={19} />
            </button>
          </section>

          {/* STATISTICS CARDS */}
          <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {stats.map((stat) => (
              <StatCard key={stat.title} {...stat} />
            ))}
          </section>

          {/* GETTING STARTED */}
          <section className="rounded-[22px] border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Getting started
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  {completedSteps} of 4 steps complete
                </p>
              </div>

              <span className="text-xs font-bold text-purple-600">
                {progress}%
              </span>
            </div>

            <div className="mb-6 mt-5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-purple-600 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
              {steps.map((step) => (
                <StepCard key={step.number} {...step} />
              ))}
            </div>
          </section>

        </div>
      </main>
    </div>
  );
};

export default Overview;
