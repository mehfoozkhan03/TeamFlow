
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { joinTeamService } from "../../Services/TeamServices";

import {
  Link2,
  ArrowRight,
  X,
  CircleHelp,
} from "lucide-react";

const JoinTeam = ({ orgId, onClose, onSuccess }) => {
  const navigate = useNavigate();

  const [inviteCode, setInviteCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!inviteCode.trim()) {
      setError("Please enter your team invitation code.");
      return;
    }

    if (!orgId) {
      setError("Organization ID is missing.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await joinTeamService(
        orgId,
        inviteCode.trim().toUpperCase()
      );

      if (response.success) {
        // Notify parent component
        onSuccess?.(response.team);

        // Close modal
        onClose?.();

        // Redirect to member dashboard
        navigate("/member/overview", {
          replace: true,
        });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to join team."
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

        <div className="mb-7 flex h-[58px] w-[58px] items-center justify-center rounded-2xl bg-purple-500/20 text-purple-400">
          <Link2 size={27} />
        </div>

        <h2
          id="join-team-title"
          className="text-3xl font-extrabold"
        >
          Join your Team
        </h2>

        <p className="mt-3 text-sm leading-6 text-slate-400">
          Enter the unique invitation code shared by your Team Owner or Admin.
        </p>

        <form onSubmit={handleSubmit} className="mt-9 space-y-6">
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-300">
              Team Invitation Code
              <span className="text-purple-500"> *</span>
            </label>

            <input
              type="text"
              required
              autoComplete="off"
              value={inviteCode}
              onChange={(e) => {
                setInviteCode(e.target.value.toUpperCase());
                setError("");
              }}
              placeholder="Enter your team invitation code"
              className="w-full rounded-[18px] border border-slate-700 bg-[#222633] px-4 py-4 text-sm outline-none focus:border-purple-500"
            />
          </div>

          <div className="flex items-start gap-3 rounded-[18px] bg-purple-500/10 p-4 text-xs leading-6 text-slate-300">
            <CircleHelp
              size={18}
              className="mt-0.5 shrink-0 text-purple-400"
            />

            <p>
              Ask your Team Owner or Admin for the invitation code.
              Make sure it belongs to this organization.
            </p>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-[18px] bg-purple-600 px-5 py-4 text-sm font-bold text-white transition hover:bg-purple-700 disabled:opacity-60"
          >
            {loading ? "Joining..." : "Join Team"}
            {!loading && <ArrowRight size={17} />}
          </button>
        </form>
      </div>
    </div>
  );
};

export default JoinTeam;
