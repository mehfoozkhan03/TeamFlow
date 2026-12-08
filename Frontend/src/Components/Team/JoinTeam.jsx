
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { joinTeamService } from "../../Services/TeamServices";

import {
  Link2,
  ArrowRight,
  X,
  CircleHelp,
  Loader2,
} from "lucide-react";

const JoinTeam = ({
  orgId: propOrgId,
  onClose,
  onSuccess,
}) => {
  const navigate = useNavigate();
  const params = useParams();

  // Get organization ID from props or URL
  const organizationId =
    propOrgId ||
    params.organizationId ||
    params.orgId;

  const [inviteCode, setInviteCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Debug organization ID
  console.log("JoinTeam Props Organization ID:", propOrgId);
  console.log("JoinTeam URL Parameters:", params);
  console.log("Final Organization ID:", organizationId);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate invitation code
    if (!inviteCode.trim()) {
      setError("Please enter your team invitation code.");
      return;
    }

    // Validate organization ID
    if (!organizationId) {
      setError(
        "Organization ID is missing. Please reopen team onboarding."
      );
      return;
    }

    try {
      setLoading(true);
      setError("");

      const formattedCode = inviteCode.trim().toUpperCase();

      console.log("Joining Organization:", organizationId);
      console.log("Invitation Code:", formattedCode);

      // API request
      const response = await joinTeamService(
        organizationId,
        formattedCode
      );

      console.log("Join Team Response:", response);

      if (!response?.success) {
        throw new Error(
          response?.message || "Unable to join team."
        );
      }

      // Notify parent component
      onSuccess?.(response.team);

      // Close modal
      onClose?.();

      // Redirect after successful joining
      navigate("/member/overview", {
        replace: true,
        state: {
          team: response.team,
          organizationId,
        },
      });

    } catch (err) {
      console.error(
        "Join Team Error:",
        err.response?.data || err
      );

      setError(
        err.response?.data?.message ||
        err.message ||
        "Failed to join team. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !loading) {
          onClose?.();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="join-team-title"
        className="relative max-h-[90vh] w-full max-w-[540px] overflow-y-auto rounded-[26px] bg-[#171923] p-7 text-white shadow-2xl sm:p-9"
      >
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <span className="text-[11px] font-bold tracking-[2px] text-purple-500">
            JOIN A TEAM
          </span>

          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-400 hover:bg-white/10"
          >
            <X size={20} />
          </button>
        </div>

        {/* Icon */}
        <div className="mb-7 flex h-[58px] w-[58px] items-center justify-center rounded-2xl bg-purple-500/20 text-purple-400">
          <Link2 size={27} />
        </div>

        {/* Title */}
        <h2
          id="join-team-title"
          className="text-3xl font-extrabold"
        >
          Join your Team
        </h2>

        <p className="mt-3 text-sm leading-6 text-slate-400">
          Enter the unique invitation code shared by your Team
          Owner or Admin.
        </p>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="mt-9 space-y-6"
        >
          <div>
            <label
              htmlFor="team-invite-code"
              className="mb-2 block text-xs font-semibold text-slate-300"
            >
              Team Invitation Code
              <span className="text-purple-500"> *</span>
            </label>

            <input
              id="team-invite-code"
              type="text"
              required
              autoComplete="off"
              value={inviteCode}
              disabled={loading}
              onChange={(e) => {
                setInviteCode(e.target.value.toUpperCase());
                setError("");
              }}
              placeholder="Enter your team invitation code"
              className="w-full rounded-[18px] border border-slate-700 bg-[#222633] px-4 py-4 text-sm outline-none focus:border-purple-500 disabled:opacity-60"
            />
          </div>

          {/* Information */}
          <div className="flex items-start gap-3 rounded-[18px] bg-purple-500/10 p-4 text-xs leading-6 text-slate-300">
            <CircleHelp
              size={18}
              className="mt-0.5 shrink-0 text-purple-400"
            />

            <p>
              Ask your Team Owner or Admin for the invitation
              code. Make sure it belongs to this organization.
            </p>
          </div>

          {/* Error */}
          {error && (
            <p
              role="alert"
              className="text-sm text-red-400"
            >
              {error}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || !organizationId}
            className="flex w-full items-center justify-center gap-2 rounded-[18px] bg-purple-600 px-5 py-4 text-sm font-bold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Joining...
              </>
            ) : (
              <>
                Join Team
                <ArrowRight size={17} />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default JoinTeam;
