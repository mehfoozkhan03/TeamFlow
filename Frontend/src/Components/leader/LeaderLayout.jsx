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

  // UI state for the mobile navigation drawer
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Close the mobile drawer whenever the route changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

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
          throw new Error("No team membership found for this user.");
        }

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

  const organizationName =
    organization?.name ||
    organization?.organizationName ||
    "Organization";

  const teamName =
    team?.teamName ||
    team?.name ||
    "Team";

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
      {/* Desktop sidebar */}
      <aside className="hidden shrink-0 lg:block">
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
      </aside>

      {/* Mobile sidebar drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-100 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileMenuOpen(false)}
            className="absolute inset-0 h-full w-full bg-black/50"
          />

          <aside className="absolute inset-y-0 left-0 z-10 h-full w-[min(82vw,280px)] max-w-70 overflow-y-auto bg-white shadow-2xl">
            <div className="flex items-center justify-end border-b border-gray-100 px-3 py-2">
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-2 text-2xl leading-none text-gray-500 hover:bg-gray-100"
              >
                ×
              </button>
            </div>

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
          </aside>
        </div>
      )}

      <div className="flex min-w-0 w-full flex-1 flex-col">
        {/* Mobile menu trigger */}
        <div className="flex items-center gap-3 border-b border-gray-200 bg-white px-3 py-2.5 lg:hidden">
          <button
            type="button"
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen(true)}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="h-5 w-5"
            >
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <span className="min-w-0 truncate text-sm font-semibold text-gray-800">
            {teamName}
          </span>
        </div>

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

        <main className="min-w-0 w-full flex-1 overflow-x-hidden">
          {loading ? (
            <div className="flex min-h-75 items-center justify-center px-4">
              <p className="text-sm text-gray-500">
                Loading workspace...
              </p>
            </div>
          ) : error ? (
            <div className="p-4 sm:p-6">
              <p className="wrap-break-word text-sm text-red-500">{error}</p>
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
