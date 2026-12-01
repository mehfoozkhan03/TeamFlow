
import { ApiCall } from "../Api/ApiCall";

// ================= PROJECT SERVICES =================

// Get all organization projects
export const getMemberProjects = async (organizationId) => {
  const response = await ApiCall.get(
    `/organizations/${organizationId}/projects`
  );
  return response.data;
};

// Get a single project
export const getMemberProject = async (organizationId, projectId) => {
  const response = await ApiCall.get(
    `/organizations/${organizationId}/projects/${projectId}`
  );
  return response.data;
};

// Update project
export const updateMemberProject = async (
  organizationId,
  projectId,
  projectData
) => {
  const response = await ApiCall.patch(
    `/organizations/${organizationId}/projects/${projectId}`,
    projectData
  );
  return response.data;
};

// Archive project
export const archiveMemberProject = async (organizationId, projectId) => {
  const response = await ApiCall.delete(
    `/organizations/${organizationId}/projects/${projectId}`
  );
  return response.data;
};


// ================= TASK SERVICES =================

// Get tasks assigned to the logged-in member
export const getMyOrganizationTasks = async (organizationId) => {
  const response = await ApiCall.get(
    `/organizations/${organizationId}/my-tasks`
  );
  return response.data;
};

// Get tasks of a particular project
export const getMemberProjectTasks = async (
  organizationId,
  projectId
) => {
  const response = await ApiCall.get(
    `/organizations/${organizationId}/projects/${projectId}/tasks`
  );
  return response.data;
};

// Get a single task
export const getMemberTask = async (organizationId, taskId) => {
  const response = await ApiCall.get(
    `/organizations/${organizationId}/tasks/${taskId}`
  );
  return response.data;
};

// Update task
export const updateMemberTask = async (
  organizationId,
  taskId,
  taskData
) => {
  const response = await ApiCall.patch(
    `/organizations/${organizationId}/tasks/${taskId}`,
    taskData
  );
  return response.data;
};


// ================= ACTIVITY SERVICES =================

// Get organization activities
export const getMemberActivities = async (organizationId) => {
  const response = await ApiCall.get(
    `/organizations/${organizationId}/activities`
  );
  return response.data;
};

// Get project activities
export const getMemberProjectActivities = async (
  organizationId,
  projectId
) => {
  const response = await ApiCall.get(
    `/organizations/${organizationId}/projects/${projectId}/activities`
  );
  return response.data;
};
