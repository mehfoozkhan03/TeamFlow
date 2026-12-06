
import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

import { Sidebar } from "../../ResuableComponents/Sidebar";
import { Topbar } from "../../ResuableComponents/Topbar";

import { getMyOrganizations } from "../../Services/OrganizationServices";

const OwnerLayout = () => {
  const location = useLocation();
  const user = useSelector((state) => state.user.user);

  const passedOrganizationId = location.state?.organizationId;

  const [organizations, setOrganizations] = useState([]);
  const [organization, setOrganization] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchOrganizations = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getMyOrganizations();

        console.log("Organizations API Response:", response);

        const orgList = Array.isArray(response?.organizations)
          ? response.organizations
          : Array.isArray(response?.data?.organizations)
            ? response.data.organizations
            : [];

        const normalizedOrganizations = orgList
          .map((item) => {
            const org = item.organization || item.org || item;

            const organizationId =
              org?._id ||
              item.organizationId?._id ||
              item.organizationId ||
              item.orgId;

            if (!organizationId) return null;

            const role =
              item.membership?.role ||
              item.member?.role ||
              item.organizationMember?.role ||
              item.role ||
              org.role ||
              "";

            return {
              ...org,
              _id: String(organizationId),
              role: String(role).toLowerCase(),
            };
          })
          .filter(Boolean);

        if (!isMounted) return;

        console.log("Normalized Organizations:", normalizedOrganizations);

        setOrganizations(normalizedOrganizations);

        const selectedOrg =
          normalizedOrganizations.find(
            (org) =>
              passedOrganizationId &&
              org._id === String(passedOrganizationId)
          ) ||
          normalizedOrganizations.find(
            (org) => org.role === "owner"
          );

        console.log("Selected Organization:", selectedOrg);

        if (!selectedOrg) {
          setError("No organization with owner access was found.");
          setOrganization(null);
        } else {
          setOrganization(selectedOrg);
        }
      } catch (error) {
        console.error("Organization fetch error:", error);

        if (isMounted) {
          setError(
            error.response?.data?.message ||
            error.message ||
            "Unable to load organizations."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchOrganizations();

    return () => {
      isMounted = false;
    };
  }, [passedOrganizationId]);

  const ownerName =
    user?.name ||
    user?.fullName ||
    user?.username ||
    user?.email ||
    "Organization Owner";

  if (loading) {
    return <div className="p-6">Loading organization...</div>;
  }

  if (!organization) {
    return (
      <div className="p-6">
        <h2 className="text-xl font-semibold text-red-600">
          Organization not found
        </h2>
        <p className="mt-2 text-sm text-slate-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar
        role="owner"
        organizationId={organization._id}
        organizationName={organization.name}
        organizations={organizations}
        user={{ ...user, name: ownerName }}
      />

      <div className="min-w-0 flex-1">
        <Topbar
          role="owner"
          orgId={organization._id}
          teamName={organization.name}
          organization={organization}
          user={{ ...user, name: ownerName }}
        />

        <main className="p-6">
          <Outlet
            context={{
              organization,
              organizationId: organization._id,
              organizations,
      }}
/>
        </main>
      </div>
    </div>
  );
};

export default OwnerLayout;
