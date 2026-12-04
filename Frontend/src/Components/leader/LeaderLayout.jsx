
import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

import { Sidebar } from "../../ResuableComponents/Sidebar";
import { Topbar } from "../../ResuableComponents/Topbar";

import { getOrganizationById } from "../../Services/OrganizationServices";
import { getMyTeams } from "../../Services/TeamServices";

const getResponseData = (response) => {
  return response?.data?.data ?? response?.data ?? response;
};

const LeaderLayout = () => {
  const location = useLocation();

  // Route state received after login
  const routeState = location.state || {};

  // Logged-in user from Redux
  const authUser = useSelector((state) => state.user?.user);

  const leaderName =
    authUser?.name ||
    authUser?.fullName ||
    authUser?.username ||
    authUser?.email ||
    "Team Leader";

  const leaderUser = {
    ...authUser,
    name: leaderName,
  };

  const [organization, setOrganization] = useState(null);
  const [team, setTeam] = useState(null);

  const [orgId, setOrgId] = useState(
    routeState.organizationId || null
  );

  const [teamId, setTeamId] = useState(
    routeState.teamId || null
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchLayoutData = async () => {
      try {
        setLoading(true);
        setError("");

        // Fetch all team memberships
        const teamsResponse = await getMyTeams();
        const teamsData = getResponseData(teamsResponse);

        const memberships = Array.isArray(teamsData)
          ? teamsData
          : teamsData?.teams || [];

        if (!memberships.length) {
          throw new Error("No team membership found for this user.");
        }

        // Find selected team; fallback to first team on refresh
        const membership = memberships.find((item) => {
          const id =
            item.teamId?._id ||
            item.teamId ||
            item._id;

          return (
            routeState.teamId &&
            String(id) === String(routeState.teamId)
          );
        }) || memberships[0];

        // Support populated and unpopulated team references
        const currentTeam =
          membership.teamId &&
          typeof membership.teamId === "object"
            ? membership.teamId
            : membership;

        const resolvedTeamId =
          currentTeam?._id ||
          membership.teamId?._id ||
          membership.teamId ||
          membership._id;

        // Resolve organization reference
        const organizationValue =
          membership.organizationId ||
          currentTeam.organizationId ||
          currentTeam.organization ||
          currentTeam.org;

        const resolvedOrgId =
          typeof organizationValue === "object"
            ? organizationValue?._id
            : organizationValue;

        if (!resolvedTeamId || !resolvedOrgId) {
          throw new Error(
            "Team ID or organization ID is missing."
          );
        }

        if (!isMounted) return;

        setTeam(currentTeam);
        setTeamId(String(resolvedTeamId));
        setOrgId(String(resolvedOrgId));

        // Use populated organization if available
        let currentOrganization =
          typeof organizationValue === "object"
            ? organizationValue
            : null;

        // Fetch organization when not populated
        if (!currentOrganization) {
          const orgResponse =
            await getOrganizationById(resolvedOrgId);

          const orgData = getResponseData(orgResponse);

          currentOrganization =
            orgData?.organization ||
            orgData?.data?.organization ||
            orgData;
        }

        if (!isMounted) return;

        setOrganization(currentOrganization);
      } catch (err) {
        console.error("Leader layout data error:", err);

        if (isMounted) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load organization and team details."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchLayoutData();

    return () => {
      isMounted = false;
    };
  }, [routeState.teamId]);

  // Dynamic organization name
  const organizationName =
    organization?.name ||
    organization?.organizationName ||
    "Organization";

  // Dynamic team name
  const teamName =
    team?.teamName ||
    team?.name ||
    "Team";

  // Consistent context for every leader page
  const sharedData = {
    // IDs
    orgId,
    organizationId: orgId,
    teamId,

    // Organization
    organization,
    organizationName,

    // Team
    team,
    currentTeam: team,
    selectedTeam: team,
    teamName,

    // Logged-in user
    user: leaderUser,
    leaderUser,

    // Role
    role: "leader",

    // Loading and error
    loading,
    error,
  };

  return (
    <div className="flex min-h-screen bg-[#f8f9fc]">

      <Sidebar
        role="leader"
        orgId={orgId}
        teamId={teamId}
        organization={organization}
        team={team}
        organizationName={organizationName}
        teamName={teamName}
        user={leaderUser}
      />

      <div className="flex min-w-0 flex-1 flex-col">

        <Topbar
          role="leader"
          orgId={orgId}
          teamId={teamId}
          organization={organization}
          team={team}
          organizationName={organizationName}
          teamName={teamName}
          user={leaderUser}
        />

        <main className="min-w-0 flex-1">

          {loading ? (
            <div className="flex min-h-[300px] items-center justify-center">
              <p className="text-sm text-gray-500">
                Loading workspace...
              </p>
            </div>
          ) : error ? (
            <div className="p-6">
              <p className="text-sm text-red-500">{error}</p>
            </div>
          ) : (
            <Outlet context={sharedData} />
          )}

        </main>
      </div>
    </div>
  );
};

export default LeaderLayout;
