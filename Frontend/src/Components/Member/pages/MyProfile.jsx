
import React from "react";
import {
  CalendarDays,
  Mail,
  Users,
  Pencil,
} from "lucide-react";
import { useSelector } from "react-redux";
import { useOutletContext } from "react-router-dom";

export const MyProfile = () => {
  const { user: reduxUser } = useSelector(
    (state) => state.auth || {}
  );

  const {
    memberUser,
    currentTeam,
  } = useOutletContext() || {};

  // Prefer the user supplied by MemberLayout.
  const user = memberUser || reduxUser || {};

  const fullName =
    user.name ||
    user.fullName ||
    user.username ||
    user.email?.split("@")[0] ||
    "Team Member";

  const email = user.email || "Email not available";

  const nameParts = fullName.trim().split(/\s+/);
  const firstName = nameParts[0] || "";
  const lastName = nameParts.slice(1).join(" ");

  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const teamName = currentTeam?.teamName || "No team assigned";

  const organizationName =
    currentTeam?.organizationId?.name || "No organization";

  const currentMembership = currentTeam?.members?.find(
    (member) =>
      String(member.user?._id || member.user) ===
      String(user._id || user.id)
  );

  const role =
    currentMembership?.role === "leader"
      ? "Team Leader"
      : "Team Member";

  const joinedAt =
    currentMembership?.joinedAt ||
    user.createdAt;

  const memberSince = joinedAt
    ? new Date(joinedAt).toLocaleDateString("en-IN", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "Not available";

  return (
    <div className="min-h-screen bg-[#f7f8fc]">
      <main className="p-[30px] max-md:p-4">
        <h1 className="text-[30px] font-medium text-slate-900">
          My Profile
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Manage your personal information and preferences.
        </p>

        <div className="mt-7 grid grid-cols-[315px_1fr] items-start gap-5 max-xl:grid-cols-1">

          {/* PROFILE CARD */}
          <aside className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="h-[108px] bg-gradient-to-r from-violet-100 to-purple-50" />

            <div className="-mt-12 px-6 pb-6">
              <div className="relative mx-auto grid h-20 w-20 place-items-center rounded-full border-4 border-white bg-gradient-to-br from-violet-500 to-violet-700 text-2xl font-bold text-white">
                {initials || "TM"}

                <button
                  type="button"
                  disabled
                  title="Profile image upload is not configured"
                  className="absolute bottom-0 right-0 grid h-7 w-7 place-items-center rounded-full border-2 border-white bg-violet-600"
                >
                  <Pencil size={13} />
                </button>
              </div>

              <h2 className="mt-3 text-center text-lg font-semibold text-slate-900">
                {fullName}
              </h2>

              <p className="mt-1 break-all text-center text-[10px] text-slate-400">
                {email}
              </p>

              <div className="mt-4 text-center">
                <span className="rounded-lg bg-violet-50 px-3 py-1.5 text-[10px] font-semibold text-violet-700">
                  {role}
                </span>
              </div>

              <div className="mt-6 space-y-4 border-t border-slate-100 pt-5">

                <div className="flex items-center gap-3">
                  <span className="rounded-xl bg-violet-600 p-3 text-white">
                    <Users size={20} />
                  </span>

                  <div>
                    <p className="text-[9px] text-slate-400">
                      Team
                    </p>

                    <b className="text-xs text-slate-800">
                      {teamName}
                    </b>

                    <p className="mt-1 text-[10px] text-slate-400">
                      {organizationName}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <CalendarDays
                    className="ml-2 text-slate-400"
                    size={20}
                  />

                  <div>
                    <p className="text-[9px] text-slate-400">
                      Member since
                    </p>

                    <b className="text-xs text-slate-500">
                      {memberSince}
                    </b>
                  </div>
                </div>

              </div>
            </div>
          </aside>

          {/* PROFILE INFORMATION */}
          <div className="space-y-5">

            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5">
                <div>
                  <h2 className="text-lg font-medium text-slate-900">
                    Personal information
                  </h2>

                  <p className="mt-1 text-xs text-slate-400">
                    Your account information.
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4 max-sm:grid-cols-1">

                <label className="text-[10px] font-medium text-slate-600">
                  First name

                  <input
                    readOnly
                    value={firstName}
                    className="mt-2 h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-600 outline-none"
                  />
                </label>

                <label className="text-[10px] font-medium text-slate-600">
                  Last name

                  <input
                    readOnly
                    value={lastName}
                    className="mt-2 h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-600 outline-none"
                  />
                </label>

                <label className="col-span-2 text-[10px] font-medium text-slate-600 max-sm:col-span-1">
                  Email address

                  <div className="mt-2 flex h-11 items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 text-slate-400">
                    <Mail size={16} />

                    <span className="break-all text-xs">
                      {email}
                    </span>
                  </div>

                  <span className="mt-2 block text-[9px] text-slate-400">
                    Contact your Team Leader to change your account email.
                  </span>
                </label>

                <label className="text-[10px] font-medium text-slate-600">
                  Team

                  <input
                    readOnly
                    value={teamName}
                    className="mt-2 h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-600 outline-none"
                  />
                </label>

                <label className="text-[10px] font-medium text-slate-600">
                  Organization

                  <input
                    readOnly
                    value={organizationName}
                    className="mt-2 h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-600 outline-none"
                  />
                </label>

              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-medium text-slate-900">
                Account information
              </h2>

              <p className="mt-1 border-b border-slate-100 pb-5 text-xs text-slate-400">
                Your TeamFlow account details.
              </p>

              <div className="space-y-4 pt-5">
                <div>
                  <p className="text-[10px] text-slate-400">
                    Account ID
                  </p>

                  <p className="mt-1 break-all text-xs text-slate-700">
                    {user._id || user.id || "Not available"}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] text-slate-400">
                    Account role
                  </p>

                  <p className="mt-1 text-xs text-slate-700">
                    {role}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] text-slate-400">
                    Account created
                  </p>

                  <p className="mt-1 text-xs text-slate-700">
                    {user.createdAt
                      ? new Date(user.createdAt).toLocaleDateString("en-IN")
                      : "Not available"}
                  </p>
                </div>
              </div>
            </section>

          </div>
        </div>
      </main>
    </div>
  );
};
