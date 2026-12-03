
import React, { useState } from "react";
import {
  Users,
  FolderKanban,
  ListTodo,
  CheckCircle,
  AlertTriangle,
  MoreHorizontal,
  Sparkles,
  UserPlus,
  Plus,
  ArrowRight,
  Check,
} from "lucide-react";

// Reusable Components
import { Sidebar } from "../../../ResuableComponents/Sidebar";
import { Topbar } from "../../../ResuableComponents/Topbar";

// ================= STATISTICS CARD =================
const StatCard = ({ icon: Icon, value, title, subtitle, color }) => (
  <div className="rounded-[22px] border border-slate-200 bg-white p-5 transition hover:shadow-md">

    <div className="flex items-start justify-between">
      <div className={`rounded-xl p-3 ${color}`}>
        <Icon size={22} />
      </div>

      <MoreHorizontal size={20} className="text-slate-400" />
    </div>

    <h2 className="mt-7 text-3xl font-extrabold text-slate-900">
      {value}
    </h2>

    <p className="mt-1 text-sm font-medium text-slate-700">
      {title}
    </p>

    <p className="mt-3 text-xs text-slate-400">
      {subtitle}
    </p>

  </div>
);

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

      <h3 className="text-sm font-semibold text-slate-800">
        {title}
      </h3>

    </div>

    <p className="ml-9 mt-2 text-xs text-slate-400">
      {description}
    </p>

    {!completed && (
      <button className="ml-9 mt-4 text-xs font-semibold text-purple-600 hover:text-purple-800">
        Start now →
      </button>
    )}

  </div>
);

// ================= LEADER DASHBOARD =================
const Overview = () => {

  const [mode, setMode] = useState("New team");

  // Statistics Data
  const stats = [
    {
      icon: Users,
      value: 1,
      title: "Team Members",
      subtitle: "Total members",
      color: "bg-purple-100 text-purple-600",
    },
    {
      icon: FolderKanban,
      value: 0,
      title: "Active Projects",
      subtitle: "Currently active",
      color: "bg-blue-100 text-blue-600",
    },
    {
      icon: ListTodo,
      value: 0,
      title: "Total Tasks",
      subtitle: "Across all projects",
      color: "bg-orange-100 text-orange-600",
    },
    {
      icon: CheckCircle,
      value: 0,
      title: "Completed Tasks",
      subtitle: "No completed tasks",
      color: "bg-emerald-100 text-emerald-600",
    },
    {
      icon: AlertTriangle,
      value: 0,
      title: "Overdue Tasks",
      subtitle: "Nothing overdue",
      color: "bg-rose-100 text-rose-600",
    },
  ];

  // Getting Started Steps
  const steps = [
    {
      number: 1,
      title: "Team successfully created",
      description: "Your workspace is live.",
      completed: true,
    },
    {
      number: 2,
      title: "Invite team members",
      description: "Share your unique code.",
      completed: false,
    },
    {
      number: 3,
      title: "Create your first project",
      description: "Define goals and timelines.",
      completed: false,
    },
    {
      number: 4,
      title: "Assign tasks",
      description: "Give everyone clear ownership.",
      completed: false,
    },
  ];

  return (

    <div className="flex h-screen w-full overflow-hidden bg-[#F7F8FC]">

      {/* ================= SIDEBAR ================= */}
      <Sidebar
        role="leader"
        teamName="Nova Studio"
        user={{ name: "Admin User" }}
      />

      {/* ================= RIGHT MAIN CONTENT ================= */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">

        {/* ================= TOPBAR ================= */}
        <Topbar
          role="leader"
          teamName="Nova Studio"
          user={{ name: "Admin User" }}
        />

        {/* ================= OVERVIEW CONTENT ================= */}
        <main className="min-h-0 flex-1 overflow-y-auto">

          <div className="min-h-full bg-[#F7F8FC] p-5 sm:p-6 lg:p-8">

            {/* ================= WELCOME SECTION ================= */}
            <section className="mb-8 flex flex-wrap items-center justify-between gap-6">

              <div>

                <p className="mb-5 text-[11px] font-bold tracking-[3px] text-purple-600">
                  ● TEAM LEADER WORKSPACE
                </p>

                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 lg:text-4xl">
                  Welcome to your team workspace!
                </h1>

                <p className="mt-4 text-sm text-slate-500">
                  Your team is ready. Invite your members, create projects and start organizing your work.
                </p>

              </div>

              {/* Header Actions */}
              <div className="flex flex-wrap items-center gap-3">

                {/* Team Mode */}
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

                {/* Invite Button */}
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <UserPlus size={18} />
                  Invite Members
                </button>

                {/* Create Project */}
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-200 hover:bg-purple-700"
                >
                  <Plus size={19} />
                  Create Project
                </button>

              </div>

            </section>

            {/* ================= WORKSPACE BANNER ================= */}
            <section className="mb-6 flex flex-wrap items-center justify-between gap-5 rounded-[22px] border border-purple-200 bg-purple-50 p-6">

              <div className="flex items-center gap-5">

                <div className="rounded-full bg-purple-600 p-4 text-white">
                  <Sparkles size={24} />
                </div>

                <div>

                  <div className="flex flex-wrap items-center gap-3">

                    <h2 className="font-bold text-slate-900">
                      Nova Studio is ready for its first collaborators
                    </h2>

                    <span className="rounded-full bg-purple-100 px-3 py-2 text-xs font-bold text-purple-700">
                      Team Leader
                    </span>

                  </div>

                  <p className="mt-3 text-xs text-slate-500">
                    Created September 24, 2025 · Invite your team with code{" "}
                    <span className="font-bold text-purple-700">
                      NOVA-7K2P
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

            {/* ================= STATISTICS CARDS ================= */}
            <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">

              {stats.map((stat) => (
                <StatCard
                  key={stat.title}
                  {...stat}
                />
              ))}

            </section>

            {/* ================= GETTING STARTED ================= */}
            <section className="rounded-[22px] border border-slate-200 bg-white p-6">

              <div className="flex items-center justify-between">

                <div>

                  <h2 className="text-xl font-bold text-slate-900">
                    Getting started
                  </h2>

                  <p className="mt-2 text-sm text-slate-500">
                    1 of 4 steps complete
                  </p>

                </div>

                <span className="text-xs font-bold text-purple-600">
                  25%
                </span>

              </div>

              {/* Progress Bar */}
              <div className="mb-6 mt-5 h-2 w-full overflow-hidden rounded-full bg-slate-100">

                <div className="h-full w-1/4 rounded-full bg-purple-600" />

              </div>

              {/* Onboarding Steps */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">

                {steps.map((step) => (
                  <StepCard
                    key={step.number}
                    {...step}
                  />
                ))}

              </div>

            </section>

          </div>

        </main>

      </div>

    </div>
  );
};

export default Overview;