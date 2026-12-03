import { ApiCall } from "../Api/ApiCall";

// ================= PROJECT SERVICES =================

// Get all organization projects
export const getOwnerProjects = async (organizationId) => {
  const response = await ApiCall.get(
    `/organizations/${organizationId}/projects`
  );
  return response.data;
};

// Get a single project
export const getOwnerProject = async (organizationId, projectId) => {
  const response = await ApiCall.get(
    `/organizations/${organizationId}/projects/${projectId}`
  );
  return response.data;
};

// Create project
export const createOwnerProject = async (organizationId, projectData) => {
  const response = await ApiCall.post(
    `/organizations/${organizationId}/projects`,
    projectData
  );
  return response.data;
};

// Update project
export const updateOwnerProject = async (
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
export const archiveOwnerProject = async (organizationId, projectId) => {
  const response = await ApiCall.delete(
    `/organizations/${organizationId}/projects/${projectId}`
  );
  return response.data;
};


// ================= TASK SERVICES =================

// Get all organization tasks
export const getOwnerTasks = async (organizationId) => {
  const response = await ApiCall.get(
    `/organizations/${organizationId}/tasks`
  );
  return response.data;
};

// Get tasks of a particular project
export const getOwnerProjectTasks = async (
  organizationId,
  projectId
) => {
  const response = await ApiCall.get(
    `/organizations/${organizationId}/projects/${projectId}/tasks`
  );
  return response.data;
};

// Get a single task
export const getOwnerTask = async (organizationId, taskId) => {
  const response = await ApiCall.get(
    `/organizations/${organizationId}/tasks/${taskId}`
  );
  return response.data;
};

// Update task
export const updateOwnerTask = async (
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
export const getOwnerActivities = async (organizationId) => {
  const response = await ApiCall.get(
    `/organizations/${organizationId}/activities`
  );
  return response.data;
};

// Get project activities
export const getOwnerProjectActivities = async (
  organizationId,
  projectId
) => {
  const response = await ApiCall.get(
    `/organizations/${organizationId}/projects/${projectId}/activities`
  );
  return response.data;
};


// ================= DASHBOARD SERVICES =================

// Get organization dashboard statistics
export const getOwnerDashboard = async (organizationId) => {
  const response = await ApiCall.get(
    `/organizations/${organizationId}/dashboard`
  );
  return response.data;
};


// ================= MEMBER SERVICES =================

// Get all organization members
export const getOwnerMembers = async (organizationId) => {
  const response = await ApiCall.get(
    `/organizations/${organizationId}/members`
  );

  return response.data;
};

// Update member role
export const updateOwnerMemberRole = async (
  organizationId,
  memberId,
  role
) => {
  const response = await ApiCall.patch(
    `/organizations/${organizationId}/members/${memberId}/role`,
    { role }
  );

  return response.data;
};

// Remove organization member
export const removeOwnerMember = async (
  organizationId,
  memberId
) => {
  const response = await ApiCall.delete(
    `/organizations/${organizationId}/members/${memberId}`
  );

  return response.data;
};

// ================= NOTIFICATION SERVICES =================

// Get notifications
export const getOwnerNotifications = async () => {
  const response = await ApiCall.get("/notifications");
  return response.data;
};

// Mark one notification as read
export const markOwnerNotificationRead = async (notificationId) => {
  const response = await ApiCall.patch(
    `/notifications/${notificationId}/read`
  );
  return response.data;
};

// Mark all notifications as read
export const markAllOwnerNotificationsRead = async () => {
  const response = await ApiCall.patch(
    "/notifications/read-all"
  );
  return response.data;
};

// Delete notification
export const deleteOwnerNotification = async (notificationId) => {
  const response = await ApiCall.delete(
    `/notifications/${notificationId}`
  );
  return response.data;
};

// ================= BILLING SERVICES =================

export const getOrganizationSubscription = async (organizationId) => {
  const response = await ApiCall.get(
    `/organizations/${organizationId}/subscription`
  );

  return response.data;
};

export const getActivePlans = async () => {
  const response = await ApiCall.get("/plans");
  return response.data;
};

export const createSubscriptionCheckout = async (organizationId, planId) => {
  const response = await ApiCall.post(
    `/organizations/${organizationId}/subscription/checkout`,
    { planId }
  );

  return response.data;
};

export const cancelOrganizationSubscription = async (
  organizationId,
  immediate = true
) => {
  const response = await ApiCall.post(
    `/organizations/${organizationId}/subscription/cancel`,
    { immediate }
  );

  return response.data;
};



// ================= ORGANIZATION SETTINGS =================

export const getOrganizationDetails = async (organizationId) => {
  const response = await ApiCall.get(
    `/organizations/${organizationId}`
  );

  return response.data;
};

export const updateOrganizationDetails = async (
  organizationId,
  organizationData
) => {
  const response = await ApiCall.patch(
    `/organizations/${organizationId}`,
    organizationData
  );

  return response.data;
};
