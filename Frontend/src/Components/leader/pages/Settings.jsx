import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams, useOutletContext } from "react-router-dom";

import {
  getTeamSettings,
  updateTeamSettings,
  refreshTeamInviteCode,
  deleteTeam,
  leaveTeam,
  transferTeamLeadership,
} from "../../../Services/LeaderServices";
import { SettingsSkeleton } from "../../../ResuableComponents/DashboardSkeleton/DashboardSkeleton"; 

const LOADING_DURATION = 1000;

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

  const loadingTimeoutRef = useRef(null);
  const requestIdRef = useRef(0);

  useEffect(() => {
    return () => {
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
    };
  }, []);

  const currentRole =
    team?.currentUserRole ||
    team?.membership?.role ||
    team?.userRole ||
    outletContext.role;

  const isLeader = currentRole === "leader";

  // Load team settings with a minimum skeleton display duration.
  const fetchTeam = useCallback(async () => {
    const currentRequestId = ++requestIdRef.current;

    if (loadingTimeoutRef.current) {
      clearTimeout(loadingTimeoutRef.current);
      loadingTimeoutRef.current = null;
    }

    if (!orgId || !teamId) {
      setTeam(null);
      setError("Organization ID or Team ID is missing.");
      setLoading(false);
      return;
    }

    const startTime = Date.now();

    try {
      setLoading(true);
      setError("");

      const response = await getTeamSettings(orgId, teamId);
      if (currentRequestId !== requestIdRef.current) return;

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
      if (currentRequestId !== requestIdRef.current) return;

      setTeam(null);
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to load team settings."
      );
    } finally {
      if (currentRequestId !== requestIdRef.current) return;

      const elapsedTime = Date.now() - startTime;
      const remainingTime = Math.max(0, LOADING_DURATION - elapsedTime);

      loadingTimeoutRef.current = setTimeout(() => {
        setLoading(false);
        loadingTimeoutRef.current = null;
      }, remainingTime);
    }
  }, [orgId, teamId]);

  useEffect(() => {
    fetchTeam();
  }, [fetchTeam]);

  const showSuccess = (message) => {
    setSuccess(message);
    setError("");
  };

  // Save team information
  const handleSave = async () => {
    if (!teamName.trim()) {
      setError("Team name is required.");
      setSuccess("");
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
        err?.response?.data?.message ||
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
        err?.response?.data?.message ||
          "Failed to refresh invitation code."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // Copy invitation code
  const handleCopyCode = async () => {
    if (!team?.inviteCode) {
      setError("No invitation code is available.");
      setSuccess("");
      return;
    }

    try {
      await navigator.clipboard.writeText(team.inviteCode);
      showSuccess("Invitation code copied.");
    } catch {
      setError("Could not copy the invitation code.");
      setSuccess("");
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
        err?.response?.data?.message ||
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
        err?.response?.data?.message ||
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
      setSuccess("");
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
        err?.response?.data?.message ||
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

    return (
      user?.name ||
      user?.fullName ||
      user?.email ||
      "Unknown member"
    );
  };

  const getMemberEmail = (member) => {
    const user = getMemberUser(member);
    return user?.email || "";
  };

  if (loading) {
    return <SettingsSkeleton variant="team" />;
  }

  if (!team) {
    return (
      <div className="settings-page min-h-screen p-4 sm:p-6">
        <p className="text-sm text-red-500">
          {error || "Team not found."}
        </p>
      </div>
    );
  }

  return (
    <div className="settings-page min-h-full w-full min-w-0 p-3 sm:p-5 lg:p-7">
      <style>{`
        .settings-page {
          --settings-bg: #f8f9fc;
          --settings-card: #ffffff;
          --settings-text: #111827;
          --settings-heading: #1f2937;
          --settings-muted: #6b7280;
          --settings-border: #e5e7eb;
          --settings-input: #ffffff;
          --settings-input-disabled: #f3f4f6;
          --settings-hover: #f3f4f6;
          --settings-tab-active: #ede9fe;
          --settings-tab-text: #7c3aed;
          --settings-code-bg: #f9fafb;
          --settings-divider: #f3f4f6;
          background: var(--settings-bg);
          color: var(--settings-text);
          transition: background-color 0.2s, color 0.2s;
        }

        [data-theme="dark"] .settings-page,
        .dark .settings-page {
          --settings-bg: #111827;
          --settings-card: #1b1d29;
          --settings-text: #e5e7eb;
          --settings-heading: #f3f4f6;
          --settings-muted: #9ca3af;
          --settings-border: #303443;
          --settings-input: #232634;
          --settings-input-disabled: #292c39;
          --settings-hover: #292c39;
          --settings-tab-active: #40305c;
          --settings-tab-text: #c084fc;
          --settings-code-bg: #232634;
          --settings-divider: #303443;
        }

        .settings-card {
          background: var(--settings-card);
          border: 1px solid var(--settings-border);
          color: var(--settings-text);
          border-radius: 14px;
          transition: background-color 0.2s, border-color 0.2s;
        }

        .settings-heading {
          color: var(--settings-heading);
        }

        .settings-muted {
          color: var(--settings-muted);
        }

        .settings-border {
          border-color: var(--settings-border);
        }

        .settings-divider {
          border-color: var(--settings-divider);
        }

        .settings-input {
          background: var(--settings-input);
          color: var(--settings-text);
          border: 1px solid var(--settings-border);
        }

        .settings-input::placeholder {
          color: var(--settings-muted);
        }

        .settings-input:disabled {
          background: var(--settings-input-disabled);
          opacity: 0.75;
          cursor: not-allowed;
        }

        .settings-input:focus {
          outline: none;
          border-color: #8b5cf6;
          box-shadow: 0 0 0 2px rgba(139, 92, 246, 0.12);
        }

        .settings-tab {
          color: var(--settings-muted);
          background: transparent;
        }

        .settings-tab:hover {
          background: var(--settings-hover);
        }

        .settings-tab-active {
          color: var(--settings-tab-text);
          background: var(--settings-tab-active);
          font-weight: 600;
        }

        .settings-code-input {
          background: var(--settings-code-bg);
          color: var(--settings-text);
          border: 1px solid var(--settings-border);
        }
      `}</style>

      {/* Page header */}
      <div className="mb-5 sm:mb-6">
        <h1 className="text-xl sm:text-2xl font-semibold settings-heading">
          Team Settings
        </h1>

        <p className="text-xs settings-muted mt-2">
          Manage your team details, members and workspace preferences.
        </p>
      </div>

      {/* Feedback */}
      {(error || success) && (
        <div
          className={`w-full max-w-5xl mb-4 rounded-lg px-3 sm:px-4 py-3 text-xs sm:text-sm ${
            error
              ? "bg-red-50 text-red-600 border border-red-100 dark:bg-red-950/30 dark:text-red-400 dark:border-red-900"
              : "bg-green-50 text-green-700 border border-green-100 dark:bg-green-950/30 dark:text-green-400 dark:border-green-900"
          }`}
        >
          {error || success}
        </div>
      )}

      <div className="grid w-full min-w-0 grid-cols-1 lg:grid-cols-[180px_minmax(0,1fr)] gap-4 sm:gap-5 max-w-5xl">
        {/* Settings tabs */}
        <aside className="flex w-full min-w-0 flex-nowrap gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0 h-fit">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`settings-tab shrink-0 text-left text-xs sm:text-sm px-3 py-3 rounded-lg whitespace-nowrap transition ${
                activeTab === tab
                  ? "settings-tab-active"
                  : ""
              } ${
                tab === "Danger zone" && activeTab !== tab
                  ? "text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
                  : ""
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
              <div className="settings-card w-full min-w-0 p-4 sm:p-5">
                <h2 className="text-sm font-semibold settings-heading">
                  Team information
                </h2>

                <p className="text-[10px] settings-muted mt-1 mb-5">
                  Update your team's basic information.
                </p>

                <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 mb-5">
                  <div className="w-12 h-12 rounded-xl bg-violet-600 text-white flex items-center justify-center text-lg font-bold shrink-0">
                    {teamName?.charAt(0)?.toUpperCase() || "T"}
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-semibold settings-heading">
                      {teamName || "Team"}
                    </p>

                    <p className="text-[9px] settings-muted mt-1">
                      Team icon upload is not configured in the current backend.
                    </p>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-xs font-semibold settings-heading mb-2">
                    Team name
                  </label>

                  <input
                    type="text"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    disabled={!isLeader}
                    className="settings-input w-full rounded-lg px-3 py-2.5 text-xs"
                    placeholder="Enter team name"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold settings-heading mb-2">
                    Team description
                  </label>

                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    disabled={!isLeader}
                    className="settings-input w-full rounded-lg px-3 py-3 text-xs resize-y"
                    placeholder="Enter team description"
                  />
                </div>

                <div className="flex flex-col-reverse sm:flex-row sm:justify-end border-t settings-divider mt-5 pt-4">
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={!isLeader || saving}
                    className="w-full sm:w-auto px-5 py-2.5 bg-violet-600 text-white rounded-lg text-xs sm:text-sm font-semibold hover:bg-violet-700 disabled:opacity-50"
                  >
                    {saving ? "Saving..." : "Save changes"}
                  </button>
                </div>

                {!isLeader && (
                  <p className="text-[10px] settings-muted mt-3">
                    Only the team leader can edit team information.
                  </p>
                )}
              </div>

              <div className="settings-card w-full min-w-0 p-4 sm:p-5">
                <h2 className="text-sm font-semibold settings-heading">
                  Team visibility
                </h2>

                <p className="text-[10px] settings-muted mt-2">
                  Visibility is not currently supported by your Team schema.
                  Add a visibility field and backend update logic before enabling
                  this setting.
                </p>
              </div>
            </div>
          )}

          {/* MEMBERS */}
          {activeTab === "Members & permissions" && (
            <div className="settings-card w-full min-w-0 p-4 sm:p-5">
              <h2 className="text-sm font-semibold settings-heading">
                Members & permissions
              </h2>

              <p className="text-xs settings-muted mt-2 mb-5">
                Current team members and their assigned roles.
              </p>

              <div className="space-y-3">
                {members.length === 0 ? (
                  <p className="text-xs settings-muted">
                    No team members found.
                  </p>
                ) : (
                  members.map((member, index) => (
                    <div
                      key={member._id || getMemberId(member) || index}
                      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3 border-t settings-divider pt-3"
                    >
                      <div className="w-full min-w-0">
                        <p className="text-xs font-semibold settings-heading truncate">
                          {getMemberName(member)}
                        </p>

                        <p className="text-[10px] settings-muted truncate">
                          {getMemberEmail(member)}
                        </p>
                      </div>

                      <span className="text-[10px] px-3 py-1 rounded-full bg-violet-100 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300 capitalize w-fit">
                        {member.role || "member"}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div className="border-t settings-divider mt-5 pt-4">
                <p className="text-[10px] settings-muted">
                  Your current Team model supports leader and member roles.
                  Fine-grained project permissions are not configured here.
                </p>
              </div>
            </div>
          )}

          {/* INVITATION CODE */}
          {activeTab === "Invitation code" && (
            <div className="settings-card w-full min-w-0 p-4 sm:p-5">
              <h2 className="text-sm font-semibold settings-heading">
                Invitation code
              </h2>

              <p className="text-xs settings-muted mt-2">
                Share this code with people you want to add to your team.
              </p>

              <div className="mt-5">
                <label className="text-xs font-medium settings-heading">
                  Team invitation code
                </label>

                <div className="flex flex-col sm:flex-row gap-2 mt-2">
                  <input
                    readOnly
                    value={team.inviteCode || ""}
                    placeholder="No invitation code"
                    className="settings-code-input flex-1 min-w-0 rounded-lg px-3 py-2.5 text-xs"
                  />

                  <button
                    type="button"
                    onClick={handleCopyCode}
                    disabled={!team.inviteCode}
                    className="w-full sm:w-auto px-4 py-2 bg-violet-600 text-white rounded-lg text-xs sm:text-sm disabled:opacity-50 hover:bg-violet-700"
                  >
                    Copy
                  </button>
                </div>

                {isLeader && (
                  <button
                    type="button"
                    onClick={handleRefreshCode}
                    disabled={actionLoading}
                    className="mt-4 w-full sm:w-auto px-4 py-2 border settings-border rounded-lg text-xs sm:text-sm settings-heading hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50"
                  >
                    {actionLoading ? "Please wait..." : "Generate new code"}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* NOTIFICATIONS */}
          {activeTab === "Notifications" && (
            <div className="settings-card w-full min-w-0 p-4 sm:p-5">
              <h2 className="text-sm font-semibold settings-heading">
                Notifications
              </h2>

              <p className="text-xs settings-muted mt-2">
                Notification preferences are not yet stored in your Team
                model or user preferences API.
              </p>
            </div>
          )}

          {/* DANGER ZONE */}
          {activeTab === "Danger zone" && (
            <div className="settings-card w-full min-w-0 p-4 sm:p-5 border-red-200 dark:border-red-900">
              <h2 className="text-sm font-semibold text-red-500">
                Danger zone
              </h2>

              <p className="text-xs settings-muted mt-2">
                These actions affect team membership and ownership.
              </p>

              {isLeader && (
                <>
                  <div className="border-t border-red-100 dark:border-red-900 mt-5 pt-5">
                    <h3 className="text-xs font-semibold settings-heading">
                      Delete this team
                    </h3>

                    <p className="text-xs settings-muted mt-2">
                      Permanently delete this team and its data.
                    </p>

                    <button
                      type="button"
                      onClick={handleDeleteTeam}
                      disabled={actionLoading}
                      className="mt-3 px-4 py-2 border border-red-200 dark:border-red-900 text-red-500 rounded-lg text-xs disabled:opacity-50 hover:bg-red-50 dark:hover:bg-red-950/30"
                    >
                      Delete team
                    </button>
                  </div>

                  <div className="border-t border-red-100 dark:border-red-900 mt-5 pt-5">
                    <h3 className="text-xs font-semibold settings-heading">
                      Transfer leadership
                    </h3>

                    <p className="text-xs settings-muted mt-2">
                      Select a member to become the new team leader.
                    </p>

                    <select
                      value={newLeaderId}
                      onChange={(e) => setNewLeaderId(e.target.value)}
                      className="settings-input w-full min-w-0 mt-3 rounded-lg px-3 py-2.5 text-xs sm:text-sm"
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
                      type="button"
                      onClick={handleTransferLeadership}
                      disabled={!newLeaderId || actionLoading}
                      className="mt-3 px-4 py-2 border settings-border settings-heading rounded-lg text-xs disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-gray-800"
                    >
                      Transfer leadership
                    </button>
                  </div>
                </>
              )}

              {!isLeader && (
                <div className="border-t border-red-100 dark:border-red-900 mt-5 pt-5">
                  <h3 className="text-xs font-semibold settings-heading">
                    Leave team
                  </h3>

                  <p className="text-xs settings-muted mt-2">
                    Leave this team and stop receiving team updates.
                  </p>

                  <button
                    type="button"
                    onClick={handleLeaveTeam}
                    disabled={actionLoading}
                    className="mt-3 px-4 py-2 border border-red-200 dark:border-red-900 text-red-500 rounded-lg text-xs disabled:opacity-50 hover:bg-red-50 dark:hover:bg-red-950/30"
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