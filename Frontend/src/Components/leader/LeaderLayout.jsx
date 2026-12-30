
import { createPortal } from "react-dom";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

import { Sidebar } from "../../ResuableComponents/Sidebar";
import { Topbar } from "../../ResuableComponents/Topbar";

import { getOrganizationById } from "../../Services/OrganizationServices";
import { getMyTeams } from "../../Services/TeamServices";

// ================= RESPONSE HANDLER =================

const getResponseData = (response) => {
  return response?.data?.data ?? response?.data ?? response;
};

// ================= LEADER LAYOUT =================

const LeaderLayout = () => {
  const location = useLocation();
  const routeState = location.state || {};

  const authUser = useSelector((state) => state.user?.user);

  // ================= USER DETAILS =================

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

  // ================= WORKSPACE STATES =================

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

  const [error, setError] = useState("");

  // ================= MOBILE SIDEBAR =================

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // CLOSE SIDEBAR WHEN ROUTE CHANGES

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // PREVENT BACKGROUND SCROLL

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  // CLOSE SIDEBAR WITH ESCAPE KEY

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // ================= FETCH TEAM AND ORGANIZATION =================

  useEffect(() => {
    let isMounted = true;

    const fetchLayoutData = async () => {
      try {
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

        const resolvedTeamName =
          currentTeam?.teamName ||
          currentTeam?.name ||
          membership?.teamName ||
          membership?.name ||
          routeState.team?.teamName ||
          routeState.team?.name ||
          "Team";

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
      }
    };

    fetchLayoutData();

    return () => {
      isMounted = false;
    };
  }, [routeState.teamId]);

  // ================= ORGANIZATION NAME =================

  const organizationName =
    organization?.name ||
    organization?.organizationName ||
    "Organization";

  // ================= SIDEBAR PROPS =================

  const sidebarProps = {
    role: "leader",
    organizationId: orgId,
    teamName,
    organizationName,
    user: leaderUser,
  };

  // ================= SHARED DATA =================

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
    loading: false,
    error,
  };

  // ================= MOBILE SIDEBAR PORTAL =================

  const mobileSidebar = createPortal(
    <div
      className={`
        fixed inset-0 z-[9999] lg:hidden
        transition-opacity duration-300 ease-in-out
        ${
          mobileMenuOpen
            ? "visible opacity-100"
            : "invisible opacity-0 pointer-events-none"
        }
      `}
    >
      {/* BACKDROP */}

      <button
        type="button"
        aria-label="Close navigation menu"
        onClick={() => setMobileMenuOpen(false)}
        className="
          absolute inset-0
          h-full w-full
          bg-black/50
        "
      />

      {/* MOBILE DRAWER */}

      <aside
        className={`
          fixed inset-y-0 left-0 z-[10000]
          h-dvh
          w-[270px] max-w-[85vw]
          overflow-hidden
          border-r border-slate-200
          bg-white shadow-2xl
          dark:border-slate-800
          dark:bg-slate-900
          transform-gpu
          transition-transform
          duration-300
          ease-in-out
          ${
            mobileMenuOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }
        `}
      >
        {/* DRAWER HEADER */}

        <div
          className="
            flex h-14 shrink-0
            items-center justify-between
            border-b border-slate-200
            px-4
            dark:border-slate-800
          "
        >
          <span
            className="
              truncate text-sm font-semibold
              text-slate-900
              dark:text-slate-100
            "
          >
            {organizationName}
          </span>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close sidebar"
            className="
              flex h-9 w-9 shrink-0
              items-center justify-center
              rounded-lg
              text-slate-500
              transition-colors
              hover:bg-slate-100
              dark:text-slate-400
              dark:hover:bg-slate-800
            "
          >
            <X size={20} />
          </button>
        </div>

        {/* SIDEBAR CONTENT */}

        <div
          className="
            h-[calc(100%-56px)]
            w-full min-w-0
            overflow-x-hidden
            overflow-y-auto
          "
        >
          <Sidebar
            {...sidebarProps}
            onNavigate={() => setMobileMenuOpen(false)}
          />
        </div>
      </aside>
    </div>,
    document.body
  );

  // ================= UI =================

  return (
    <div
      className="
        flex h-dvh w-full min-w-0 max-w-full
        overflow-hidden
        bg-slate-50 text-slate-900
        dark:bg-slate-900 dark:text-slate-100
      "
    >
      {/* DESKTOP SIDEBAR */}

      <aside
        className="
          hidden lg:block
          h-full w-[270px] min-w-[270px]
          shrink-0 overflow-hidden
          border-r border-slate-200
          bg-white
          dark:border-slate-800
          dark:bg-slate-900
        "
      >
        <div
          className="
            h-full w-full min-w-0
            overflow-x-hidden overflow-y-auto
          "
        >
          <Sidebar {...sidebarProps} />
        </div>
      </aside>

      {/* MAIN LAYOUT */}

      <div
        className="
          flex h-full min-h-0
          w-full min-w-0 max-w-full
          flex-1 flex-col
          overflow-hidden
          bg-slate-50
          dark:bg-slate-900
        "
      >
        {/* TOPBAR */}

        <header
          className="
            relative z-50
            flex w-full min-w-0
            shrink-0 items-center
            border-b border-slate-200
            bg-white text-slate-900
            dark:border-slate-800
            dark:bg-slate-900
            dark:text-slate-100
          "
        >
          {/* MOBILE MENU BUTTON */}

          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation"
            aria-expanded={mobileMenuOpen}
            className="
              flex h-12 w-12 shrink-0
              items-center justify-center
              rounded-lg
              text-slate-700
              transition-colors duration-200
              hover:bg-slate-100
              dark:text-slate-200
              dark:hover:bg-slate-800
              lg:hidden
            "
          >
            <Menu size={22} />
          </button>

          {/* TOPBAR CONTENT */}

          <div className="min-w-0 flex-1">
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
          </div>
        </header>

        {/* PAGE CONTENT */}

        <main
          className="
            relative
            min-h-0 min-w-0
            w-full max-w-full
            flex-1
            overflow-x-hidden
            overflow-y-auto
            overscroll-contain
            bg-slate-50
            text-slate-900
            dark:bg-slate-900
            dark:text-slate-100
          "
        >
          {error ? (
            <div className="w-full min-w-0 p-4 sm:p-6">
              <p
                className="
                  w-full max-w-full
                  break-words
                  rounded-lg
                  border border-red-200
                  bg-red-50
                  p-3 text-sm text-red-600
                  dark:border-red-900/50
                  dark:bg-red-950/30
                  dark:text-red-400
                "
              >
                {error}
              </p>
            </div>
          ) : (
            <div className="w-full min-w-0 max-w-full">
              <Outlet context={sharedData} />
            </div>
          )}
        </main>
      </div>

      {/* PORTAL DRAWER */}

      {mobileSidebar}
    </div>
  );
};

export default LeaderLayout;
