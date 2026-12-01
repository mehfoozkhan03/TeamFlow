
import { ApiCall } from "../Api/ApiCall";

// CREATE TEAM
export const createTeamService = async (orgId, teamData) => {
  const response = await ApiCall.post(
    `/teams/${orgId}/create`,
    teamData
  );

  return response.data;
};

// JOIN TEAM
export const joinTeamService = async (orgId, inviteCode) => {
  const response = await ApiCall.post(
    `/teams/${orgId}/join`,
    { inviteCode }
  );

  return response.data;
};

// GET ORGANIZATION TEAMS
export const getOrganizationTeams = async (orgId) => {
  const response = await ApiCall.get(`/teams/${orgId}`);

  return response.data;
};

// Get logged-in user's teams
export const getMyTeams = async () => {
  const response = await ApiCall.get("/teams/my-teams");
  return response.data;
};



