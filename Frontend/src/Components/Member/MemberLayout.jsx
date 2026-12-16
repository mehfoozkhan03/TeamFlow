
import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { Menu } from "lucide-react";

import { Sidebar } from "../../ResuableComponents/Sidebar";
import { Topbar } from "../../ResuableComponents/Topbar";
import { getMyTeams } from "../../Services/TeamServices";

// ================= LOADER CONFIGURATION =================

// Set loader duration in milliseconds
const MIN_LOADER_DURATION = 800; // 2 seconds

export const MemberLayout = () => {
  const user = useSelector((state) => state.user?.user);

  const location = useLocation();

  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // ================= FETCH MEMBER TEAMS =================

  useEffect(() => {
    let isMounted = true;
    let hideLoaderTimeout;

    const fetchMyTeams = async () => {
      const startTime = Date.now();

      try {
        setLoading(true);
        setError("");

        const response = await getMyTeams();

        console.log("My Teams Response:", response);

        const teamList =
          response?.teams ||
          response?.data?.teams ||
          [];

        if (isMounted) {
          setTeams(Array.isArray(teamList) ? teamList : []);
        }
      } catch (error) {
        console.error("Error fetching member teams:", error);

        if (isMounted) {
          setTeams([]);

          setError(
            error?.response?.data?.message ||
              "Unable to load your teams."
          );
        }
      } finally {
        // Calculate remaining loader duration
        const elapsedTime = Date.now() - startTime;

        const remainingTime = Math.max(
          0,
          MIN_LOADER_DURATION - elapsedTime
        );

        hideLoaderTimeout = setTimeout(() => {
          if (isMounted) {
            setLoading(false);
          }
        }, remainingTime);
      }
    };

    fetchMyTeams();

    return () => {
      isMounted = false;

      if (hideLoaderTimeout) {
        clearTimeout(hideLoaderTimeout);
      }
    };
  }, []);

  // ================= USER DETAILS =================

  const memberUser = {
    ...user,
    name:
      user?.name ||
      user?.fullName ||
      user?.username ||
      user?.email?.split("@")[0] ||
      "Team Member",
  };

  // ================= TEAM DETAILS =================

  const currentTeam = teams[0] || null;

  const organization =
    currentTeam?.organizationId ||
    currentTeam?.organization ||
    currentTeam?.org ||
    null;

  const organizationId =
    typeof organization === "object"
      ? organization?._id
      : organization;

  const teamId = currentTeam?._id || null;

  const teamName = loading
    ? "Loading team..."
    : currentTeam?.teamName ||
      currentTeam?.name ||
      "No team joined";

  // ================= ACTIVE PAGE =================

  const activeTab = location.pathname
    .split("/")
    .filter(Boolean)
    .pop();

  const activeTabName = {
    overview: "Overview",
    tasks: "My Tasks",
    "my-tasks": "My Tasks",
    projects: "Projects",
    members: "Team Members",
    "team-members": "Team Members",
    activity: "Activity",
    notifications: "Notifications",
    profile: "My Profile",
  };

  const currentPage =
    activeTabName[activeTab] ||
    activeTab?.replace(/-/g, " ") ||
    "Dashboard";

  // ================= MOBILE MENU =================

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // ================= MEMBER PAGE LOADER =================

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950">
        <div className="flex flex-col items-center gap-3">

          <div className="w-9 h-9 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />

          <p className="text-sm text-gray-400">
            Loading your dashboard...
          </p>

        </div>
      </div>
    );
  }

  // ================= UI =================

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-slate-50 dark:bg-slate-950">

      {/* ================= DESKTOP SIDEBAR ================= */}

      <aside className="hidden shrink-0 md:flex">
        <Sidebar
          role="member"
          teamName={teamName}
          user={memberUser}
        />
      </aside>

      {/* ================= MOBILE OVERLAY ================= */}

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden"
          onClick={closeMobileMenu}
        />
      )}

      {/* ================= MOBILE SIDEBAR ================= */}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          w-[270px] max-w-[85vw]
          overflow-hidden
          bg-white shadow-xl
          transition-transform duration-300 ease-in-out
          md:hidden
          ${
            mobileMenuOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }
        `}
      >
        <div className="h-full w-full overflow-y-auto overflow-x-hidden">
          <Sidebar
            role="member"
            teamName={teamName}
            user={memberUser}
            onClose={closeMobileMenu}
          />
        </div>
      </aside>

      {/* ================= MAIN CONTENT ================= */}

      <div className="relative z-10 flex min-w-0 flex-1 flex-col overflow-visible">

        {/* ================= TOPBAR ================= */}

        <header
          className="
            relative z-50
            flex min-h-[72px] w-full shrink-0
            items-center
            overflow-visible
            border-b border-slate-200
            bg-white
            dark:border-slate-800 dark:bg-slate-950
          "
        >

          {/* MOBILE HAMBURGER */}

          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="ml-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-700 transition hover:bg-slate-100 md:hidden"
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            <Menu size={24} />
          </button>

          {/* MOBILE TEAM NAME + ACTIVE PAGE */}

          <div className="ml-2 min-w-0 flex-1 md:hidden">
            <p className="truncate text-sm font-bold text-slate-900">
              {teamName}
            </p>

            <p className="truncate text-xs font-medium capitalize text-violet-600">
              {currentPage}
            </p>
          </div>

          {/* DESKTOP TOPBAR */}

          <div className="relative hidden min-w-0 flex-1 overflow-visible md:block">
            <Topbar
              role="member"
              teamName={teamName}
              user={memberUser}
            />
          </div>

          {/* MOBILE TOPBAR */}

          <div className="relative min-w-0 shrink-0 overflow-visible md:hidden">
            <Topbar
              role="member"
              teamName={teamName}
              user={memberUser}
            />
          </div>

        </header>

        {/* ================= PAGE CONTENT ================= */}

        <main className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto">

          {/* ERROR MESSAGE */}

          {error && (
            <div className="px-4 pt-4 md:px-6">
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            </div>
          )}

          {/* CHILD ROUTES */}

          <Outlet
            context={{
              organizationId,
              teamId,
              currentTeam,
              teams,
              memberUser,
              loading,
              error,
            }}
          />

        </main>

      </div>
    </div>
  );
};

export default MemberLayout;
