
import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { createTeamService } from "../../Services/TeamServices";

import {
  Users,
  ArrowRight,
  X,
  FolderKanban,
  Copy,
  Check,
  CalendarDays,
  ShieldCheck,
} from "lucide-react";

const CreateTeam = ({ orgId: propOrgId, onClose, onSuccess }) => {
  const { orgId: routeOrgId } = useParams();
  const navigate = useNavigate();

  const orgId = propOrgId || routeOrgId;

  const [teamData, setTeamData] = useState({
    teamName: "",
    description: "",
    projectName: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [createdTeam, setCreatedTeam] = useState(null);
  const [copied, setCopied] = useState(false);

  // Close modal
  const handleClose = () => {
    if (typeof onClose === "function") {
      onClose();
    } else if (orgId) {
      navigate(`/org/${orgId}`);
    }
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setTeamData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  // Create Team
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!orgId) {
      setError("Organization ID is missing.");
      return;
    }

    if (!teamData.teamName.trim()) {
      setError("Please enter your team name.");
      return;
    }

    if (!teamData.projectName.trim()) {
      setError("Please enter your project name.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await createTeamService(orgId, {
        teamName: teamData.teamName.trim(),
        description: teamData.description.trim(),
        projectName: teamData.projectName.trim(),
      });

      console.log("Create Team Response:", response);

      if (!response.success || !response.team) {
        setError(response.message || "Failed to create team.");
        return;
      }

      // Save team and show invitation code
      setCreatedTeam(response.team);

      // Do not redirect here.
      // User will redirect after clicking Go to Leader Dashboard.

    } catch (err) {
      console.error(
        "Create Team API Error:",
        err.response?.data || err
      );

      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to create team."
      );
    } finally {
      setLoading(false);
    }
  };

  // Copy invitation code
  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(createdTeam.inviteCode);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (err) {
      console.error("Copy failed:", err);
      setError("Unable to copy invitation code.");
    }
  };

  // Navigate after user clicks Done
  const handleGoToDashboard = () => {
    if (typeof onSuccess === "function") {
      onSuccess(createdTeam);
    } else {
      navigate("/leader/overview", {
        replace: true,
        state: {
          organizationId: orgId,
          teamId: createdTeam?._id || createdTeam?.team?._id,
          team: createdTeam,
        },
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !loading) {
          handleClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-team-title"
        className="relative max-h-[90vh] w-full max-w-[540px] overflow-y-auto rounded-[26px] bg-[#171923] p-7 text-white shadow-2xl sm:p-9"
      >
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <span className="text-[11px] font-bold tracking-[2px] text-purple-500">
            {createdTeam ? "TEAM CREATED" : "NEW TEAM"}
          </span>

          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-400 hover:bg-white/10"
          >
            <X size={20} />
          </button>
        </div>

        {/* SUCCESS SCREEN */}
        {createdTeam ? (
          <div className="text-center">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-500/15 text-green-400">
              <ShieldCheck size={42} />
            </div>

            <h2 className="text-3xl font-extrabold">
              Team Created!
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-400">
              Your team has been created successfully.
              Share the invitation code with your colleagues.
            </p>

            {/* Team Details */}
            <div className="mt-8 rounded-2xl border border-slate-700 bg-[#222633] p-5 text-left">
              <p className="text-xs text-slate-400">
                TEAM NAME
              </p>

              <h3 className="mt-2 text-xl font-bold text-white">
                {createdTeam.teamName}
              </h3>

              <div className="my-5 border-t border-slate-700" />

              <p className="text-xs font-semibold tracking-wider text-purple-400">
                TEAM INVITATION CODE
              </p>

              <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-purple-500/40 bg-purple-500/10 p-4">
                <span className="break-all font-mono text-2xl font-bold tracking-widest text-purple-300">
                  {createdTeam.inviteCode || "Code unavailable"}
                </span>

                <button
                  type="button"
                  onClick={handleCopyCode}
                  disabled={!createdTeam.inviteCode}
                  className="flex shrink-0 items-center gap-2 rounded-lg bg-purple-600 px-3 py-2 text-sm font-semibold text-white hover:bg-purple-700 disabled:opacity-50"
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

              {/* Expiry Date */}
              {createdTeam.inviteExpiresAt && (
                <div className="mt-5 flex items-center gap-2 text-sm text-slate-400">
                  <CalendarDays
                    size={17}
                    className="text-purple-400"
                  />

                  Invitation expires:{" "}
                  <span className="text-white">
                    {new Date(
                      createdTeam.inviteExpiresAt
                    ).toLocaleDateString("en-IN")}
                  </span>
                </div>
              )}
            </div>

            <p className="mt-5 text-xs leading-5 text-slate-400">
              Anyone with this code can join your team,
              provided they are an active member of this organization.
            </p>

            {/* Go to Leader Dashboard */}
            <button
              type="button"
              onClick={handleGoToDashboard}
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-[18px] bg-purple-600 px-5 py-4 text-sm font-bold text-white transition hover:bg-purple-700"
            >
              Go to Leader Dashboard
              <ArrowRight size={17} />
            </button>
          </div>
        ) : (
          /* CREATE TEAM FORM */
          <>
            <div className="mb-7 flex h-[58px] w-[58px] items-center justify-center rounded-2xl bg-purple-500/20 text-purple-400">
              <Users size={27} />
            </div>

            <h2
              id="create-team-title"
              className="text-3xl font-extrabold"
            >
              Create your Team
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-400">
              Set up your team and start collaborating with your members.
            </p>

            <form
              onSubmit={handleSubmit}
              className="mt-9 space-y-6"
            >
              {/* Team Name */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-300">
                  Team Name <span className="text-purple-500">*</span>
                </label>

                <input
                  type="text"
                  name="teamName"
                  required
                  maxLength={80}
                  value={teamData.teamName}
                  onChange={handleChange}
                  placeholder="e.g. Frontend Development"
                  className="w-full rounded-[18px] border border-slate-700 bg-[#222633] px-4 py-4 text-sm outline-none focus:border-purple-500"
                />
              </div>

              {/* Description */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-300">
                  Team Description
                </label>

                <textarea
                  name="description"
                  rows={3}
                  maxLength={500}
                  value={teamData.description}
                  onChange={handleChange}
                  placeholder="Describe what your team does..."
                  className="w-full resize-none rounded-[18px] border border-slate-700 bg-[#222633] px-4 py-4 text-sm outline-none focus:border-purple-500"
                />
              </div>

              {/* Project Name */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-300">
                  Project Name
                </label>

                <div className="relative">
                  <FolderKanban
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-400"
                  />

                  <input
                    type="text"
                    name="projectName"
                    required
                    maxLength={120}
                    value={teamData.projectName}
                    onChange={handleChange}
                    placeholder="e.g. TeamFlow Website"
                    className="w-full rounded-[18px] border border-slate-700 bg-[#222633] py-4 pl-11 pr-4 text-sm outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              {/* Error */}
              {error && (
                <p role="alert" className="text-sm text-red-400">
                  {error}
                </p>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-[18px] bg-purple-600 px-5 py-4 text-sm font-bold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Creating..." : "Create Team"}

                {!loading && <ArrowRight size={17} />}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default CreateTeam;
