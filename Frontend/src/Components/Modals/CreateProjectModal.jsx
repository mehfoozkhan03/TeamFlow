
import { useState } from "react";
import {
  X,
  FolderKanban,
  Hash,
  CalendarDays,
  RotateCcw,
  LoaderCircle,
} from "lucide-react";

// ================= INITIAL FORM ================= //

const initialForm = {
  name: "",
  key: "",
  description: "",
  status: "planning",
  visibility: "organization",
  startDate: "",
  dueDate: "",
  color: "#8B5CF6",
};

// ================= PROJECT KEY GENERATOR ================= //

const generateProjectKey = (name) => {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (!words.length) return "";

  if (words.length === 1) {
    return words[0]
      .replace(/[^a-zA-Z0-9]/g, "")
      .slice(0, 3)
      .toUpperCase();
  }

  return words
    .map((word) => word.replace(/[^a-zA-Z0-9]/g, "")[0] || "")
    .join("")
    .slice(0, 12)
    .toUpperCase();
};

// ================= COMPONENT ================= //

const CreateProjectModal = ({
  isOpen,
  onClose,
  onSubmit,
  loading = false,
}) => {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [keyManuallyEdited, setKeyManuallyEdited] =
    useState(false);

  if (!isOpen) return null;

  // ================= CLOSE MODAL ================= //

  const handleClose = () => {
    if (loading) return;

    setForm(initialForm);
    setError("");
    setKeyManuallyEdited(false);

    onClose?.();
  };

  // ================= HANDLE INPUT ================= //

  const handleChange = (e) => {
    const { name, value } = e.target;

    setError("");

    setForm((prev) => {
      const updatedForm = {
        ...prev,
        [name]: name === "key"
          ? value.toUpperCase()
          : value,
      };

      // Automatically generate project key
      if (name === "name" && !keyManuallyEdited) {
        updatedForm.key = generateProjectKey(value);
      }

      return updatedForm;
    });
  };

  // ================= GENERATE KEY ================= //

  const handleGenerateKey = () => {
    setKeyManuallyEdited(false);

    setForm((prev) => ({
      ...prev,
      key: generateProjectKey(prev.name),
    }));

    setError("");
  };

  // ================= SUBMIT FORM ================= //

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const name = form.name.trim();
    const key = form.key.trim().toUpperCase();

    if (!name) {
      setError("Project name is required.");
      return;
    }

    if (!key || !/^[A-Z0-9_-]{1,12}$/.test(key)) {
      setError("Enter a valid project key (maximum 12 characters).");
      return;
    }

    if (
      form.startDate &&
      form.dueDate &&
      form.dueDate < form.startDate
    ) {
      setError("Due date cannot be before start date.");
      return;
    }

    const projectData = {
      ...form,
      name,
      key,
      description: form.description.trim(),
      startDate: form.startDate || null,
      dueDate: form.dueDate || null,
    };

    try {
      await onSubmit(projectData);

      setForm(initialForm);
      setKeyManuallyEdited(false);
      setError("");

      onClose?.();

    } catch (err) {
      if (err.response?.status === 409) {
        setError(
          "This project key already exists. Please choose another key."
        );
      } else {
        setError(
          err.response?.data?.message ||
          err.message ||
          "Unable to create project."
        );
      }
    }
  };

  // ================= STYLES ================= //

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-purple-500 focus:ring-4 focus:ring-purple-100 disabled:bg-slate-50";

  const labelClass =
    "mb-2 block text-sm font-semibold text-slate-700";

  // ================= UI ================= //

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          handleClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-2xl"
      >

        {/* ================= HEADER ================= */}

        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-6 py-5 sm:px-7">

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
              <FolderKanban size={23} />
            </div>

            <div>
              <h2
                id="project-modal-title"
                className="text-xl font-bold text-slate-900"
              >
                Create Project
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Add a new project to your organization.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            aria-label="Close modal"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
          >
            <X size={21} />
          </button>
        </div>

        {/* ================= FORM BODY ================= */}

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >

          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6 sm:px-7">

            {/* Error Message */}

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600"
              >
                {error}
              </div>
            )}

            {/* Project Name */}

            <div>
              <label className={labelClass}>
                Project Name <span className="text-red-500">*</span>
              </label>

              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter project name"
                maxLength={180}
                required
                disabled={loading}
                className={inputClass}
              />

              <div className="mt-1 text-right text-xs text-slate-400">
                {form.name.length}/180
              </div>
            </div>

            {/* Project Key + Status */}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

              {/* Project Key */}

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-semibold text-slate-700">
                    Project Key <span className="text-red-500">*</span>
                  </label>

                  <button
                    type="button"
                    onClick={handleGenerateKey}
                    disabled={loading || !form.name.trim()}
                    className="flex items-center gap-1 text-xs font-semibold text-purple-600 hover:text-purple-800 disabled:opacity-40"
                  >
                    <RotateCcw size={13} />
                    Generate
                  </button>
                </div>

                <div className="relative">
                  <Hash
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    name="key"
                    value={form.key}
                    onChange={(e) => {
                      setKeyManuallyEdited(true);
                      handleChange(e);
                    }}
                    placeholder="e.g. TFD"
                    maxLength={12}
                    pattern="[A-Za-z0-9_-]+"
                    title="Use letters, numbers, underscores or hyphens."
                    required
                    disabled={loading}
                    className={`${inputClass} pl-9 font-semibold uppercase tracking-wider`}
                  />
                </div>

                <p className="mt-1 text-xs text-slate-400">
                  {keyManuallyEdited
                    ? "Custom project key"
                    : "Automatically generated from name"}
                </p>
              </div>

              {/* Status */}

              <div>
                <label className={labelClass}>
                  Project Status
                </label>

                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  disabled={loading}
                  className={inputClass}
                >
                  <option value="planning">Planning</option>
                  <option value="active">Active</option>
                  <option value="on_hold">On Hold</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>

            {/* Visibility + Color */}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

              <div>
                <label className={labelClass}>
                  Project Visibility
                </label>

                <select
                  name="visibility"
                  value={form.visibility}
                  onChange={handleChange}
                  disabled={loading}
                  className={inputClass}
                >
                  <option value="organization">
                    Organization
                  </option>

                  <option value="private">
                    Private
                  </option>
                </select>
              </div>

              <div>
                <label className={labelClass}>
                  Project Color
                </label>

                <div className="flex h-[46px] items-center gap-3 rounded-xl border border-slate-200 px-3">
                  <input
                    type="color"
                    name="color"
                    value={form.color}
                    onChange={handleChange}
                    disabled={loading}
                    className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent"
                  />

                  <span className="text-sm font-medium uppercase text-slate-600">
                    {form.color}
                  </span>
                </div>
              </div>
            </div>

            {/* Dates */}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

              <div>
                <label className={labelClass}>
                  <span className="inline-flex items-center gap-2">
                    <CalendarDays size={15} className="text-slate-400" />
                    Start Date
                  </span>
                </label>

                <input
                  type="date"
                  name="startDate"
                  value={form.startDate}
                  onChange={handleChange}
                  max={form.dueDate || undefined}
                  disabled={loading}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  <span className="inline-flex items-center gap-2">
                    <CalendarDays size={15} className="text-slate-400" />
                    Due Date
                  </span>
                </label>

                <input
                  type="date"
                  name="dueDate"
                  value={form.dueDate}
                  onChange={handleChange}
                  min={form.startDate || undefined}
                  disabled={loading}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Description */}

            <div>
              <label className={labelClass}>
                Project Description
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe your project, goals and objectives..."
                maxLength={10000}
                rows={4}
                disabled={loading}
                className={`${inputClass} resize-none`}
              />

              <div className="mt-1 text-right text-xs text-slate-400">
                {form.description.length}/10000
              </div>
            </div>

          </div>

          {/* ================= FOOTER ================= */}

          <div className="flex shrink-0 justify-end gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4 sm:px-7">

            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || !form.name.trim() || !form.key.trim()}
              className="flex min-w-[145px] items-center justify-center gap-2 rounded-xl bg-purple-700 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-purple-200 transition hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  Create Project
                  <FolderKanban size={17} />
                </>
              )}
            </button>

          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateProjectModal;
