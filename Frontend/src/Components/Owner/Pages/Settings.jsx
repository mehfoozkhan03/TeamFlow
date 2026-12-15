
import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Settings as SettingsIcon,
  Building2,
  RefreshCw,
} from "lucide-react";

import PageHeader from "../Components/PageHeader";
import {
  getOrganizationDetails,
  updateOrganizationDetails,
} from "../../../Services/OwnerServices";

export const Settings = () => {
  const { organizationId } = useOutletContext();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    timezone: "UTC",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const timezones = [
    "UTC",
    "Asia/Kolkata",
    "Asia/Dubai",
    "Asia/Singapore",
    "Asia/Tokyo",
    "Europe/London",
    "Europe/Paris",
    "America/New_York",
    "America/Los_Angeles",
  ];

  // FETCH ORGANIZATION DETAILS
  const fetchOrganization = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getOrganizationDetails(organizationId);
      const organization = response?.organization;

      if (!organization) {
        throw new Error("Organization details not found.");
      }

      setFormData({
        name: organization.name || "",
        description: organization.description || "",
        timezone: organization.timezone || "UTC",
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to fetch organization details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (organizationId) fetchOrganization();
  }, [organizationId]);

  // HANDLE INPUT CHANGES
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setSuccess("");
    setError("");
  };

  // UPDATE ORGANIZATION
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.name.trim()) {
      setError("Organization name is required.");
      return;
    }

    if (formData.name.trim().length > 160) {
      setError("Organization name cannot exceed 160 characters.");
      return;
    }

    if (formData.description.length > 500) {
      setError("Description cannot exceed 500 characters.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await updateOrganizationDetails(organizationId, {
        name: formData.name.trim(),
        description: formData.description.trim(),
        timezone: formData.timezone,
      });

      const updatedOrganization = response?.organization;

      if (updatedOrganization) {
        setFormData({
          name: updatedOrganization.name || "",
          description: updatedOrganization.description || "",
          timezone: updatedOrganization.timezone || "UTC",
        });
      }

      setSuccess(
        response?.message || "Organization updated successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to update organization."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-60 items-center justify-center">
        <RefreshCw
          size={28}
          className="animate-spin text-purple-600"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 px-4 py-4">
      <PageHeader
        title="Organization Settings"
        description="Manage your organization details and preferences."
      />

      <div className="max-w-3xl rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-6 flex items-center gap-3">
          <Building2 className="text-purple-600" size={24} />

          <div>
            <h2 className="text-lg font-bold text-slate-900">
              General Information
            </h2>
            <p className="text-sm text-slate-500">
              Update your organization's basic information.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* ORGANIZATION NAME */}
          <div>
            <label
              htmlFor="organization-name"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Organization Name
            </label>

            <input
              id="organization-name"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              maxLength={160}
              required
              placeholder="Enter organization name"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
            />

            <p className="mt-1 text-right text-xs text-slate-400">
              {formData.name.length}/160
            </p>
          </div>

          {/* DESCRIPTION */}
          <div>
            <label
              htmlFor="organization-description"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Description
            </label>

            <textarea
              id="organization-description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              maxLength={500}
              placeholder="Describe your organization..."
              className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
            />

            <p className="mt-1 text-right text-xs text-slate-400">
              {formData.description.length}/500
            </p>
          </div>

          {/* TIMEZONE */}
          <div>
            <label
              htmlFor="organization-timezone"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Timezone
            </label>

            <select
              id="organization-timezone"
              name="timezone"
              value={formData.timezone}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
            >
              {!timezones.includes(formData.timezone) && (
                <option value={formData.timezone}>
                  {formData.timezone}
                </option>
              )}

              {timezones.map((timezone) => (
                <option key={timezone} value={timezone}>
                  {timezone}
                </option>
              ))}
            </select>
          </div>

          {/* SAVE BUTTON */}
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <RefreshCw size={17} className="animate-spin" />
              ) : (
                <SettingsIcon size={17} />
              )}

              {saving ? "Saving Changes..." : "Save Changes"}
            </button>

            <button
              type="button"
              onClick={fetchOrganization}
              disabled={saving}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Reset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
