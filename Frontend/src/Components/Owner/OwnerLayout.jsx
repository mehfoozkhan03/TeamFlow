
import { useCallback, useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

import { Sidebar } from "../../ResuableComponents/Sidebar";
import { Topbar } from "../../ResuableComponents/Topbar";

import { getMyOrganizations } from "../../Services/OrganizationServices";

const OwnerLayout = () => {
  const location = useLocation();

  const user = useSelector((state) => state.user.user);

  const passedOrganizationId = location.state?.organizationId;

  // States
  const [organizations, setOrganizations] = useState([]);
  const [organization, setOrganization] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Normalize organization response
  const normalizeOrganizations = (orgList) => {
    return orgList
      .map((item) => {
        const org = item.organization || item.org || item;

        const id =
          org?._id ||
          item.organizationId?._id ||
          item.organizationId ||
          item.orgId;

        if (!id) return null;

        const role =
          item.membership?.role ||
          item.member?.role ||
          item.organizationMember?.role ||
          item.role ||
          org.role ||
          "";

        return {
          ...org,
          _id: String(id),
          role: String(role).toLowerCase(),
        };
      })
      .filter(Boolean);
  };

  // Fetch organizations
  const fetchOrganizations = useCallback(
    async (preferredId = null) => {
      try {
        setError("");

        const response = await getMyOrganizations();

        console.log("My Organizations Response:", response);

        // Handle different API response structures
        const orgList =
          response?.organizations ||
          response?.data?.organizations ||
          response?.data?.data?.organizations ||
          [];

        if (!Array.isArray(orgList)) {
          throw new Error("Invalid organizations API response.");
        }

        const normalizedOrganizations =
          normalizeOrganizations(orgList);

        console.log(
          "Normalized Organizations:",
          normalizedOrganizations
        );

        // Update sidebar organization list
        setOrganizations(normalizedOrganizations);

        // Select preferred organization
        const selectedOrg =
          normalizedOrganizations.find(
            (org) =>
              preferredId &&
              org._id === String(preferredId)
          ) ||
          normalizedOrganizations.find(
            (org) =>
              passedOrganizationId &&
              org._id === String(passedOrganizationId)
          ) ||
          normalizedOrganizations.find(
            (org) => org.role === "owner"
          ) ||
          normalizedOrganizations[0];

        console.log("Selected Organization:", selectedOrg);

        if (selectedOrg) {
          setOrganization(selectedOrg);
        } else {
          setOrganization(null);
          setError("No organizations found.");
        }

        return normalizedOrganizations;

      } catch (err) {
        console.error("Fetch Organizations Error:", err);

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

  // Owner name
  const ownerName =
    user?.name ||
    user?.fullName ||
    user?.username ||
    user?.email ||
    "Organization Owner";

  // Initial loading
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
        onOrganizationsRefresh={fetchOrganizations}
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
              refreshOrganizations: fetchOrganizations,
            }}
          />

        </main>

      </div>
    </div>
  );
};

export default OwnerLayout;
