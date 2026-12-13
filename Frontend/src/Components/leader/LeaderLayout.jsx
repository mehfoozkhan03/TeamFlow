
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
  const routeState = location.state || {};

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

  // Workspace states
  const [organization, setOrganization] = useState(null);
  const [team, setTeam] = useState(null);

  const [orgId, setOrgId] = useState(
    routeState.organizationId || null
  );

  const [teamId, setTeamId] = useState(
    routeState.teamId || null
  );

  const [teamName, setTeamName] = useState(
    routeState.team?.teamName ||
    routeState.team?.name ||
    "Team"
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Mobile sidebar state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Close sidebar after navigation
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Fetch team and organization
  useEffect(() => {
    let isMounted = true;

    const fetchLayoutData = async () => {
      try {
        setLoading(true);
        setError("");

        const teamsResponse = await getMyTeams();
        const teamsData = getResponseData(teamsResponse);

        const memberships = Array.isArray(teamsData)
          ? teamsData
          : teamsData?.teams || [];

        if (!memberships.length) {
          throw new Error(
            "No team membership found for this user."
          );
        }

        // Find selected team
        const membership =
          memberships.find((item) => {
            const id =
              item.teamId?._id ||
              item.teamId ||
              item._id;

            return (
              routeState.teamId &&
              String(id) === String(routeState.teamId)
            );
          }) || memberships[0];

        // Resolve team object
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

        // Resolve actual team name from available response fields
        const resolvedTeamName =
          currentTeam?.teamName ||
          currentTeam?.name ||
          membership?.teamName ||
          membership?.name ||
          routeState.team?.teamName ||
          routeState.team?.name ||
          "Team";

        // Resolve organization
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
        setTeamName(resolvedTeamName);
        setTeamId(String(resolvedTeamId));
        setOrgId(String(resolvedOrgId));

        // Fetch organization if not populated
        let currentOrganization =
          typeof organizationValue === "object"
            ? organizationValue
            : null;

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

  // Organization name
  const organizationName =
    organization?.name ||
    organization?.organizationName ||
    "Organization";

  // Sidebar props
  const sidebarProps = {
    role: "leader",
    organizationId: orgId,
    teamName,
    organizationName,
    user: leaderUser,
  };

  // Data passed to child pages
  const sharedData = {
    orgId,
    organizationId: orgId,
    teamId,
    organization,
    organizationName,
    team,
    currentTeam: team,
    selectedTeam: team,
    teamName,
    user: leaderUser,
    leaderUser,
    role: "leader",
    loading,
    error,
  };

  return (
    <div className="flex min-h-screen w-full min-w-0 overflow-x-hidden bg-[#f8f9fc]">

      {/* Desktop Sidebar */}
      <aside className="hidden w-[270px] shrink-0 lg:block">
        <Sidebar {...sidebarProps} />
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden">

          {/* Overlay */}
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileMenuOpen(false)}
            className="absolute inset-0 h-full w-full bg-black/50"
          />

          {/* Sidebar */}
          <aside className="absolute inset-y-0 left-0 z-[101] h-full w-[min(85vw,270px)] overflow-hidden bg-white shadow-2xl">

            <Sidebar
              {...sidebarProps}
              onNavigate={() => setMobileMenuOpen(false)}
            />

          </aside>
        </div>
      )}

      {/* Main Layout */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">

        {/* Topbar */}
        <Topbar
          role="leader"
          orgId={orgId}
          teamId={teamId}
          organization={organization}
          team={team}
          organizationName={organizationName}
          teamName={teamName}
          user={leaderUser}
          onMenuClick={() => setMobileMenuOpen(true)}
        />

        {/* Page Content */}
        <main className="w-full min-w-0 flex-1 overflow-x-hidden">

          {loading ? (
            <div className="flex min-h-[300px] items-center justify-center px-4">
              <p className="text-sm text-slate-500">
                Loading workspace...
              </p>
            </div>
          ) : error ? (
            <div className="p-4 sm:p-6">
              <p className="break-words text-sm text-red-500">
                {error}
              </p>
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
