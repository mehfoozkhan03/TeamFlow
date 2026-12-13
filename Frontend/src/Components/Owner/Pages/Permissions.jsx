
import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  ShieldCheck,
  Crown,
  UserCog,
  Users,
  User,
  RefreshCw,
} from "lucide-react";

import PageHeader from "../Components/PageHeader";
import { getOwnerMembers } from "../../../Services/OwnerServices";

const roles = [
  {
    name: "Owner",
    key: "owner",
    description: "Full organization access.",
    icon: Crown,
    color: "bg-purple-50 text-purple-600",
  },
  {
    name: "Admin",
    key: "admin",
    description: "Manage members, teams and projects.",
    icon: ShieldCheck,
    color: "bg-blue-50 text-blue-600",
  },
  {
    name: "Manager",
    key: "manager",
    description: "Manage assigned teams and projects.",
    icon: UserCog,
    color: "bg-amber-50 text-amber-600",
  },
  {
    name: "Member",
    key: "member",
    description: "Access assigned projects and tasks.",
    icon: User,
    color: "bg-green-50 text-green-600",
  },
];

export const Permissions = () => {
 const { organizationId } = useOutletContext();

  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMembers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getOwnerMembers(organizationId);

      setMembers(response?.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load organization roles."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (organizationId) fetchMembers();
  }, [organizationId]);

  const getRoleCount = (role) => {
    return members.filter(
      (member) =>
        member.role?.toLowerCase() === role &&
        member.status === "active"
    ).length;
  };

  const totalActiveMembers = members.filter(
    (member) => member.status === "active"
  ).length;

  return (
    <div className="space-y-6 px-4 py-4">
      <PageHeader
        title="Roles & Permissions"
        description="Review organization roles and access levels."
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* ROLE SUMMARY */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {roles.map((role) => {
          const Icon = role.icon;

          return (
            <div
              key={role.key}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <div className={`rounded-xl p-3 ${role.color}`}>
                  <Icon size={22} />
                </div>

                <span className="text-2xl font-bold text-slate-900">
                  {loading ? "—" : getRoleCount(role.key)}
                </span>
              </div>

              <h2 className="mt-4 font-bold text-slate-900">
                {role.name}
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                {role.description}
              </p>

              <p className="mt-4 text-xs font-medium text-slate-400">
                Active members
              </p>
            </div>
          );
        })}
      </div>

      {/* ORGANIZATION ROLE OVERVIEW */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-slate-900">
              Organization Role Overview
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Current distribution of active organization members.
            </p>
          </div>

          <button
            onClick={fetchMembers}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-5">
            <p className="text-sm text-slate-500">
              Total active members
            </p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {loading ? "—" : totalActiveMembers}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-5">
            <p className="text-sm text-slate-500">
              Available organization roles
            </p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {roles.length}
            </p>
          </div>
        </div>

        {!loading && members.length === 0 && !error && (
          <p className="mt-5 text-sm text-slate-500">
            No organization members found.
          </p>
        )}
      </div>

      {/* ROLE DESCRIPTIONS */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="font-bold text-slate-900">
          Role Access Levels
        </h2>

        <div className="mt-5 divide-y divide-slate-100">
          {roles.map((role) => (
            <div
              key={role.key}
              className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-semibold text-slate-800">
                  {role.name}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {role.description}
                </p>
              </div>

              <span className="text-sm font-medium text-slate-600">
                {loading ? "Loading..." : `${getRoleCount(role.key)} active`}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
