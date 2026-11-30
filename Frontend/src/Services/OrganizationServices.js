
import axios from "axios";

const API = `${import.meta.env.VITE_API}/organizations`;

// Create organization
export const createOrganization = (data) => {
  return axios.post(`${API}/createOrg`, data, {
    withCredentials: true,
  });
};

// Join organization
export const joinOrganization = (data) => {
  return axios.post(`${API}/joinOrg`, data, {
    withCredentials: true,
  });
};

// Get organization details
export const getOrganizationById = (organizationId) => {
  return axios.get(`${API}/${organizationId}`, {
    withCredentials: true,
  });
};

// Get logged-in user's organizations
export const getMyOrganizations = () => {
  return axios.get(`${API}/getOrg`, {
    withCredentials: true,
  });
};
