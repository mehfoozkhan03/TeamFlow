
import { ApiCall } from "../Api/ApiCall";

// Get organization details
export const getLeaderOrganization = async (orgId) => {
  try {
    const response = await ApiCall.get(`/organizations/${orgId}`);
    return response.data;
  } catch (error) {
    console.error("Get Organization Error:", error);
    throw error;
  }
};

// Get teams belonging to organization
export const getLeaderTeams = async (orgId) => {
  try {
    const response = await ApiCall.get(`/teams/${orgId}`);
    return response.data;
  } catch (error) {
    console.error("Get Leader Teams Error:", error);
    throw error;
  }
};

// Get leader dashboard statistics

export const getLeaderDashboardStats = async (orgId) => {
  try {
    const response = await ApiCall.get(
      `/organizations/${orgId}/dashboard`
    );

    return response.data;
  } catch (error) {
    console.error(
      "Get Dashboard Stats Error:",
      error.response?.data || error.message
    );

    throw error;
  }
};


// Get organization activities
export const getLeaderActivities = async (
  organizationId,
  page = 1,
  limit = 50
) => {
  try {
    const response = await ApiCall.get(
      `/organizations/${organizationId}/activities`,
      {
        params: {
          page,
          limit,
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error(
      "Get Leader Activities Error:",
      error.response?.data || error.message
    );

    throw error;
  }
};



export const getLeaderProjects = async (orgId) => {
  const response = await ApiCall.get(`/organizations/${orgId}/projects`);
  return response.data;
};

export const getLeaderProjectDetails = async (orgId, projectId) => {
  const response = await ApiCall.get(
    `/organizations/${orgId}/projects/${projectId}`
  );
  return response.data;
};

export const getLeaderProjectTasks = async (orgId, projectId) => {
  const response = await ApiCall.get(
    `/organizations/${orgId}/projects/${projectId}/tasks`
  );
  return response.data;
};



// Get leader report analytics
export const getLeaderReportAnalytics = async (
  orgId,
  range = "30d"
) => {
  try {
    const response = await ApiCall.get(
      `/organizations/${orgId}/reports/analytics`,
      {
        params: { range },
      }
    );

    return response.data;
  } catch (error) {
    console.error(
      "Get Leader Report Analytics Error:",
      error.response?.data || error.message
    );

    throw error;
  }
};




// Fetch all tasks in an organization
export const getLeaderTasks = async (organizationId) => {
  const response = await ApiCall.get(
    `/organizations/${organizationId}/tasks`
  );

  return response.data;
};

// Create a task inside a project
export const createLeaderTask = async (
  organizationId,
  projectId,
  taskData
) => {
  const response = await ApiCall.post(
    `/organizations/${organizationId}/projects/${projectId}/tasks`,
    taskData
  );

  return response.data;
};

// Update task details or status
export const updateLeaderTask = async (
  organizationId,
  taskId,
  updates
) => {
  const response = await ApiCall.patch(
    `/organizations/${organizationId}/tasks/${taskId}`,
    updates
  );

  return response.data;
};

// Delete task
export const deleteLeaderTask = async (organizationId, taskId) => {
  const response = await ApiCall.delete(
    `/organizations/${organizationId}/tasks/${taskId}`
  );

  return response.data;
};

// Update task assignees
export const updateLeaderTaskAssignees = async (
  organizationId,
  taskId,
  assignees
) => {
  const response = await ApiCall.patch(
    `/organizations/${organizationId}/tasks/${taskId}/assignees`,
    { assignees }
  );

  return response.data;
};





// Get organization members
export const getLeaderMembers = async (organizationId) => {
  const response = await ApiCall.get(
    `/organizations/${organizationId}/members`
  );

  return response.data;
};



// Send member invitation
export const inviteLeaderMember = async (organizationId, data) => {
  const response = await ApiCall.post(
    `/organizations/${organizationId}/invitations`,
    data
  );

  return response.data;
};

// Remove organization member
export const removeLeaderMember = async (
  organizationId,
  memberId
) => {
  const response = await ApiCall.delete(
    `/organizations/${organizationId}/members/${memberId}`
  );

  return response.data;
};




// These routes are the frontend API contract.
// Add matching routes/controllers in your backend.

export const getTeamSettings = async (orgId, teamId) => {
  const response = await ApiCall.get(
    `/teams/${orgId}/${teamId}`
  );
  return response.data;
};

export const updateTeamSettings = async (orgId, teamId, data) => {
  const response = await ApiCall.patch(
    `/teams/${orgId}/${teamId}/settings`,
    data
  );
  return response.data;
};

export const refreshTeamInviteCode = async (orgId, teamId) => {
  const response = await ApiCall.post(
    `/teams/${orgId}/${teamId}/invite-code/refresh`
  );
  return response.data;
};

export const deleteTeam = async (orgId, teamId) => {
  const response = await ApiCall.delete(
    `/teams/${orgId}/${teamId}`
  );
  return response.data;
};

export const leaveTeam = async (orgId, teamId) => {
  const response = await ApiCall.post(
    `/teams/${orgId}/${teamId}/leave`
  );
  return response.data;
};

export const transferTeamLeadership = async (
  orgId,
  teamId,
  newLeaderId
) => {
  const response = await ApiCall.patch(
    `/teams/${orgId}/${teamId}/leader`,
    { newLeaderId }
  );
  return response.data;
};
