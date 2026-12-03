
import { ApiCall } from "../Api/ApiCall";

// Get organization settings
export const getOrganizationSettings = async (organizationId) => {
  const response = await ApiCall.get(
    `/organizations/${organizationId}/settings`
  );
  return response.data;
};

// Update organization settings
export const updateOrganizationSettings = async (
  organizationId,
  settingsData
) => {
  const response = await ApiCall.patch(
    `/organizations/${organizationId}/settings`,
    settingsData
  );
  return response.data;
};
