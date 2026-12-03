
import { ApiCall } from "../Api/ApiCall";

// Create organization
export const createOrganization = async (data) => {
  const response = await ApiCall.post("/organizations/createOrg", data);
  return response.data;
};

// Join organization
export const joinOrganization = async (data) => {
  const response = await ApiCall.post("/organizations/joinOrg", data);
  return response.data;
};

// Get organization details
export const getOrganizationById = async (organizationId) => {
  const response = await ApiCall.get(`/organizations/${organizationId}`);
  return response.data;
};

// Get logged-in user's organizations
export const getMyOrganizations = async () => {
  const response = await ApiCall.get("/organizations/getOrg");
  return response.data;
};


export const getOrganizationDashboard = async (organizationId) => {
  const response = await ApiCall.get(
    `/organizations/${organizationId}/dashboard`
  );

  return response.data;
};