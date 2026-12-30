import { useEffect, useRef, useState, useCallback } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";

import {
  Users,
  Crown,
  FolderKanban,
  MoreHorizontal,
  Copy,
  Check,
  X,
  CalendarDays,
  RefreshCw,
} from "lucide-react";

import { useTheme } from "../../../Context/ThemeContext";

import PageHeader from "../Components/PageHeader";
import CreateTeamModal from "../../../Components/Modals/CreateTeamModal";

import { getOrganizationTeams } from "../../../Services/TeamServices";

const LOADING_DURATION = 1000;

const TeamsSkeleton = ({ cardStyle, isDark }) => {
  const bar = isDark ? "bg-slate-700/80" : "bg-slate-200/80";

  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {[0, 1, 2, 3, 4, 5].map((card) => (
        <div
          key={card}
          className={`rounded-2xl border p-6 ${cardStyle}`}
        >
          <div className="flex items-center justify-between">
            <div className={`h-12 w-12 animate-pulse rounded-xl ${bar}`} />
            <div className={`h-8 w-8 animate-pulse rounded-lg ${bar}`} />
          </div>

          <div className={`mt-5 h-5 w-40 animate-pulse rounded ${bar}`} />
          <div className={`mt-2 h-4 w-full animate-pulse rounded ${bar}`} />
          <div className={`mt-1.5 h-4 w-2/3 animate-pulse rounded ${bar}`} />

          <div className="mt-5 space-y-2.5">
            <div className={`h-4 w-36 animate-pulse rounded ${bar}`} />
            <div className={`h-4 w-44 animate-pulse rounded ${bar}`} />
          </div>

          <div
            className={`mt-5 flex justify-between border-t pt-4 ${
              isDark ? "border-slate-700" : "border-slate-100"
            }`}
          >
            <div className={`h-4 w-20 animate-pulse rounded ${bar}`} />
            <div className={`h-4 w-12 animate-pulse rounded ${bar}`} />
          </div>
        </div>
      ))}
    </div>
  );
};

export const Teams = () => {
  const { organizationId } = useOutletContext();
  const navigate = useNavigate();
  const { theme } = useTheme();

  const isDark = theme === "dark";

  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [createTeamOpen, setCreateTeamOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [copied, setCopied] = useState(false);

  const loadingTimeoutRef = useRef(null);

  // Theme styles
  const pageStyle = isDark
    ? "bg-[#171923] text-slate-100"
    : "bg-[#f7f8fc] text-slate-900";

  const cardStyle = isDark
    ? "border-slate-700 bg-[#202433]"
    : "border-slate-200 bg-white";

  const headingStyle = isDark
    ? "text-slate-100"
    : "text-slate-900";

  const descriptionStyle = isDark
    ? "text-slate-400"
    : "text-slate-500";

  const mutedStyle = isDark
    ? "text-slate-400"
    : "text-slate-500";

  useEffect(() => {
    return () => {
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
    };
  }, []);

  // Fetch organization teams
  const fetchTeams = useCallback(
    async ({ isRefresh = false } = {}) => {
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
        loadingTimeoutRef.current = null;
      }

      if (!organizationId) {
        setTeams([]);
        setError("Organization ID is missing.");
        setLoading(false);
        setRefreshing(false);
        return;
      }

      const startTime = Date.now();

      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }
        setError("");

        const response = await getOrganizationTeams(organizationId);

        console.log("Teams API Response:", response);

        const teamList = Array.isArray(response)
          ? response
          : Array.isArray(response?.teams)
            ? response.teams
            : Array.isArray(response?.data?.teams)
              ? response.data.teams
              : Array.isArray(response?.data)
                ? response.data
                : [];

        setTeams(teamList);
      } catch (err) {
        console.error("Fetch Teams Error:", err);

        setError(
          err?.response?.data?.message ||
            err?.response?.data?.msg ||
            err?.message ||
            "Failed to load teams."
        );

        setTeams([]);
      } finally {
        setRefreshing(false);

        if (!isRefresh) {
          const elapsedTime = Date.now() - startTime;
          const remainingTime = Math.max(0, LOADING_DURATION - elapsedTime);

          loadingTimeoutRef.current = setTimeout(() => {
            setLoading(false);
            loadingTimeoutRef.current = null;
          }, remainingTime);
        } else {
          setLoading(false);
        }
      }
    },
    [organizationId]
  );

  useEffect(() => {
    fetchTeams({ isRefresh: false });
  }, [fetchTeams]);

  // Create team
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
      await navigator.clipboard.writeText(selectedTeam.inviteCode);
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (err) {
      console.error("Copy Invitation Code Error:", err);
    }
  };

  return (
    <div
      className={`min-h-screen px-4 py-4 transition-colors duration-300 ${pageStyle}`}
    >
      {/* Page Header */}
      <PageHeader
        title="Teams"
        description="Manage teams and their assigned leaders."
        action="Create Team"
        onAction={handleCreateTeam}
        loading={loading}
      />

      {/* Refresh and status */}
      <div className="mb-5 flex justify-end">
        <button
          type="button"
          onClick={() => fetchTeams({ isRefresh: true })}
          disabled={loading || refreshing}
          className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
            isDark
              ? "border-slate-700 bg-[#202433] text-slate-300 hover:bg-slate-700"
              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
          }`}
        >
          <RefreshCw
            size={16}
            className={loading || refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Loading */}
      {loading ? (
        <TeamsSkeleton cardStyle={cardStyle} isDark={isDark} />
      ) : error ? (
        /* Error */
        <div
          className={`rounded-xl border p-5 text-center ${
            isDark
              ? "border-red-900/60 bg-red-950/30 text-red-300"
              : "border-red-200 bg-red-50 text-red-600"
          }`}
        >
          <p className="text-sm">{error}</p>

          <button
            type="button"
            onClick={() => fetchTeams({ isRefresh: true })}
            className="mt-3 text-sm font-semibold underline"
          >
            Retry
          </button>
        </div>
      ) : teams.length === 0 ? (
        /* Empty State */
        <div
          className={`rounded-2xl border border-dashed py-16 text-center ${cardStyle}`}
        >
          <Users
            size={35}
            className={`mx-auto mb-3 ${mutedStyle}`}
          />

          <h3 className={`font-semibold ${headingStyle}`}>
            No teams found
          </h3>

          <p className={`mt-2 text-sm ${descriptionStyle}`}>
            Create your first team to start collaborating.
          </p>

          <button
            type="button"
            onClick={handleCreateTeam}
            className="mt-5 rounded-lg bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-700"
          >
            Create Team
          </button>
        </div>
      ) : (
        /* Teams Grid */
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {teams.map((team) => (
            <div
              key={team._id}
              className={`rounded-2xl border p-6 transition duration-200 hover:-translate-y-0.5 hover:shadow-md ${cardStyle}`}
            >
              {/* Card Header */}
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                    isDark
                      ? "bg-purple-500/15 text-purple-400"
                      : "bg-purple-50 text-purple-600"
                  }`}
                >
                  <Users size={23} />
                </div>

                {/* Menu */}
                <div className="relative">
                  <button
                    type="button"
                    aria-label="Team options"
                    onClick={() =>
                      setActiveMenu(
                        activeMenu === team._id ? null : team._id
                      )
                    }
                    className={`rounded-lg p-2 transition ${
                      isDark
                        ? "text-slate-400 hover:bg-slate-700"
                        : "text-slate-500 hover:bg-slate-100"
                    }`}
                  >
                    <MoreHorizontal size={20} />
                  </button>

                  {activeMenu === team._id && (
                    <div
                      className={`absolute right-0 top-10 z-30 w-56 rounded-xl border p-2 shadow-xl ${cardStyle}`}
                    >
                      <button
                        type="button"
                        onClick={() => handleViewCode(team)}
                        className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium transition ${
                          isDark
                            ? "text-slate-300 hover:bg-purple-500/15 hover:text-purple-400"
                            : "text-slate-700 hover:bg-purple-50 hover:text-purple-600"
                        }`}
                      >
                        <Copy size={17} />
                        View Invitation Code
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Team Name */}
              <h2 className={`mt-5 font-bold ${headingStyle}`}>
                {team.teamName || "Unnamed Team"}
              </h2>

              {/* Description */}
              <p className={`mt-1 text-sm ${descriptionStyle}`}>
                {team.description || "No description available"}
              </p>

              {/* Leader */}
              <div className="mt-4 flex items-center gap-2">
                <Crown size={17} className="text-amber-500" />

                <span className={`text-sm ${mutedStyle}`}>
                  Leader:
                </span>

                <span
                  className={`text-sm font-semibold ${headingStyle}`}
                >
                  {team.leader?.name || "Not assigned"}
                </span>
              </div>

              {/* Project */}
              <div className="mt-3 flex items-center gap-2">
                <FolderKanban
                  size={17}
                  className="text-purple-500"
                />

                <span className={`text-sm ${descriptionStyle}`}>
                  {team.projectName || "No project assigned"}
                </span>
              </div>

              {/* Footer */}
              <div
                className={`mt-5 flex justify-between border-t pt-4 text-sm ${
                  isDark
                    ? "border-slate-700"
                    : "border-slate-100"
                }`}
              >
                <span className={mutedStyle}>
                  {team.members?.length || 0} Members
                </span>

                <span className="font-semibold text-purple-500">
                  Team
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Team Modal */}
      <CreateTeamModal
        isOpen={createTeamOpen}
        onClose={() => setCreateTeamOpen(false)}
        organizationId={organizationId}
        onSuccess={async (team) => {
          console.log("Team created:", team);
          setCreateTeamOpen(false);
          await fetchTeams({ isRefresh: true });
        }}
      />

      {/* Invitation Code Modal */}
      {selectedTeam && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedTeam(null);
            }
          }}
        >
          <div
            className={`w-full max-w-md rounded-2xl border p-7 shadow-2xl ${
              isDark
                ? "border-slate-700 bg-[#202433]"
                : "border-slate-200 bg-white"
            }`}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className={`text-xl font-bold ${headingStyle}`}>
                  Team Invitation
                </h2>

                <p className={`mt-1 text-sm ${descriptionStyle}`}>
                  {selectedTeam.teamName}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedTeam(null)}
                className={`rounded-lg p-2 transition ${
                  isDark
                    ? "text-slate-400 hover:bg-slate-700"
                    : "text-slate-500 hover:bg-slate-100"
                }`}
              >
                <X size={20} />
              </button>
            </div>

            {/* Invitation Code */}
            <div className="mt-7">
              <label className="text-xs font-bold tracking-wider text-purple-500">
                INVITATION CODE
              </label>

              {selectedTeam.inviteCode ? (
                <div
                  className={`mt-3 flex items-center justify-between gap-3 rounded-xl border p-4 ${
                    isDark
                      ? "border-purple-500/30 bg-purple-500/10"
                      : "border-purple-200 bg-purple-50"
                  }`}
                >
                  <span
                    className={`break-all font-mono text-2xl font-bold tracking-wider ${
                      isDark
                        ? "text-purple-300"
                        : "text-purple-700"
                    }`}
                  >
                    {selectedTeam.inviteCode}
                  </span>

                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="flex shrink-0 items-center gap-2 rounded-lg bg-purple-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-purple-700"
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
                <p
                  className={`mt-3 rounded-lg p-4 text-sm ${
                    isDark
                      ? "bg-red-950/40 text-red-300"
                      : "bg-red-50 text-red-600"
                  }`}
                >
                  Invitation code is missing from the API response.
                </p>
              )}
            </div>

            {/* Expiry Date */}
            {selectedTeam.inviteExpiresAt && (
              <div
                className={`mt-5 flex flex-wrap items-center gap-2 text-sm ${descriptionStyle}`}
              >
                <CalendarDays
                  size={17}
                  className="text-purple-500"
                />

                Expires on:

                <span className={`font-semibold ${headingStyle}`}>
                  {new Date(
                    selectedTeam.inviteExpiresAt
                  ).toLocaleDateString("en-IN")}
                </span>
              </div>
            )}

            {/* Modal Footer */}
            <button
              type="button"
              onClick={() => setSelectedTeam(null)}
              className={`mt-7 w-full rounded-xl px-5 py-3 font-semibold transition ${
                isDark
                  ? "bg-slate-100 text-slate-900 hover:bg-white"
                  : "bg-slate-900 text-white hover:bg-slate-800"
              }`}
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};