
import { useState } from "react";
import {
  Users,
  ArrowRight,
  X,
} from "lucide-react";

import { createOrganization } from "../../Services/OrganizationServices";

const CreateOrganization = ({ onClose, onSuccess }) => {
  const [orgData, setOrgData] = useState({
    name: "",
    description: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const name = orgData.name.trim();
    const description = orgData.description.trim();

    if (!name) {
      setError("Organization name is required");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await createOrganization({
        name,
        description,
      });

      const organizationId = response.data?.organization?._id;

      if (!organizationId) {
        throw new Error(
          "Organization ID was not returned by the server"
        );
      }

      onSuccess?.(organizationId);
    } catch (err) {
      console.error("Create organization error:", err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.msg ||
        err.message ||
        "Failed to create organization"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !loading) {
          onClose?.();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-org-title"
        className="relative max-h-[90vh] w-full max-w-[540px] overflow-y-auto rounded-[26px] bg-white p-7 shadow-2xl sm:p-9"
      >
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#7c2cf5]" />

            <span className="text-[11px] font-bold tracking-[2px] text-[#7c2cf5]">
              NEW ORGANIZATION
            </span>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mb-8 flex h-[58px] w-[58px] items-center justify-center rounded-2xl bg-[#f1e7ff] text-[#8738f5]">
          <Users size={27} />
        </div>

        <h2
          id="create-org-title"
          className="text-3xl font-extrabold tracking-tight text-[#19172b]"
        >
          Create your Organization
        </h2>

        <p className="mt-3 text-sm leading-6 text-[#7c879a]">
          Set up your organization now. You can create or join a team
          in the next step.
        </p>

        <form onSubmit={handleSubmit} className="mt-9 space-y-6">
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-700">
              Organization Name
              <span className="text-purple-600"> *</span>
            </label>

            <input
              type="text"
              required
              maxLength={160}
              value={orgData.name}
              onChange={(e) => {
                setOrgData((prev) => ({
                  ...prev,
                  name: e.target.value,
                }));
                setError("");
              }}
              placeholder="e.g. TeamFlow Technologies"
              className="w-full rounded-[18px] border border-[#e9e7ef] px-4 py-4 text-sm outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-700">
              Organization Description
            </label>

            <textarea
              rows={3}
              maxLength={500}
              value={orgData.description}
              onChange={(e) => {
                setOrgData((prev) => ({
                  ...prev,
                  description: e.target.value,
                }));
                setError("");
              }}
              placeholder="What is your organization working towards?"
              className="w-full resize-none rounded-[18px] border border-[#e9e7ef] px-4 py-4 text-sm outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs text-red-500">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-[18px] bg-[#7c2cf5] px-5 py-4 text-sm font-bold text-white shadow-lg shadow-purple-200 transition hover:bg-[#6920df] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Creating..." : "Create Organization"}
            <ArrowRight size={17} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateOrganization;
