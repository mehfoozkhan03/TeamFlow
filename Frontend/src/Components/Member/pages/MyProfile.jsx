
import React, { useEffect, useState } from "react";

import {
  CalendarDays,
  Mail,
  Users,
  Pencil,
  X,
  Save,
} from "lucide-react";

import { useSelector } from "react-redux";
import { useOutletContext } from "react-router-dom";

import {
  ProfileSkeleton,
} from "../../../ResuableComponents/DashboardSkeleton/DashboardSkeleton";

const LOADING_DURATION = 1000;

// Format date safely
const formatDate = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString();
};

const MyProfile = () => {
  // ================= REDUX USER =================

  const reduxUser = useSelector(
    (state) => state.user?.user || {}
  );

  // ================= MEMBER LAYOUT CONTEXT =================

  const outletContext = useOutletContext() || {};

  const {
    memberUser,
    currentTeam,
    loading: layoutLoading = false,
  } = outletContext;

  // ================= MERGE USER DATA =================

  const user = {
    ...reduxUser,
    ...(memberUser || {}),
  };

  // ================= STATES =================

  const [pageLoading, setPageLoading] = useState(true);

  const [showEditModal, setShowEditModal] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    username: "",
  });

  // ================= PROFILE DETAILS =================

  const name =
    user?.name ||
    user?.fullName ||
    user?.username ||
    user?.email?.split("@")[0] ||
    "Team Member";

  const email = user?.email || "Not available";

  const username = user?.username || "";

  const role = user?.role || "Member";

  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  // ================= TEAM DETAILS =================

  const teamName =
    currentTeam?.teamName ||
    currentTeam?.name ||
    "No team joined";

  const orgName =
    currentTeam?.organizationId?.name ||
    currentTeam?.organization?.name ||
    currentTeam?.org?.name ||
    currentTeam?.organizationName ||
    "Not available";

  // ================= MEMBERSHIP DETAILS =================

  const userId = String(
    user?._id || user?.id || ""
  );

  const membership = (currentTeam?.members || []).find(
    (item) => {
      const memberId = String(
        item?.user?._id ||
        item?.user?.id ||
        item?.user ||
        ""
      );

      return userId && memberId === userId;
    }
  );

  // Team creation date is NOT the member's joining date.
  const currentMembership = formatDate(
    membership?.joinedAt ||
    membership?.createdAt
  );

  const memberSince = formatDate(
    user?.createdAt ||
    user?.created_at
  );

  // ================= LOADING =================

  useEffect(() => {
    let timer;

    if (layoutLoading) {
      setPageLoading(true);
    } else {
      timer = setTimeout(() => {
        setPageLoading(false);
      }, LOADING_DURATION);
    }

    return () => {
      clearTimeout(timer);
    };
  }, [layoutLoading]);

  // ================= SYNC FORM DATA =================

  useEffect(() => {
    setFormData({
      name:
        user?.name ||
        user?.fullName ||
        user?.username ||
        user?.email?.split("@")[0] ||
        "",

      email: user?.email || "",

      username: user?.username || "",
    });
  }, [
    user?.name,
    user?.fullName,
    user?.username,
    user?.email,
  ]);

  // ================= OPEN EDIT MODAL =================

  const handleEditProfile = () => {
    setFormData({
      name,
      email: user?.email || "",
      username,
    });

    setShowEditModal(true);
  };

  // ================= INPUT CHANGE =================

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ================= SAVE PROFILE =================

  const handleSaveProfile = (e) => {
    e.preventDefault();

    const updatedName = formData.name.trim();
    const updatedEmail = formData.email.trim();

    if (!updatedName || !updatedEmail) {
      return;
    }

    // Backend API is not connected yet.
    // Do not pretend these changes are permanently saved.
    setShowEditModal(false);

    alert(
      "Profile update API is not connected yet. Your changes have not been saved."
    );
  };

  // ================= CLOSE MODAL =================

  const handleCloseModal = () => {
    setShowEditModal(false);
  };

  // ================= LOADING SKELETON =================

  if (pageLoading || layoutLoading) {
    return <ProfileSkeleton />;
  }

  // ================= MAIN UI =================

  return (
    <div className="space-y-6 p-6">

      {/* PAGE HEADING */}

      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
          My Profile
        </h1>

        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your personal information and account details.
        </p>
      </div>

      {/* PROFILE CONTENT */}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

        {/* PROFILE CARD */}

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-[#191a27]">

          <div className="flex flex-col items-center text-center">

            {/* AVATAR */}

            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-blue-100 text-3xl font-bold text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
              {initials || "TM"}
            </div>

            <h2 className="mt-4 text-xl font-semibold text-slate-800 dark:text-white">
              {name}
            </h2>

            <p className="mt-1 text-sm capitalize text-slate-500 dark:text-slate-400">
              {role}
            </p>

            {/* USER DETAILS */}

            <div className="mt-5 flex w-full flex-col gap-3">

              <div className="flex items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                <Mail size={16} />
                <span className="break-all">{email}</span>
              </div>

              <div className="flex items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                <Users size={16} />
                <span>{teamName}</span>
              </div>

              <div className="flex items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                <CalendarDays size={16} />
                <span>Joined {memberSince}</span>
              </div>

            </div>

            {/* EDIT PROFILE BUTTON */}

            <button
              type="button"
              onClick={handleEditProfile}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              <Pencil size={16} />
              Edit Profile
            </button>

          </div>
        </div>

        {/* PERSONAL INFORMATION */}

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-[#191a27] lg:col-span-2">

          <h2 className="text-lg font-semibold text-slate-800 dark:text-white">
            Personal Information
          </h2>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Your personal and account information.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">

            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Full Name
              </p>

              <p className="mt-1 font-medium text-slate-800 dark:text-white">
                {name}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Email Address
              </p>

              <p className="mt-1 break-all font-medium text-slate-800 dark:text-white">
                {email}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Role
              </p>

              <p className="mt-1 font-medium capitalize text-slate-800 dark:text-white">
                {role}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Team
              </p>

              <p className="mt-1 font-medium text-slate-800 dark:text-white">
                {teamName}
              </p>
            </div>

          </div>

          <div className="my-6 border-t border-slate-200 dark:border-slate-700" />

          {/* ACCOUNT INFORMATION */}

          <h2 className="text-lg font-semibold text-slate-800 dark:text-white">
            Account Information
          </h2>

          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">

            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Organization
              </p>

              <p className="mt-1 font-medium text-slate-800 dark:text-white">
                {orgName}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Member Since
              </p>

              <p className="mt-1 font-medium text-slate-800 dark:text-white">
                {memberSince}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Team Membership
              </p>

              <p className="mt-1 font-medium text-slate-800 dark:text-white">
                {currentMembership}
              </p>
            </div>

          </div>
        </div>
      </div>

      {/* ================= EDIT PROFILE MODAL ================= */}

      {showEditModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={handleCloseModal}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#191a27]"
            onClick={(e) => e.stopPropagation()}
          >

            {/* MODAL HEADER */}

            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5 dark:border-slate-700">

              <div>
                <h2 className="text-xl font-semibold text-slate-800 dark:text-white">
                  Edit Profile
                </h2>

                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Update your personal information.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseModal}
                className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X size={20} />
              </button>

            </div>

            {/* MODAL FORM */}

            <form
              onSubmit={handleSaveProfile}
              className="space-y-5 p-6"
            >

              {/* FULL NAME */}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Full Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-[#222331] dark:text-white"
                />
              </div>

              {/* EMAIL */}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Email Address
                </label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  placeholder="Enter your email address"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-[#222331] dark:text-white"
                />
              </div>

              {/* USERNAME */}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Username
                </label>

                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  placeholder="Enter your username"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-[#222331] dark:text-white"
                />
              </div>

              {/* MODAL FOOTER */}

              <div className="flex justify-end gap-3 border-t border-slate-200 pt-5 dark:border-slate-700">

                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
                >
                  <Save size={16} />
                  Save Changes
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default MyProfile;
