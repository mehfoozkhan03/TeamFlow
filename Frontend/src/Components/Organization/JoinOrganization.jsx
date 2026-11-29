
import { useState } from "react";
import { Link, X, ArrowRight } from "lucide-react";
import { joinOrganization } from "../../Services/OrganizationServices";

const JoinOrganization = ({ onClose, onSuccess }) => {
  const [inviteCode, setInviteCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!inviteCode.trim()) {
      setError("Please enter an organization code");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await joinOrganization({
        organizationCode: inviteCode.trim().toUpperCase(),
      });

      const organizationId = response.data.organization?._id;

      if (!organizationId) {
        throw new Error("Organization ID was not returned by the server");
      }

      onSuccess(organizationId);

    } catch (err) {
      console.error("Join organization error:", err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.msg ||
        err.message ||
        "Failed to join organization"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !loading) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="join-org-title"
        className="relative max-h-[90vh] w-full max-w-[540px] overflow-y-auto rounded-[26px] bg-[#171923] p-7 text-white shadow-2xl sm:p-9"
      >
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-purple-500" />
            <span className="text-[11px] font-bold tracking-[2px] text-purple-500">
              JOIN AN ORGANIZATION
            </span>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-400 hover:bg-white/10"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mb-8 flex h-[62px] w-[62px] items-center justify-center rounded-2xl bg-purple-500/20 text-purple-400">
          <Link size={27} />
        </div>

        <h2
          id="join-org-title"
          className="text-3xl font-extrabold tracking-tight"
        >
          Join your Organization
        </h2>

        <p className="mt-3 text-sm leading-6 text-slate-400">
          Enter the unique organization code shared by your
          Organization Owner or Admin.
        </p>

        <form onSubmit={handleSubmit} className="mt-9 space-y-6">
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-300">
              Organization Invitation Code
              <span className="text-purple-500"> *</span>
            </label>

            <input
              type="text"
              required
              maxLength={30}
              value={inviteCode}
              onChange={(e) => {
                setInviteCode(e.target.value.toUpperCase());
                setError("");
              }}
              placeholder="e.g. ORG-80A4A390"
              className="w-full rounded-[18px] border border-slate-700 bg-[#222633] px-4 py-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10"
            />
          </div>

          <div className="rounded-xl bg-purple-500/10 p-4 text-sm leading-6 text-slate-300">
            Ask your Organization Owner or Admin for the
            organization code. You will join with the member role.
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-[18px] bg-purple-600 px-5 py-4 text-sm font-bold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Joining..." : "Join Organization"}
            {!loading && <ArrowRight size={17} />}
          </button>
        </form>
      </div>
    </div>
  );
};

export default JoinOrganization;
