
import { useState } from "react";
import {
  X,
  Users,
  FolderKanban,
  ArrowRight,
  Copy,
  Check,
  ShieldCheck,
  LoaderCircle,
} from "lucide-react";

import { createTeamService } from "../../Services/TeamServices";

const CreateTeamModal = ({
  isOpen,
  onClose,
  organizationId,
  onSuccess,
}) => {
  const [form, setForm] = useState({
    teamName: "",
    description: "",
    projectName: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [createdTeam, setCreatedTeam] = useState(null);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  // Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  // Reset modal
  const handleClose = () => {
    if (loading) return;

    setForm({
      teamName: "",
      description: "",
      projectName: "",
    });

    setCreatedTeam(null);
    setError("");
    setCopied(false);

    onClose?.();
  };

  // Create team
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!organizationId) {
      setError("Organization ID is missing.");
      return;
    }

    if (!form.teamName.trim()) {
      setError("Please enter a team name.");
      return;
    }

    if (!form.projectName.trim()) {
      setError("Please enter a project name.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await createTeamService(
        organizationId,
        {
          teamName: form.teamName.trim(),
          description: form.description.trim(),
          projectName: form.projectName.trim(),
        }
      );

      if (!response.success || !response.team) {
        setError(
          response.message || "Unable to create team."
        );
        return;
      }

      setCreatedTeam(response.team);

    } catch (err) {
      console.error("Create Team Error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  // Copy invitation code
  const handleCopy = async () => {
    if (!createdTeam?.inviteCode) return;

    try {
      await navigator.clipboard.writeText(
        createdTeam.inviteCode
      );

      setCopied(true);
    } catch {
      setError("Unable to copy invitation code.");
    }
  };

  // Finish
  const handleDone = () => {
    onSuccess?.(createdTeam);
    handleClose();
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (
          e.target === e.currentTarget &&
          !loading
        ) {
          handleClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-team-heading"
        className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-700 bg-[#191C28] text-white shadow-2xl"
      >

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-700 px-6 py-5">

          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-500/20 text-purple-400">
              <Users size={24} />
            </div>

            <div>
              <h2
                id="create-team-heading"
                className="text-lg font-bold"
              >
                {createdTeam
                  ? "Team Created"
                  : "Create New Team"}
              </h2>

              <p className="text-xs text-slate-400">
                {createdTeam
                  ? "Your team is ready."
                  : "Set up your team workspace."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* Success Screen */}
        {createdTeam ? (
          <div className="p-7 text-center">

            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-green-500/15 text-green-400">
              <ShieldCheck size={34} />
            </div>

            <h3 className="text-2xl font-bold">
              Team Created Successfully!
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              Your new team is ready for collaboration.
            </p>

            <div className="mt-7 rounded-2xl border border-slate-700 bg-slate-800/70 p-5 text-left">

              <p className="text-xs font-semibold text-slate-400">
                TEAM NAME
              </p>

              <p className="mt-2 text-lg font-bold">
                {createdTeam.teamName}
              </p>

              <div className="my-4 border-t border-slate-700" />

              <p className="text-xs font-semibold text-purple-400">
                INVITATION CODE
              </p>

              <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-purple-500/30 bg-purple-500/10 p-3">

                <span className="break-all font-mono text-xl font-bold tracking-wider text-purple-300">
                  {createdTeam.inviteCode || "Unavailable"}
                </span>

                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={!createdTeam.inviteCode}
                  className="flex shrink-0 items-center gap-2 rounded-lg bg-purple-600 px-3 py-2 text-xs font-bold text-white hover:bg-purple-700 disabled:opacity-50"
                >
                  {copied ? (
                    <>
                      <Check size={15} />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy size={15} />
                      Copy
                    </>
                  )}
                </button>
              </div>

              {createdTeam.inviteExpiresAt && (
                <p className="mt-4 text-xs text-slate-400">
                  Expires:{" "}
                  {new Date(
                    createdTeam.inviteExpiresAt
                  ).toLocaleDateString("en-IN")}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleDone}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-purple-600 py-4 text-sm font-bold text-white transition hover:bg-purple-700"
            >
              Done
              <ArrowRight size={17} />
            </button>

          </div>
        ) : (

          /* Create Team Form */
          <form
            onSubmit={handleSubmit}
            className="space-y-5 p-6"
          >

            {/* Team Name */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-300">
                Team Name *
              </label>

              <input
                type="text"
                name="teamName"
                value={form.teamName}
                onChange={handleChange}
                placeholder="e.g. Frontend Development"
                maxLength={80}
                required
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-purple-500"
              />
            </div>

            {/* Description */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-300">
                Team Description
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe your team's responsibilities..."
                rows={3}
                maxLength={500}
                className="w-full resize-none rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-purple-500"
              />
            </div>

            {/* Project Name */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-300">
                Initial Project Name *
              </label>

              <div className="relative">
                <FolderKanban
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-400"
                />

                <input
                  type="text"
                  name="projectName"
                  value={form.projectName}
                  onChange={handleChange}
                  placeholder="e.g. TeamFlow Website"
                  maxLength={120}
                  required
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-purple-500"
                />
              </div>
            </div>

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
              >
                {error}
              </div>
            )}

            {/* Footer */}
            <div className="flex justify-end gap-3 border-t border-slate-700 pt-5">

              <button
                type="button"
                onClick={handleClose}
                disabled={loading}
                className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-300 hover:bg-slate-800 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <LoaderCircle
                      size={17}
                      className="animate-spin"
                    />
                    Creating...
                  </>
                ) : (
                  <>
                    Create Team
                    <ArrowRight size={17} />
                  </>
                )}
              </button>

            </div>
          </form>
        )}

      </div>
    </div>
  );
};

export default CreateTeamModal;
