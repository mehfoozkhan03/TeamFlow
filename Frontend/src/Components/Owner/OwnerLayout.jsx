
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
    const fetchOrganizations = async () => {
      try {
        setLoading(true);

        const response = await getMyOrganizations();

        const orgList = response.data?.organizations || [];

        setOrganizations(orgList);

        const selectedOrg = orgList.find(
          (org) => org._id === orgId
        );

        setOrganization(selectedOrg || null);
      } catch (error) {
        console.error("Organizations fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrganizations();
  }, [orgId]);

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
    return <div className="p-6">Organization not found.</div>;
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
          teamName={organization.name}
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
