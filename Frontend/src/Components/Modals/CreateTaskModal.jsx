
import React, { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { X, LoaderCircle } from "lucide-react";

import {
  getLeaderProjects,
  createLeaderTask,
} from "../../Services/LeaderServices";

const initialFormData = {
  title: "",
  projectId: "",
  priority: "medium",
  status: "todo",
  dueDate: "",
  assignedTo: "",
};

const extractArray = (response, key) => {
  const result = response?.data ?? response;

  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.[key])) return result[key];
  if (Array.isArray(result?.data?.[key])) return result.data[key];

  return [];
};

const CreateTaskModal = ({ onClose, onTaskCreated }) => {
  const {
    orgId,
    teamId,
    team,
  } = useOutletContext();

  const [formData, setFormData] = useState(initialFormData);
  const [projects, setProjects] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Get members from the selected team only.
  const members = (team?.members || [])
    .map((item) => {
      const user = item?.user || item;

      if (!user || typeof user !== "object") return null;

      return {
        _id: user._id || user.id,
        name:
          user.name ||
          user.fullName ||
          user.username ||
          user.email ||
          "Unknown Member",
      };
    })
    .filter((member) => member?._id);

  // Fetch organization projects.
  useEffect(() => {
    let active = true;

    const fetchProjects = async () => {
      if (!orgId) return;

      try {
        setProjectsLoading(true);
        setError("");

        const response = await getLeaderProjects(orgId);
        const projectList = extractArray(response, "projects");

        if (active) {
          setProjects(projectList);
        }
      } catch (err) {
        console.error("Fetch Projects Error:", err);

        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load projects."
          );
        }
      } finally {
        if (active) {
          setProjectsLoading(false);
        }
      }
    };

    fetchProjects();

    return () => {
      active = false;
    };
  }, [orgId]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!orgId || !teamId) {
      setError("Organization ID or Team ID is missing.");
      return;
    }

    if (!formData.title.trim()) {
      setError("Please enter a task name.");
      return;
    }

    if (!formData.projectId) {
      setError("Please select a project.");
      return;
    }

    // Prevent assigning to a user outside the current team.
    if (
      formData.assignedTo &&
      !members.some(
        (member) => String(member._id) === String(formData.assignedTo)
      )
    ) {
      setError("Select a member from your current team.");
      return;
    }

    const taskData = {
      teamId,
      title: formData.title.trim(),
      priority: formData.priority,
      status: formData.status,
      dueDate: formData.dueDate || null,
      assignees: formData.assignedTo
        ? [formData.assignedTo]
        : [],
    };

    try {
      setSubmitting(true);

      await createLeaderTask(
        orgId,
        formData.projectId,
        taskData
      );

      await onTaskCreated?.();

      setFormData(initialFormData);
      onClose?.();
    } catch (err) {
      console.error(
        "Create Task Error:",
        err.response?.data || err
      );

      setError(
        err.response?.data?.message ||
          "Unable to create task. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Create New Task
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Assign this task within {team?.teamName || "your team"}.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="text-gray-400 hover:text-gray-700"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-xs font-medium text-gray-700">
              Task Name
            </label>

            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Enter task name"
              required
              disabled={submitting}
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-violet-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-gray-700">
              Project
            </label>

            <select
              name="projectId"
              value={formData.projectId}
              onChange={handleChange}
              required
              disabled={projectsLoading || submitting}
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-500"
            >
              <option value="">
                {projectsLoading
                  ? "Loading projects..."
                  : projects.length
                    ? "Select Project"
                    : "No projects available"}
              </option>

              {projects.map((project) => (
                <option key={project._id} value={project._id}>
                  {project.name || "Untitled Project"}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-2 block text-xs font-medium text-gray-700">
                Priority
              </label>

              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                disabled={submitting}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm"
              >
                <option value="urgent">Urgent</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-gray-700">
                Status
              </label>

              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                disabled={submitting}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm"
              >
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="in_review">In Review</option>
                <option value="blocked">Blocked</option>
                <option value="done">Completed</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-2 block text-xs font-medium text-gray-700">
                Due Date
              </label>

              <input
                type="date"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleChange}
                disabled={submitting}
                min={new Date().toISOString().split("T")[0]}
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-xs"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-gray-700">
                Assign to {team?.teamName || "Team"}
              </label>

              <select
                name="assignedTo"
                value={formData.assignedTo}
                onChange={handleChange}
                disabled={submitting || members.length === 0}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-xs"
              >
                <option value="">
                  {members.length
                    ? "Unassigned"
                    : "No team members available"}
                </option>

                {members.map((member) => (
                  <option key={member._id} value={member._id}>
                    {member.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting || projectsLoading || !projects.length}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-700 disabled:opacity-50"
            >
              {submitting && (
                <LoaderCircle size={15} className="animate-spin" />
              )}

              {submitting ? "Creating..." : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTaskModal;
