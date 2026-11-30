import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API,
  withCredentials: true,
});

export const createTeamService = async (orgId, teamData) => {
  const response = await API.post(
    `/teams/${orgId}/create`,
    teamData
  );

  return response.data;
};

export const joinTeamService = async (orgId, inviteCode) => {
  const response = await API.post(
    `/teams/${orgId}/join`,
    { inviteCode },
  );

  return response.data;
};