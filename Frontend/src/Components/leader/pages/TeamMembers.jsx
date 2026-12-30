import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";

import {
  getLeaderMembers,
  getLeaderTasks,
  inviteLeaderMember,
  removeLeaderMember,
} from "../../../Services/LeaderServices";
import { TeamMembersSkeleton } from "../../../ResuableComponents/DashboardSkeleton/DashboardSkeleton";

const LOADING_DURATION = 1000;

const avatarColors = [
  "bg-purple-100 text-purple-700",
  "bg-orange-100 text-orange-700",
  "bg-green-100 text-green-700",
  "bg-blue-100 text-blue-700",
  "bg-indigo-100 text-indigo-700",
];

const getInitials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const TeamMembers = () => {
  // IDs are supplied by LeaderLayout; they are no longer URL params.
  const { orgId } = useOutletContext();

  const [members, setMembers] = useState([]);
  const [tasks, setTasks] = useState([]);

  const [search, setSearch] = useState("");
  const [showInvite, setShowInvite] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [removing, setRemoving] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [inviteData, setInviteData] = useState({
    email: "",
    role: "member",
  });

  const loadingTimeoutRef = useRef(null);

  // -----------------------------------
  // NORMALIZE MEMBER RESPONSE
  // -----------------------------------

  const normalizeMembers = (response) => {
    const payload = response?.data?.data ?? response?.data ?? response;
    const list =
      payload?.members ||
      payload?.data?.members ||
      (Array.isArray(payload) ? payload : []);

    if (!Array.isArray(list)) return [];

    return list.map((item, index) => {
      const user = item.user || item.member || item;

      return {
        id: item._id,
        userId: user._id,
        name: user.name || user.fullName || "Unknown Member",
        email: user.email || "",
        role: item.role || "member",
        status: item.status || "active",
        initials: getInitials(user.name || user.fullName || "U"),
        color: avatarColors[index % avatarColors.length],
      };
    });
  };

  // -----------------------------------
  // FETCH MEMBERS AND TASKS
  // -----------------------------------

  const fetchTeamData = useCallback(async () => {
    if (loadingTimeoutRef.current) {
      clearTimeout(loadingTimeoutRef.current);
      loadingTimeoutRef.current = null;
    }

    if (!orgId) {
      setError("Organization ID is missing.");
      setLoading(false);
      return;
    }

    const startTime = Date.now();

    try {
      setLoading(true);
      setError("");

      const [memberResponse, taskResponse] = await Promise.all([
        getLeaderMembers(orgId),
        getLeaderTasks(orgId),
      ]);

      setMembers(normalizeMembers(memberResponse));

      const taskPayload =
        taskResponse?.data?.data ?? taskResponse?.data ?? taskResponse;
      const taskList = Array.isArray(taskPayload)
        ? taskPayload
        : taskPayload?.tasks || taskPayload?.data?.tasks || [];

      setTasks(taskList);
    } catch (err) {
      console.error("Fetch team data:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load organization members."
      );
    } finally {
      const elapsedTime = Date.now() - startTime;
      const remainingTime = Math.max(0, LOADING_DURATION - elapsedTime);

      loadingTimeoutRef.current = setTimeout(() => {
        setLoading(false);
        loadingTimeoutRef.current = null;
      }, remainingTime);
    }
  }, [orgId]);

  useEffect(() => {
    fetchTeamData();

    return () => {
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
        loadingTimeoutRef.current = null;
      }
    };
  }, [fetchTeamData]);

  // -----------------------------------
  // CALCULATE MEMBER TASK STATISTICS
  // -----------------------------------

  const membersWithStats = useMemo(() => {
    return members.map((member) => {
      const memberTasks = tasks.filter((task) => {
        const assignees = task.assignees || task.assignedTo || [];
        const assignedList = Array.isArray(assignees)
          ? assignees
          : [assignees];

        return assignedList.some((assignee) => {
          const assignedUser = assignee?.user || assignee;
          const assignedId =
            typeof assignedUser === "string"
              ? assignedUser
              : assignedUser?._id || assignedUser?.id;

          return (
            String(assignedId) === String(member.userId) ||
            String(assignedId) === String(member.id)
          );
        });
      });

      const completed = memberTasks.filter(
        (task) => String(task.status || "").toLowerCase() === "done"
      ).length;

      const assigned = memberTasks.length;

      // This is completion percentage, not capacity-based workload.
      const completion = assigned
        ? Math.round((completed / assigned) * 100)
        : 0;

      return {
        ...member,
        assigned,
        completed,
        completion,
      };
    });
  }, [members, tasks]);

  // -----------------------------------
  // SEARCH MEMBERS
  // -----------------------------------

  const filteredMembers = membersWithStats.filter((member) =>
    `${member.name} ${member.email} ${member.role}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const activeMembers = members.filter(
    (member) => member.status === "active"
  );

  const owner = membersWithStats.find(
    (member) => member.role === "owner"
  );

  // -----------------------------------
  // INVITE MEMBER
  // -----------------------------------

  const handleInvite = async (e) => {
    e.preventDefault();

    if (!inviteData.email.trim()) {
      setError("Email address is required.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      await inviteLeaderMember(orgId, {
        email: inviteData.email.trim().toLowerCase(),
        role: inviteData.role,
      });

      setSuccess("Invitation sent successfully.");

      setInviteData({
        email: "",
        role: "member",
      });

      setShowInvite(false);
    } catch (err) {
      console.error("Invite member:", err);

      setError(
        err.response?.data?.message ||
          "Failed to send invitation."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // -----------------------------------
  // REMOVE MEMBER
  // -----------------------------------

  const handleRemoveMember = async (member) => {
    const confirmed = window.confirm(
      `Are you sure you want to remove ${member.name}?`
    );

    if (!confirmed) return;

    try {
      setRemoving(member.id);
      setError("");
      setSuccess("");

      await removeLeaderMember(orgId, member.id);

      setMembers((prev) =>
        prev.filter((item) => item.id !== member.id)
      );

      setSuccess(`${member.name} removed successfully.`);
    } catch (err) {
      console.error("Remove member:", err);

      setError(
        err.response?.data?.message ||
          "Failed to remove member."
      );
    } finally {
      setRemoving(null);
      setActiveMenu(null);
    }
  };

  // -----------------------------------
  // LOADING
  // -----------------------------------

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <TeamMembersSkeleton />
      </div>
    );
  }

  // -----------------------------------
  // MAIN UI
  // -----------------------------------

  return (
    <div className="flex min-h-screen bg-slate-50 px-4 py-4 dark:bg-slate-950">
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="flex-1 p-5 md:p-7">
          {/* HEADER */}
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                Team Members
              </h1>

              <p className="mt-2 text-xs text-gray-500">
                Manage roles, assignments and team progress.
              </p>
            </div>

            <button
              onClick={() => {
                setError("");
                setSuccess("");
                setShowInvite(true);
              }}
              className="flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-5 py-3 text-xs font-semibold text-white shadow-sm hover:bg-violet-700"
            >
              <span className="text-lg">+</span>
              Invite Members
            </button>
          </div>

          {/* MESSAGES */}
          {error && (
            <div className="mb-4 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-600">
              {error}

              <button onClick={() => setError("")}>×</button>
            </div>
          )}

          {success && (
            <div className="mb-4 flex items-center justify-between rounded-lg border border-green-200 bg-green-50 p-3 text-xs text-green-700">
              {success}

              <button onClick={() => setSuccess("")}>×</button>
            </div>
          )}

          {/* OWNER CARD */}
          <div className="mb-5 rounded-xl border border-purple-200 bg-linear-to-r from-purple-50 to-white p-5">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-purple-100 text-xs font-bold text-purple-700">
                    {owner?.initials || "—"}
                  </div>

                  {owner && (
                    <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-purple-600 text-[10px] text-white">
                      ★
                    </span>
                  )}
                </div>

                <div>
                  <p className="mb-1 text-[10px] font-semibold text-violet-600">
                    Organization owner
                  </p>

                  <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
                    {owner?.name || "Owner information unavailable"}
                  </h2>

                  <p className="mt-1 text-[10px] text-gray-400">
                    {owner?.email || "Owner details not available"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-3 dark:bg-slate-900">
                <span className="text-xl text-violet-600">♙</span>

                <div>
                  <p className="text-xs font-semibold text-gray-700">
                    Organization permissions
                  </p>

                  <p className="mt-1 text-[10px] text-gray-400">
                    Based on your assigned organization role.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* MEMBER DIRECTORY */}
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:bg-slate-900">
            <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-sm font-semibold text-gray-800">
                  Member directory
                </h2>

                <p className="mt-1 text-[10px] text-gray-400">
                  {activeMembers.length} active members
                </p>
              </div>

              <div className="relative w-full sm:w-64">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  ⌕
                </span>

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search members..."
                  className="w-full rounded-lg border border-gray-200 py-2.5 pl-9 pr-3 text-xs outline-none focus:border-violet-500"
                />
              </div>
            </div>

            {/* TABLE */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-212.5">
                <thead className="border-y border-gray-100 bg-gray-50">
                  <tr className="text-left text-[10px] text-gray-400">
                    <th className="px-5 py-4 font-medium">Member</th>
                    <th className="px-5 py-4 font-medium">Assigned</th>
                    <th className="px-5 py-4 font-medium">Completed</th>
                    <th className="px-5 py-4 font-medium">Completion</th>
                    <th className="px-5 py-4 font-medium">Status</th>
                    <th className="px-5 py-4 font-medium"></th>
                  </tr>
                </thead>

                <tbody>
                  {filteredMembers.map((member) => (
                    <tr
                      key={member.id}
                      className="border-b border-gray-100 transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold ${member.color}`}
                          >
                            {member.initials}
                          </div>

                          <div>
                            <p className="text-xs font-semibold text-gray-800">
                              {member.name}
                            </p>

                            <p className="mt-1 text-[10px] text-gray-400">
                              {member.email}
                            </p>

                            <p className="mt-1 text-[10px] capitalize text-violet-600">
                              {member.role}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-xs font-semibold text-gray-700">
                          {member.assigned} tasks
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-xs text-gray-500">
                          {member.completed} tasks
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-gray-100">
                            <div
                              className="h-full rounded-full bg-violet-600"
                              style={{
                                width: `${member.completion}%`,
                              }}
                            />
                          </div>

                          <span className="text-[10px] text-gray-400">
                            {member.completion}%
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              member.status === "active"
                                ? "bg-green-500"
                                : "bg-amber-500"
                            }`}
                          />

                          <span
                            className={`text-[10px] capitalize ${
                              member.status === "active"
                                ? "text-green-600"
                                : "text-amber-600"
                            }`}
                          >
                            {member.status}
                          </span>
                        </div>
                      </td>

                      <td className="relative px-5 py-4">
                        <button
                          onClick={() =>
                            setActiveMenu(
                              activeMenu === member.id
                                ? null
                                : member.id
                            )
                          }
                          className="text-lg text-gray-400 hover:text-violet-600"
                        >
                          ⋯
                        </button>

                        {activeMenu === member.id && (
                          <div className="absolute right-8 top-12 z-20 w-36 rounded-lg border border-gray-200 bg-white py-2 shadow-lg dark:bg-slate-900">
                            <button
                              onClick={() => {
                                alert(
                                  `Name: ${member.name}\nEmail: ${member.email}\nRole: ${member.role}`
                                );

                                setActiveMenu(null);
                              }}
                              className="w-full px-3 py-2 text-left text-xs hover:bg-gray-50"
                            >
                              View details
                            </button>

                            <button
                              disabled={removing === member.id}
                              onClick={() =>
                                handleRemoveMember(member)
                              }
                              className="w-full px-3 py-2 text-left text-xs text-red-500 hover:bg-red-50 disabled:opacity-50"
                            >
                              {removing === member.id
                                ? "Removing..."
                                : "Remove member"}
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}

                  {filteredMembers.length === 0 && (
                    <tr>
                      <td
                        colSpan="6"
                        className="py-12 text-center text-xs text-gray-400"
                      >
                        No team members found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {/* INVITE MODAL */}
      {showInvite && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-slate-900">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Invite Team Member
                </h2>

                <p className="mt-1 text-xs text-gray-400">
                  Send an organization invitation by email.
                </p>
              </div>

              <button
                onClick={() => setShowInvite(false)}
                className="text-2xl text-gray-400 hover:text-gray-700"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleInvite} className="space-y-4">
              <div>
                <label className="mb-2 block text-xs font-medium text-gray-700">
                  Email Address
                </label>

                <input
                  required
                  type="email"
                  value={inviteData.email}
                  onChange={(e) =>
                    setInviteData((prev) => ({
                      ...prev,
                      email: e.target.value,
                    }))
                  }
                  placeholder="Enter email address"
                  className="w-full rounded-lg border border-gray-200 p-3 text-xs outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-gray-700">
                  Member Role
                </label>

                <select
                  value={inviteData.role}
                  onChange={(e) =>
                    setInviteData((prev) => ({
                      ...prev,
                      role: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-gray-200 p-3 text-xs outline-none focus:border-violet-500"
                >
                  <option value="member">Member</option>
                  <option value="manager">Manager</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowInvite(false)}
                  className="rounded-lg border border-gray-200 px-4 py-2.5 text-xs hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-violet-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-violet-700 disabled:opacity-50"
                >
                  {submitting ? "Sending..." : "Send Invitation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamMembers;