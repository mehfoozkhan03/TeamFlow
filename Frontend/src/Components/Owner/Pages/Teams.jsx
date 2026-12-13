
import { useEffect, useState } from "react";
import { useParams, useNavigate, useOutletContext } from "react-router-dom";

import {
  Users,
  Crown,
  FolderKanban,
  MoreHorizontal,
  Copy,
  Check,
  X,
  CalendarDays,
} from "lucide-react";

import PageHeader from "../Components/PageHeader";
import { getOrganizationTeams } from "../../../Services/TeamServices";
import CreateTeamModal from "../../../Components/Modals/CreateTeamModal";


export const Teams = () => {
  const { organizationId } = useOutletContext();
  const navigate = useNavigate();

  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [createTeamOpen, setCreateTeamOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [copied, setCopied] = useState(false);

  // Fetch organization teams
  const fetchTeams = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getOrganizationTeams(organizationId);

      console.log("Teams API Response:", response);

      setTeams(response.teams || []);
    } catch (error) {
      console.error("Fetch Teams Error:", error);

      setError(
        error.response?.data?.message || "Failed to load teams."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (organizationId) {
      fetchTeams();
    }
  }, [organizationId]);

  // Create team navigation
  const handleCreateTeam = () => {
  setCreateTeamOpen(true);
};

  // Open invitation code
  const handleViewCode = (team) => {
    setSelectedTeam(team);
    setActiveMenu(null);
    setCopied(false);
  };

  // Copy invitation code
  const handleCopyCode = async () => {
    if (!selectedTeam?.inviteCode) return;

    try {
      await navigator.clipboard.writeText(
        selectedTeam.inviteCode
      );

      setCopied(true);

      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Copy Invitation Code Error:", error);
    }
  };

  return (
    <div className="py-3 px-4">
      <PageHeader
        title="Teams"
        description="Manage teams and their assigned leaders."
        action="Create Team"
        onAction={handleCreateTeam}
      />

      {loading ? (
        <div className="py-12 text-center text-slate-500">
          Loading teams...
        </div>
      ) : error ? (
        <div className="py-12 text-center text-red-500">
          {error}
        </div>
      ) : teams.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <Users
            size={35}
            className="mx-auto mb-3 text-slate-400"
          />

          <h3 className="font-semibold text-slate-800">
            No teams found
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Create your first team to start collaborating.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {teams.map((team) => (
            <div
              key={team._id}
              className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:shadow-md"
            >
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                  <Users size={23} />
                </div>

                <div className="relative">
                  <button
                    type="button"
                    aria-label="Team options"
                    onClick={() =>
                      setActiveMenu(
                        activeMenu === team._id ? null : team._id
                      )
                    }
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                  >
                    <MoreHorizontal size={20} />
                  </button>

                  {activeMenu === team._id && (
                    <div className="absolute right-0 top-10 z-30 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                      <button
                        type="button"
                        onClick={() => handleViewCode(team)}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium text-slate-700 hover:bg-purple-50 hover:text-purple-600"
                      >
                        <Copy size={17} />
                        View Invitation Code
                      </button>
                    </div>
                  )}
                </div>
              </div>
                    
              {/* Team name */}
              <h2 className="mt-5 font-bold text-slate-900">
                {team.teamName}
              </h2>

              {/* Description */}
              <p className="mt-1 text-sm text-slate-500">
                {team.description || "No description available"}
              </p>

              {/* Leader */}
              <div className="mt-4 flex items-center gap-2">
                <Crown size={17} className="text-amber-500" />

                <span className="text-sm text-slate-500">
                  Leader:
                </span>

                <span className="text-sm font-semibold text-slate-800">
                  {team.leader?.name || "Not assigned"}
                </span>
              </div>

              {/* Project */}
              <div className="mt-3 flex items-center gap-2">
                <FolderKanban
                  size={17}
                  className="text-purple-500"
                />

                <span className="text-sm text-slate-600">
                  {team.projectName || "No project assigned"}
                </span>
              </div>

              {/* Footer */}
              <div className="mt-5 flex justify-between border-t border-slate-100 pt-4 text-sm">
                <span className="text-slate-500">
                  {team.members?.length || 0} Members
                </span>

                <span className="font-semibold text-purple-600">
                  Team
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
        <CreateTeamModal
      isOpen={createTeamOpen}
      onClose={() => setCreateTeamOpen(false)}
      organizationId={organizationId}
      onSuccess={async (team) => {
        console.log("Team created:", team);
        await fetchTeams();
      }}
    />

      {/* Invitation Code Modal */}
      {selectedTeam && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedTeam(null);
            }
          }}
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Team Invitation
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {selectedTeam.teamName}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedTeam(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-7">
              <label className="text-xs font-bold tracking-wider text-purple-600">
                INVITATION CODE
              </label>

              {selectedTeam.inviteCode ? (
                <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-purple-200 bg-purple-50 p-4">
                  <span className="break-all font-mono text-2xl font-bold tracking-wider text-purple-700">
                    {selectedTeam.inviteCode}
                  </span>

                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="flex shrink-0 items-center gap-2 rounded-lg bg-purple-600 px-3 py-2 text-sm font-semibold text-white hover:bg-purple-700"
                  >
                    {copied ? (
                      <>
                        <Check size={16} />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy size={16} />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <p className="mt-3 rounded-lg bg-red-50 p-4 text-sm text-red-600">
                  Invitation code is missing from the API response.
                </p>
              )}
            </div>

            {selectedTeam.inviteExpiresAt && (
              <div className="mt-5 flex items-center gap-2 text-sm text-slate-500">
                <CalendarDays
                  size={17}
                  className="text-purple-500"
                />

                Expires on:

                <span className="font-semibold text-slate-800">
                  {new Date(
                    selectedTeam.inviteExpiresAt
                  ).toLocaleDateString("en-IN")}
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={() => setSelectedTeam(null)}
              className="mt-7 w-full rounded-xl bg-slate-900 px-5 py-3 font-semibold text-white hover:bg-slate-800"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
