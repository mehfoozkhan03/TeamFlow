import { useCallback, useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";

import {
  Settings as SettingsIcon,
  Building2,
  RefreshCw,
} from "lucide-react";

import { useTheme } from "../../../Context/ThemeContext";

import PageHeader from "../Components/PageHeader";

import {
  getOrganizationDetails,
  updateOrganizationDetails,
} from "../../../Services/OwnerServices";

const LOADING_DURATION = 1000;

const INITIAL_FORM = {
  name: "",
  description: "",
  timezone: "UTC",
};

const TIMEZONES = [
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

const SettingsSkeleton = ({ pageStyle, cardStyle, isDark }) => {
  const bar = isDark ? "bg-slate-700/80" : "bg-slate-200/80";

  return (
    <div
      className={`min-h-screen space-y-6 px-4 py-4 transition-colors duration-300 ${pageStyle}`}
    >
      <div className="space-y-2">
        <div className={`h-7 w-56 animate-pulse rounded ${bar}`} />
        <div className={`h-4 w-80 animate-pulse rounded ${bar}`} />
      </div>

      <div
        className={`w-full max-w-3xl space-y-6 rounded-2xl border p-5 shadow-sm sm:p-6 ${cardStyle}`}
      >
        <div className="flex items-center gap-3">
          <div className={`h-11 w-11 animate-pulse rounded-xl ${bar}`} />
          <div className="space-y-2">
            <div className={`h-5 w-44 animate-pulse rounded ${bar}`} />
            <div className={`h-4 w-64 animate-pulse rounded ${bar}`} />
          </div>
        </div>

        <div className="space-y-2">
          <div className={`h-4 w-32 animate-pulse rounded ${bar}`} />
          <div className={`h-12 w-full animate-pulse rounded-xl ${bar}`} />
        </div>

        <div className="space-y-2">
          <div className={`h-4 w-24 animate-pulse rounded ${bar}`} />
          <div className={`h-28 w-full animate-pulse rounded-xl ${bar}`} />
        </div>

        <div className="space-y-2">
          <div className={`h-4 w-24 animate-pulse rounded ${bar}`} />
          <div className={`h-12 w-full animate-pulse rounded-xl ${bar}`} />
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <div className={`h-12 w-36 animate-pulse rounded-xl ${bar}`} />
          <div className={`h-12 w-24 animate-pulse rounded-xl ${bar}`} />
          <div className={`h-12 w-28 animate-pulse rounded-xl ${bar}`} />
        </div>
      </div>
    </div>
  );
};

export const Settings = () => {
  const { organizationId } = useOutletContext();
  const { theme } = useTheme();

  const isDark = theme === "dark";

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [originalData, setOriginalData] = useState(INITIAL_FORM);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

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

  const labelStyle = isDark
    ? "text-slate-300"
    : "text-slate-700";

  const fieldStyle = isDark
    ? "border-slate-700 bg-[#171923] text-slate-100 placeholder:text-slate-500"
    : "border-slate-200 bg-white text-slate-800 placeholder:text-slate-400";

  useEffect(() => {
    return () => {
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
    };
  }, []);

  // Fetch organization details
  const fetchOrganization = useCallback(
    async ({ isRefresh = false } = {}) => {
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
        loadingTimeoutRef.current = null;
      }

      if (!organizationId) {
        setError("Organization ID is missing.");
        setLoading(false);
        return;
      }

      const startTime = Date.now();

      try {
        if (!isRefresh) {
          setLoading(true);
        }
        setError("");
        setSuccess("");

        const response = await getOrganizationDetails(organizationId);

        const organization =
          response?.organization ||
          response?.data?.organization ||
          response?.data;

        if (!organization) {
          throw new Error("Organization details not found.");
        }

        const fetchedData = {
          name: organization.name || "",
          description: organization.description || "",
          timezone: organization.timezone || "UTC",
        };

        setFormData(fetchedData);
        setOriginalData(fetchedData);
      } catch (err) {
        console.error("Fetch Organization Error:", err);

        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Failed to fetch organization details."
        );
      } finally {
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
    fetchOrganization({ isRefresh: false });
  }, [fetchOrganization]);

  // Handle input changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setSuccess("");
    setError("");
  };

  // Reset form to last fetched values
  const handleReset = () => {
    setFormData(originalData);
    setError("");
    setSuccess("");
  };

  // Update organization
  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmedName = formData.name.trim();
    const trimmedDescription = formData.description.trim();

    if (!trimmedName) {
      setError("Organization name is required.");
      return;
    }

    if (trimmedName.length > 160) {
      setError("Organization name cannot exceed 160 characters.");
      return;
    }

    if (trimmedDescription.length > 500) {
      setError("Description cannot exceed 500 characters.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        name: trimmedName,
        description: trimmedDescription,
        timezone: formData.timezone,
      };

      const response = await updateOrganizationDetails(
        organizationId,
        payload
      );

      const updatedOrganization =
        response?.organization ||
        response?.data?.organization;

      const updatedData = {
        name: updatedOrganization?.name ?? payload.name,
        description:
          updatedOrganization?.description ?? payload.description,
        timezone:
          updatedOrganization?.timezone ?? payload.timezone,
      };

      setFormData(updatedData);
      setOriginalData(updatedData);

      setSuccess(
        response?.message ||
          "Organization updated successfully."
      );
    } catch (err) {
      console.error("Update Organization Error:", err);

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to update organization."
      );
    } finally {
      setSaving(false);
    }
  };

  // Loading
  if (loading) {
    return (
      <SettingsSkeleton
        pageStyle={pageStyle}
        cardStyle={cardStyle}
        isDark={isDark}
      />
    );
  }

  return (
    <div
      className={`min-h-screen space-y-6 px-4 py-4 transition-colors duration-300 ${pageStyle}`}
    >
      {/* Page Header */}
      <PageHeader
        title="Organization Settings"
        description="Manage your organization details and preferences."
      />

      {/* Settings Card */}
      <div
        className={`w-full max-w-3xl rounded-2xl border p-5 shadow-sm sm:p-6 ${cardStyle}`}
      >
        {/* Card Header */}
        <div className="mb-6 flex items-center gap-3">
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-xl ${
              isDark
                ? "bg-purple-500/15"
                : "bg-purple-50"
            }`}
          >
            <Building2
              className="text-purple-600"
              size={24}
            />
          </div>

          <div>
            <h2 className={`text-lg font-bold ${headingStyle}`}>
              General Information
            </h2>

            <p className={`text-sm ${descriptionStyle}`}>
              Update your organization's basic information.
            </p>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div
            className={`mb-5 rounded-xl border p-4 text-sm ${
              isDark
                ? "border-red-900/60 bg-red-950/40 text-red-300"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {error}
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div
            className={`mb-5 rounded-xl border p-4 text-sm ${
              isDark
                ? "border-green-900/60 bg-green-950/40 text-green-300"
                : "border-green-200 bg-green-50 text-green-700"
            }`}
          >
            {success}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Organization Name */}
          <div>
            <label
              htmlFor="organization-name"
              className={`mb-2 block text-sm font-semibold ${labelStyle}`}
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
              className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 ${fieldStyle}`}
            />

            <p className={`mt-1 text-right text-xs ${descriptionStyle}`}>
              {formData.name.length}/160
            </p>
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="organization-description"
              className={`mb-2 block text-sm font-semibold ${labelStyle}`}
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
              className={`w-full resize-none rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 ${fieldStyle}`}
            />

            <p className={`mt-1 text-right text-xs ${descriptionStyle}`}>
              {formData.description.length}/500
            </p>
          </div>

          {/* Timezone */}
          <div>
            <label
              htmlFor="organization-timezone"
              className={`mb-2 block text-sm font-semibold ${labelStyle}`}
            >
              Timezone
            </label>

            <select
              id="organization-timezone"
              name="timezone"
              value={formData.timezone}
              onChange={handleChange}
              className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 ${fieldStyle}`}
            >
              {!TIMEZONES.includes(formData.timezone) && (
                <option value={formData.timezone}>
                  {formData.timezone}
                </option>
              )}

              {TIMEZONES.map((timezone) => (
                <option key={timezone} value={timezone}>
                  {timezone}
                </option>
              ))}
            </select>
          </div>

          {/* Buttons */}
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <RefreshCw
                  size={17}
                  className="animate-spin"
                />
              ) : (
                <SettingsIcon size={17} />
              )}

              {saving ? "Saving Changes..." : "Save Changes"}
            </button>

            <button
              type="button"
              onClick={handleReset}
              disabled={saving}
              className={`rounded-xl border px-5 py-3 text-sm font-semibold transition disabled:opacity-50 ${
                isDark
                  ? "border-slate-700 text-slate-300 hover:bg-slate-700"
                  : "border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              Reset
            </button>

            <button
              type="button"
              onClick={() => fetchOrganization({ isRefresh: true })}
              disabled={saving}
              className={`flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition disabled:opacity-50 ${
                isDark
                  ? "border-slate-700 text-slate-300 hover:bg-slate-700"
                  : "border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              <RefreshCw size={16} />
              Reload
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};