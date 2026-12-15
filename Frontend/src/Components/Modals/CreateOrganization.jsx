
import { useEffect, useState } from "react";
import {
  X,
  Building2,
  Plus,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { createOrganization } from "../../Services/OrganizationServices";

const CreateOrganization = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [form, setForm] = useState({
    name: "",
    description: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setForm({
        name: "",
        description: "",
      });
      setError("");
      setSuccess(false);
    }
  }, [isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  const handleClose = () => {
    if (loading) return;

    setForm({
      name: "",
      description: "",
    });

    setError("");
    setSuccess(false);

    onClose?.();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      setError("Organization name is required.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await createOrganization({
        name: form.name.trim(),
        description: form.description.trim(),
      });

      const organization =
        response?.organization ||
        response?.data?.organization ||
        response?.data?.data?.organization;

      if (!organization?._id) {
        throw new Error(
          response?.message ||
          "Organization was created, but its details were not returned."
        );
      }

      setSuccess(true);

      // Notify parent component
      onSuccess?.(organization);

    } catch (err) {
      console.error("Create Organization Error:", err);

      setError(
        err?.response?.data?.message ||
        err?.response?.data?.msg ||
        err?.message ||
        "Unable to create organization."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          handleClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-organization-title"
        className="w-full max-w-lg overflow-hidden rounded-3xl border border-slate-700 bg-[#191C28] text-white shadow-2xl"
      >

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-700 px-6 py-5">

          <div className="flex items-center gap-3">

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-500/20 text-purple-400">
              <Building2 size={24} />
            </div>

            <div>
              <h2
                id="create-organization-title"
                className="text-lg font-bold"
              >
                Create Organization
              </h2>

              <p className="text-xs text-slate-400">
                Create another workspace in TeamFlow.
              </p>
            </div>

          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:opacity-50"
          >
            <X size={20} />
          </button>

        </div>

        {/* Success */}
        {success ? (
          <div className="p-8 text-center">

            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-500/15 text-green-400">
              <CheckCircle2 size={35} />
            </div>

            <h3 className="text-xl font-bold">
              Organization Created!
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              Your new organization has been created successfully.
            </p>

            <button
              type="button"
              onClick={handleClose}
              className="mt-7 w-full rounded-xl bg-purple-600 py-3 text-sm font-bold text-white transition hover:bg-purple-700"
            >
              Done
            </button>

          </div>
        ) : (

          /* Form */
          <form
            onSubmit={handleSubmit}
            className="space-y-5 p-6"
          >

            {/* Organization Name */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-300">
                Organization Name *
              </label>

              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Apex Technology"
                maxLength={160}
                required
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 transition focus:border-purple-500 focus:ring-2 focus:ring-purple-500/10"
              />

              <p className="mt-1 text-right text-xs text-slate-500">
                {form.name.length}/160
              </p>
            </div>

            {/* Description */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-300">
                Description
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe your organization and its goals..."
                rows={4}
                maxLength={500}
                className="w-full resize-none rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 transition focus:border-purple-500 focus:ring-2 focus:ring-purple-500/10"
              />

              <p className="mt-1 text-right text-xs text-slate-500">
                {form.description.length}/500
              </p>
            </div>

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
              >
                <AlertCircle
                  size={18}
                  className="mt-0.5 shrink-0"
                />
                {error}
              </div>
            )}

            {/* Footer */}
            <div className="flex justify-end gap-3 border-t border-slate-700 pt-5">

              <button
                type="button"
                onClick={handleClose}
                disabled={loading}
                className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading || !form.name.trim()}
                className="flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-purple-900/20 transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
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
                    <Plus size={17} />
                    Create Organization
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

export default CreateOrganization;
