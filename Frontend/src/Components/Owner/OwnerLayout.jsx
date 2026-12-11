
import { useCallback, useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

import { Sidebar } from "../../ResuableComponents/Sidebar";
import { Topbar } from "../../ResuableComponents/Topbar";
import { getMyOrganizations } from "../../Services/OrganizationServices";

// Storage key
const STORAGE_KEY = "ownerSelectedOrganizationId";

// Normalize organization response
const normalizeOrganizations = (orgList = []) => {
  return orgList
    .map((item) => {
      const org = item?.organization || item?.org || item;

      const id =
        org?._id ||
        item?.organizationId?._id ||
        item?.organizationId ||
        item?.orgId;

      if (!id) return null;

      const role =
        item?.membership?.role ||
        item?.member?.role ||
        item?.organizationMember?.role ||
        item?.role ||
        org?.role ||
        "";

      return {
        ...org,
        _id: String(id),
        role: String(role).toLowerCase(),
      };
    })
    .filter(Boolean);
};

const OwnerLayout = () => {
  const location = useLocation();

  const user = useSelector((state) => state.user.user);

  // Organization passed from another page
  const passedOrganizationId = location.state?.organizationId;

  // States
  const [organizations, setOrganizations] = useState([]);
  const [organization, setOrganization] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Get saved organization ID
  const getSavedOrganizationId = () => {
    return localStorage.getItem(STORAGE_KEY);
  };

  // Save organization ID
  const saveOrganizationId = (id) => {
    if (id) {
      localStorage.setItem(STORAGE_KEY, String(id));
    }
  };

  // Fetch organizations
  const fetchOrganizations = useCallback(
    async (preferredId = null) => {
      try {
        setError("");

        const response = await getMyOrganizations();

        console.log("MY ORGANIZATIONS RESPONSE:", response);

        // Handle API response
        const orgList =
          response?.organizations ||
          response?.data?.organizations ||
          response?.data?.data?.organizations ||
          [];

        if (!Array.isArray(orgList)) {
          throw new Error("Invalid organizations API response.");
        }

        // Normalize organizations
        const normalizedOrganizations =
          normalizeOrganizations(orgList);

        console.log(
          "NORMALIZED ORGANIZATIONS:",
          normalizedOrganizations
        );

        setOrganizations(normalizedOrganizations);

        // Organization selection priority:
        // 1. Explicitly requested organization (creation/switch)
        // 2. Previously saved organization
        // 3. Organization passed through navigation state
        // 4. First owner organization
        // 5. First available organization

        const savedId = getSavedOrganizationId();

        const desiredId =
          preferredId ||
          savedId ||
          passedOrganizationId;

        const selectedOrg =
          normalizedOrganizations.find(
            (org) => org._id === String(desiredId)
          ) ||
          normalizedOrganizations.find(
            (org) => org.role === "owner"
          ) ||
          normalizedOrganizations[0];

        console.log("SELECTED ORGANIZATION:", selectedOrg);

        if (selectedOrg) {
          setOrganization(selectedOrg);

          // Persist selected organization
          saveOrganizationId(selectedOrg._id);

          console.log(
            "ACTIVE ORGANIZATION ID:",
            selectedOrg._id
          );
        } else {
          setOrganization(null);
          localStorage.removeItem(STORAGE_KEY);
          setError("No organizations found.");
        }

        return normalizedOrganizations;

      } catch (err) {
        console.error(
          "FETCH ORGANIZATIONS ERROR:",
          err
        );

        setError(
          err?.response?.data?.message ||
          err?.response?.data?.msg ||
          err?.message ||
          "Unable to load organizations."
        );

        return [];

      } finally {
        setLoading(false);
      }
    },
    [passedOrganizationId]
  );

  // Initial organization fetch
  useEffect(() => {
    fetchOrganizations();
  }, [fetchOrganizations]);

  // Switch organization
  const handleOrganizationChange = useCallback(
    (orgId) => {
      const selected = organizations.find(
        (org) => org._id === String(orgId)
      );

      if (!selected) {
        console.error("Organization not found:", orgId);
        return;
      }

      // Update React state
      setOrganization(selected);

      // Persist selected organization
      saveOrganizationId(selected._id);

      console.log(
        "SWITCHED ORGANIZATION:",
        selected.name,
        selected._id
      );
    },
    [organizations]
  );

  // Refresh organizations and optionally select a new one
  const handleOrganizationsRefresh = useCallback(
    async (preferredId = null) => {
      if (preferredId) {
        saveOrganizationId(preferredId);
      }

      return await fetchOrganizations(preferredId);
    },
    [fetchOrganizations]
  );

  // Owner name
  const ownerName =
    user?.name ||
    user?.fullName ||
    user?.username ||
    user?.email ||
    "Organization Owner";

  // Loading screen
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <div className="text-center">
          <div className="mx-auto mb-3 h-9 w-9 animate-spin rounded-full border-4 border-purple-500 border-t-transparent" />

          <p className="text-sm text-slate-400">
            Loading organization...
          </p>
        </div>
      </div>
    );
  }

  // No organization found
  if (!organization) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 p-6">

        <h2 className="text-xl font-semibold text-white">
          Organization not found
        </h2>

        <p className="mt-2 text-center text-sm text-slate-400">
          {error}
        </p>

        <button
          type="button"
          onClick={() => {
            setLoading(true);
            fetchOrganizations();
          }}
          className="mt-5 rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white hover:bg-purple-700"
        >
          Retry
        </button>

      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-950">

      {/* Sidebar */}
      <Sidebar
        role="owner"
        organizationId={organization._id}
        organizationName={organization.name}
        organizations={organizations}
        user={{
          ...user,
          name: ownerName,
        }}
        onOrganizationChange={handleOrganizationChange}
        onOrganizationsRefresh={handleOrganizationsRefresh}
      />

      {/* Main Content */}
      <div className="min-w-0 flex-1">

        {/* Topbar */}
        <Topbar
          role="owner"
          orgId={organization._id}
          teamName={organization.name}
          organizationName={organization.name}
          organization={organization}
          user={{
            ...user,
            name: ownerName,
          }}
        />

        {/* Dashboard Pages */}
        <main className="min-w-0 p-6">

          <Outlet
            context={{
              organization,
              organizationId: organization._id,
              organizations,
              refreshOrganizations: handleOrganizationsRefresh,
              switchOrganization: handleOrganizationChange,
            }}
          />

        </main>
      </div>
    </div>
  );
};

export default OwnerLayout;
