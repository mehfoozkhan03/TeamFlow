
import { useEffect, useState } from "react";
import { Outlet, useParams } from "react-router-dom";
import { useSelector } from "react-redux";

import { Sidebar } from "../../ResuableComponents/Sidebar";
import { Topbar } from "../../ResuableComponents/Topbar";

import {
  getMyOrganizations,
} from "../../Services/OrganizationServices";

const OwnerLayout = () => {
  const { orgId } = useParams();
  const user = useSelector((state) => state.user.user);

  const [organizations, setOrganizations] = useState([]);
  const [organization, setOrganization] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchOrganizations = async () => {
      try {
        setLoading(true);

        const response = await getMyOrganizations();

        console.log("Organizations API Response:", response);

        // Handle different API response structures
        const orgList = Array.isArray(response?.organizations)
          ? response.organizations
          : Array.isArray(response?.data?.organizations)
            ? response.data.organizations
            : Array.isArray(response?.data)
              ? response.data
              : Array.isArray(response)
                ? response
                : [];

        console.log("Raw Organization List:", orgList);

        // Normalize organization objects
        const normalizedOrganizations = orgList
          .map((item) => {
            const org =
              item.organization ||
              item.org ||
              item;

            const organizationId =
              org?._id ||
              item.organizationId ||
              item.orgId;

            if (!organizationId) return null;

            return {
              ...org,
              _id: organizationId,
              role:
                item.membership?.role ||
                item.member?.role ||
                item.organizationMember?.role ||
                item.role ||
                org.role ||
                "",
            };
          })
          .filter(Boolean);

        console.log(
          "Normalized Organizations:",
          normalizedOrganizations
        );

        if (!isMounted) return;

        setOrganizations(normalizedOrganizations);

        // Find selected organization
        const selectedOrg = normalizedOrganizations.find(
          (org) => String(org._id) === String(orgId)
        );

        console.log("Selected Organization:", selectedOrg);

        setOrganization(selectedOrg || null);

      } catch (error) {
        console.error(
          "Organizations fetch error:",
          error.response?.data || error
        );

        if (isMounted) {
          setOrganizations([]);
          setOrganization(null);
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
  }, [orgId]);

  const ownerName =
    user?.name ||
    user?.fullName ||
    user?.username ||
    user?.email ||
    "Organization Owner";

  if (loading) {
    return (
      <div className="p-6">
        Loading organization...
      </div>
    );
  }

  if (!organization) {
    return (
      <div className="p-6">
        <h2 className="text-xl font-semibold text-slate-800">
          Organization not found
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          The organization could not be found in your organization list.
          Check the API response in your browser console.
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50">

      <Sidebar
        role="owner"
        organizationName={organization.name}
        organizations={organizations}
        user={{ ...user, name: ownerName }}
      />

      <div className="min-w-0 flex-1">

        <Topbar
          role="owner"
          orgId={orgId}
          teamName={organization.name}
          organization={organization}
          user={{ ...user, name: ownerName }}
        />

        <main className="p-6">
          <Outlet />
        </main>

      </div>
    </div>
  );
};

export default OwnerLayout;
