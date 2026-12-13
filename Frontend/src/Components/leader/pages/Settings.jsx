import React, { useEffect, useState } from "react";
import { useNavigate, useParams, useOutletContext } from "react-router-dom";
import {
  getTeamSettings,
  updateTeamSettings,
  refreshTeamInviteCode,
  deleteTeam,
  leaveTeam,
  transferTeamLeadership,
} from "../../../Services/LeaderServices";

const tabs = [
  "General",
  "Members & permissions",
  "Invitation code",
  "Notifications",
  "Danger zone",
];

const Settings = () => {
  const params = useParams();
  const outletContext = useOutletContext() || {};

  const navigate = useNavigate();

  // Support both route parameters and LeaderLayout context.
  const currentTeam =
    outletContext.currentTeam ||
    outletContext.selectedTeam ||
    {};

  const orgId =
    params.orgId ||
    outletContext.orgId ||
    outletContext.organizationId ||
    currentTeam.organizationId?._id ||
    currentTeam.organizationId ||
    currentTeam.organization?._id ||
    currentTeam.organization;

  const teamId =
    params.teamId ||
    outletContext.teamId ||
    currentTeam.teamId ||
    currentTeam._id ||
    currentTeam.id;

  const [activeTab, setActiveTab] = useState("General");
  const [team, setTeam] = useState(null);

  const [teamName, setTeamName] = useState("");
  const [description, setDescription] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [newLeaderId, setNewLeaderId] = useState("");

  const currentUserId =
  team?.currentUserId ||
  team?.membership?.user?._id ||
  team?.membership?.user ||
  outletContext.user?._id ||
  outletContext.user?.id;

const currentRole =
  team?.currentUserRole ||
  team?.membership?.role ||
  team?.userRole ||
  outletContext.role;

const isLeader = currentRole === "leader";

  // Load team settings
  const fetchTeam = async () => {
    if (!orgId || !teamId) {
      setError("Organization ID or Team ID is missing.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await getTeamSettings(orgId, teamId);

      const teamData =
        response?.team ||
        response?.data?.team ||
        response?.data ||
        response;

      if (!teamData) {
        throw new Error("Team data was not returned by the server.");
      }

      setTeam(teamData);
      setTeamName(teamData.teamName || "");
      setDescription(teamData.description || "");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Failed to load team settings."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeam();
  }, [orgId, teamId]);

  const showSuccess = (message) => {
    setSuccess(message);
    setError("");
  };

  // Update team information
  const handleSave = async () => {
    if (!teamName.trim()) {
      setError("Team name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await updateTeamSettings(orgId, teamId, {
        teamName: teamName.trim(),
        description: description.trim(),
      });

      const updatedTeam =
        response?.team ||
        response?.data?.team;

      if (updatedTeam) {
        setTeam((previous) => ({
          ...previous,
          ...updatedTeam,
        }));
        setTeamName(updatedTeam.teamName || teamName);
        setDescription(updatedTeam.description || description);
      } else {
        await fetchTeam();
      }

      showSuccess("Team settings updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to update team settings."
      );
    } finally {
      setSaving(false);
    }
  };

  // Refresh invitation code
  const handleRefreshCode = async () => {
    const confirmed = window.confirm(
      "Generate a new invitation code? The previous code may stop working."
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setError("");
      setSuccess("");

      const response = await refreshTeamInviteCode(orgId, teamId);

      const updatedTeam =
        response?.team ||
        response?.data?.team;

      const newCode =
        response?.inviteCode ||
        response?.data?.inviteCode ||
        updatedTeam?.inviteCode;

      if (newCode) {
        setTeam((previous) => ({
          ...previous,
          ...(updatedTeam || {}),
          inviteCode: newCode,
        }));
      } else {
        await fetchTeam();
      }

      showSuccess("Invitation code refreshed.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to refresh invitation code."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleCopyCode = async () => {
    if (!team?.inviteCode) {
      setError("No invitation code is available.");
      return;
    }

    try {
      await navigator.clipboard.writeText(team.inviteCode);
      showSuccess("Invitation code copied.");
    } catch {
      setError("Could not copy the invitation code.");
    }
  };

  // Delete team
  const handleDeleteTeam = async () => {
    const confirmed = window.confirm(
      `Permanently delete "${team?.teamName}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setError("");

      await deleteTeam(orgId, teamId);

      navigate(`/org/${orgId}/team-onboarding`, {
        replace: true,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to delete team."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // Leave team
  const handleLeaveTeam = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to leave this team?"
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setError("");

      await leaveTeam(orgId, teamId);

      navigate(`/org/${orgId}/team-onboarding`, {
        replace: true,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to leave team."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // Transfer leadership
  const handleTransferLeadership = async () => {
    if (!newLeaderId) {
      setError("Select a team member first.");
      return;
    }

    const confirmed = window.confirm(
      "Transfer team leadership to this member?"
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setError("");

      await transferTeamLeadership(
        orgId,
        teamId,
        newLeaderId
      );

      await fetchTeam();
      setNewLeaderId("");
      showSuccess("Team leadership transferred.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to transfer leadership."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const members = Array.isArray(team?.members)
    ? team.members
    : [];

  const getMemberUser = (member) =>
    member?.user || member?.member || member;

  const getMemberId = (member) => {
    const user = getMemberUser(member);
    return user?._id || user?.id || "";
  };

  const getMemberName = (member) => {
    const user = getMemberUser(member);
    return user?.name || user?.fullName || user?.email || "Unknown member";
  };

  const getMemberEmail = (member) => {
    const user = getMemberUser(member);
    return user?.email || "";
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8f9fc]">
        <p className="text-sm text-gray-500">Loading team settings...</p>
      </div>
    );
  }

  if (!team) {
    return (
      <div className="min-h-screen bg-[#f8f9fc] p-3 sm:p-5 md:p-6">
        <p className="text-sm text-red-500">
          {error || "Team not found."}
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full min-w-0 bg-[#f8f9fc] p-3 sm:p-5 lg:p-7 px-4 py-4">
      <div className="mb-5 sm:mb-6">
        <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">
          Team Settings
        </h1>
        <p className="text-xs text-gray-500 mt-2">
          Manage your team details, members and workspace preferences.
        </p>
      </div>

      {(error || success) && (
        <div
          className={`w-full max-w-5xl mb-4 rounded-lg px-3 sm:px-4 py-3 text-xs sm:text-sm ${
            error
              ? "bg-red-50 text-red-600 border border-red-100"
              : "bg-green-50 text-green-700 border border-green-100"
          }`}
        >
          {error || success}
        </div>
      )}

      <div className="grid w-full min-w-0 grid-cols-1 lg:grid-cols-[180px_minmax(0,1fr)] gap-4 sm:gap-5 max-w-5xl">
        {/* Tabs */}
        <aside className="flex w-full min-w-0 flex-nowrap gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0 h-fit">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`shrink-0 text-left text-xs sm:text-sm px-3 py-3 rounded-lg whitespace-nowrap transition ${
                activeTab === tab
                  ? tab === "Danger zone"
                    ? "bg-red-50 text-red-600 font-semibold"
                    : "bg-purple-100 text-purple-700 font-semibold"
                  : tab === "Danger zone"
                    ? "text-red-500 hover:bg-red-50"
                    : "text-gray-500 hover:bg-gray-100"
              }`}
            >
              {tab}
            </button>
          ))}
        </aside>

        <div className="w-full min-w-0">
          {/* GENERAL */}
          {activeTab === "General" && (
            <div className="space-y-4">
              <div className="w-full min-w-0 bg-white border border-gray-200 rounded-xl p-4 sm:p-5">
                <h2 className="text-sm font-semibold text-gray-800">
                  Team information
                </h2>

                <p className="text-[10px] text-gray-400 mt-1 mb-5">
                  Update your team's basic information.
                </p>

                <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 mb-5">
                  <div className="w-12 h-12 rounded-xl bg-violet-600 text-white flex items-center justify-center text-lg font-bold">
                    {teamName?.charAt(0)?.toUpperCase() || "T"}
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-gray-700">
                      {teamName || "Team"}
                    </p>
                    <p className="text-[9px] text-gray-400 mt-1">
                      Team icon upload is not configured in the current backend.
                    </p>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-xs font-semibold text-gray-700 mb-2">
                    Team name
                  </label>

                  <input
                    type="text"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    disabled={!isLeader}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-xs outline-none focus:border-violet-500 disabled:bg-gray-100"
                    placeholder="Enter team name"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-2">
                    Team description
                  </label>

                  <textarea
                    rows="3"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    disabled={!isLeader}
                    className="w-full border border-gray-200 rounded-lg px-3 py-3 text-xs outline-none resize-y focus:border-violet-500 disabled:bg-gray-100"
                    placeholder="Enter team description"
                  />
                </div>

                <div className="flex flex-col-reverse sm:flex-row sm:justify-end border-t border-gray-100 mt-5 pt-4">
                  <button
                    onClick={handleSave}
                    disabled={!isLeader || saving}
                    className="w-full sm:w-auto px-5 py-2.5 bg-violet-600 text-white rounded-lg text-xs sm:text-sm font-semibold hover:bg-violet-700 disabled:opacity-50"
                  >
                    {saving ? "Saving..." : "Save changes"}
                  </button>
                </div>

                {!isLeader && (
                  <p className="text-[10px] text-gray-400 mt-3">
                    Only the team leader can edit team information.
                  </p>
                )}
              </div>

              <div className="w-full min-w-0 bg-white border border-gray-200 rounded-xl p-4 sm:p-5">
                <h2 className="text-sm font-semibold text-gray-800">
                  Team visibility
                </h2>
                <p className="text-[10px] text-gray-400 mt-2">
                  Visibility is not currently supported by your Team schema.
                  Add a visibility field and backend update logic before enabling
                  this setting.
                </p>
              </div>
            </div>
          )}

          {/* MEMBERS */}
          {activeTab === "Members & permissions" && (
            <div className="w-full min-w-0 bg-white border border-gray-200 rounded-xl p-4 sm:p-5">
              <h2 className="text-sm font-semibold">
                Members & permissions
              </h2>

              <p className="text-xs text-gray-400 mt-2 wrap-break-word mb-5">
                Current team members and their assigned roles.
              </p>

              <div className="space-y-3">
                {members.length === 0 ? (
                  <p className="text-xs text-gray-400">
                    No team members found.
                  </p>
                ) : (
                  members.map((member, index) => (
                    <div
                      key={member._id || getMemberId(member) || index}
                      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3 border-t border-gray-100 pt-3"
                    >
                      <div className="w-full min-w-0">
                        <p className="text-xs font-semibold text-gray-700 truncate">
                          {getMemberName(member)}
                        </p>
                        <p className="text-[10px] text-gray-400 truncate">
                          {getMemberEmail(member)}
                        </p>
                      </div>

                      <span className="text-[10px] px-3 py-1 rounded-full bg-violet-50 text-violet-700 capitalize">
                        {member.role || "member"}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div className="border-t border-gray-100 mt-5 pt-4">
                <p className="text-[10px] text-gray-400">
                  Your current Team model supports leader and member roles.
                  Fine-grained project permissions are not configured here.
                </p>
              </div>
            </div>
          )}

          {/* INVITATION CODE */}
          {activeTab === "Invitation code" && (
            <div className="w-full min-w-0 bg-white border border-gray-200 rounded-xl p-4 sm:p-5">
              <h2 className="text-sm font-semibold">
                Invitation code
              </h2>

              <p className="text-xs text-gray-400 mt-2 wrap-break-word">
                Share this code with people you want to add to your team.
              </p>

              <div className="mt-5">
                <label className="text-xs font-medium text-gray-700">
                  Team invitation code
                </label>

                <div className="flex flex-col sm:flex-row gap-2 mt-2">
                  <input
                    readOnly
                    value={team.inviteCode || ""}
                    placeholder="No invitation code"
                    className="flex-1 min-w-0 border border-gray-200 rounded-lg px-3 py-2.5 text-xs bg-gray-50"
                  />

                  <button
                    onClick={handleCopyCode}
                    disabled={!team.inviteCode}
                    className="w-full sm:w-auto px-4 py-2 bg-violet-600 text-white rounded-lg text-xs sm:text-sm disabled:opacity-50"
                  >
                    Copy
                  </button>
                </div>

                {isLeader && (
                  <button
                    onClick={handleRefreshCode}
                    disabled={actionLoading}
                    className="mt-4 w-full sm:w-auto px-4 py-2 border border-gray-200 rounded-lg text-xs sm:text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                  >
                    {actionLoading ? "Please wait..." : "Generate new code"}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* NOTIFICATIONS */}
          {activeTab === "Notifications" && (
            <div className="w-full min-w-0 bg-white border border-gray-200 rounded-xl p-4 sm:p-5">
              <h2 className="text-sm font-semibold">
                Notifications
              </h2>

              <p className="text-xs text-gray-400 mt-2 wrap-break-word">
                Notification preferences are not yet stored in your Team
                model or user preferences API.
              </p>
            </div>
          )}

          {/* DANGER ZONE */}
          {activeTab === "Danger zone" && (
            <div className="w-full min-w-0 bg-white border border-red-200 rounded-xl p-4 sm:p-5">
              <h2 className="text-sm font-semibold text-red-500">
                Danger zone
              </h2>

              <p className="text-xs text-gray-400 mt-2 wrap-break-word">
                These actions affect team membership and ownership.
              </p>

              {isLeader && (
                <>
                  <div className="border-t border-red-100 mt-5 pt-5">
                    <h3 className="text-xs font-semibold">
                      Delete this team
                    </h3>
                    <p className="text-xs text-gray-400 mt-2 wrap-break-word">
                      Permanently delete this team and its data.
                    </p>

                    <button
                      onClick={handleDeleteTeam}
                      disabled={actionLoading}
                      className="mt-3 px-4 py-2 border border-red-200 text-red-500 rounded-lg text-xs disabled:opacity-50"
                    >
                      Delete team
                    </button>
                  </div>

                  <div className="border-t border-red-100 mt-5 pt-5">
                    <h3 className="text-xs font-semibold">
                      Transfer leadership
                    </h3>

                    <p className="text-xs text-gray-400 mt-2 wrap-break-word">
                      Select a member to become the new team leader.
                    </p>

                    <select
                      value={newLeaderId}
                      onChange={(e) => setNewLeaderId(e.target.value)}
                      className="w-full min-w-0 mt-3 border border-gray-200 rounded-lg px-3 py-2.5 text-xs sm:text-sm outline-none focus:border-violet-500"
                    >
                      <option value="">Select a team member</option>

                      {members
                        .filter(
                          (member) =>
                            member.role !== "leader" &&
                            getMemberId(member)
                        )
                        .map((member, index) => (
                          <option
                            key={member._id || getMemberId(member) || index}
                            value={getMemberId(member)}
                          >
                            {getMemberName(member)}
                          </option>
                        ))}
                    </select>

                    <button
                      onClick={handleTransferLeadership}
                      disabled={!newLeaderId || actionLoading}
                      className="mt-3 px-4 py-2 border border-gray-200 rounded-lg text-xs disabled:opacity-50"
                    >
                      Transfer leadership
                    </button>
                  </div>
                </>
              )}

              {!isLeader && (
                <div className="border-t border-red-100 mt-5 pt-5">
                  <h3 className="text-xs font-semibold">
                    Leave team
                  </h3>

                  <p className="text-xs text-gray-400 mt-2 wrap-break-word">
                    Leave this team and stop receiving team updates.
                  </p>

                  <button
                    onClick={handleLeaveTeam}
                    disabled={actionLoading}
                    className="mt-3 px-4 py-2 border border-red-200 text-red-500 rounded-lg text-xs disabled:opacity-50"
                  >
                    Leave team
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
