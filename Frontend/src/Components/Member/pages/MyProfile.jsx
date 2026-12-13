
import React from "react";
import {
  CalendarDays,
  Mail,
  Users,
  Pencil,
} from "lucide-react";

import { useSelector } from "react-redux";
import { useOutletContext } from "react-router-dom";

import { ProfileSkeleton } from "../../../ResuableComponents/DashboardSkeleton/DashboardSkeleton";

const MyProfile = () => {
  const reduxUser = useSelector((state) => state.user?.user || {});

  // Get member data from the parent layout.
  const outletContext = useOutletContext() || {};

  const {
    memberUser,
    currentTeam,
    loading = false,
  } = outletContext;

  const user = memberUser || reduxUser || {};

  const name =
    user?.name ||
    user?.fullName ||
    user?.username ||
    "Team Member";

  const email = user?.email || "Not available";

  // Generate initials for the profile avatar.
  const initials =
    typeof name === "string"
      ? name
          .split(" ")
          .filter(Boolean)
          .map((word) => word[0])
          .join("")
          .slice(0, 2)
          .toUpperCase()
      : "TM";

  const teamName =
    currentTeam?.teamName ||
    currentTeam?.name ||
    "No team joined";

  const orgName =
    currentTeam?.organizationId?.name ||
    currentTeam?.organization?.name ||
    currentTeam?.org?.name ||
    "Not available";

  const currentMembership = currentTeam?.createdAt
    ? new Date(currentTeam.createdAt).toLocaleDateString()
    : "Not available";

  const role = user?.role || "Member";

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString()
    : "Not available";

  // Show the profile skeleton while member data is loading.
  if (loading) {
    return <ProfileSkeleton />;
  }

  return (
    <div className="space-y-6 p-6">

      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          My Profile
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Manage your personal information and account details.
        </p>
      </div>

      {/* Profile Content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

        {/* Profile Card */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="flex flex-col items-center text-center">

            {/* Profile Avatar */}
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-blue-100 text-3xl font-bold text-blue-600">
              {initials || "TM"}
            </div>

            <h2 className="mt-4 text-xl font-semibold text-slate-800">
              {name}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {role}
            </p>

            <div className="mt-5 flex w-full flex-col gap-3">

              <div className="flex items-center justify-center gap-2 text-sm text-slate-500">
                <Mail size={16} />
                <span>{email}</span>
              </div>

              <div className="flex items-center justify-center gap-2 text-sm text-slate-500">
                <Users size={16} />
                <span>{teamName}</span>
              </div>

              <div className="flex items-center justify-center gap-2 text-sm text-slate-500">
                <CalendarDays size={16} />
                <span>Joined {memberSince}</span>
              </div>

            </div>

            <button
              type="button"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              <Pencil size={16} />
              Edit Profile
            </button>

          </div>
        </div>

        {/* Personal Information */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">

          <h2 className="text-lg font-semibold text-slate-800">
            Personal Information
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Your personal and account information.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">

            <div>
              <p className="text-sm text-slate-500">
                Full Name
              </p>

              <p className="mt-1 font-medium text-slate-800">
                {name}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Email Address
              </p>

              <p className="mt-1 break-all font-medium text-slate-800">
                {email}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Role
              </p>

              <p className="mt-1 font-medium capitalize text-slate-800">
                {role}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Team
              </p>

              <p className="mt-1 font-medium text-slate-800">
                {teamName}
              </p>
            </div>

          </div>

          <div className="my-6 border-t border-slate-200" />

          {/* Account Information */}
          <h2 className="text-lg font-semibold text-slate-800">
            Account Information
          </h2>

          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">

            <div>
              <p className="text-sm text-slate-500">
                Organization
              </p>

              <p className="mt-1 font-medium text-slate-800">
                {orgName}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Member Since
              </p>

              <p className="mt-1 font-medium text-slate-800">
                {memberSince}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Team Membership
              </p>

              <p className="mt-1 font-medium text-slate-800">
                {currentMembership}
              </p>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};

export default MyProfile;
