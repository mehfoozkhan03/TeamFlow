
import { useCallback, useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { Menu, X } from "lucide-react";

import { Sidebar } from "../../ResuableComponents/Sidebar";
import { Topbar } from "../../ResuableComponents/Topbar";
import { getMyOrganizations } from "../../Services/OrganizationServices";

const STORAGE_KEY = "ownerSelectedOrganizationId";
const THEME_KEY = "teamflow-theme";

// =====================================
// NORMALIZE ORGANIZATIONS
// =====================================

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

// =====================================
// OWNER LAYOUT
// =====================================

const OwnerLayout = () => {
  const location = useLocation();

  const user = useSelector((state) => state.user.user);

  const passedOrganizationId = location.state?.organizationId;

  const [organizations, setOrganizations] = useState([]);
  const [organization, setOrganization] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // =====================================
  // GLOBAL THEME
  // =====================================

  const [isDarkMode, setIsDarkMode] = useState(() => {
  try {
    const savedTheme = localStorage.getItem(THEME_KEY);
    const isDark = savedTheme === "dark";

    // Apply theme immediately, before the first render.
    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.style.colorScheme = isDark
      ? "dark"
      : "light";

    return isDark;
  } catch {
    return false;
  }
});

  // Apply theme to entire application
  useEffect(() => {
    const root = document.documentElement;

    root.classList.toggle("dark", isDarkMode);

    root.style.colorScheme = isDarkMode ? "dark" : "light";

    try {
      localStorage.setItem(
        THEME_KEY,
        isDarkMode ? "dark" : "light"
      );
    } catch (err) {
      console.error("Theme storage error:", err);
    }
  }, [isDarkMode]);

  // Toggle theme
  const handleThemeToggle = useCallback(() => {
    setIsDarkMode((prev) => !prev);
  }, []);

  // =====================================
  // MOBILE SIDEBAR
  // =====================================

  useEffect(() => {
    setIsSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!isSidebarOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsSidebarOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;

      document.removeEventListener("keydown", handleEscape);
    };
  }, [isSidebarOpen]);

  // =====================================
  // ORGANIZATION STORAGE
  // =====================================

  const getSavedOrganizationId = () => {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  };

  const saveOrganizationId = (id) => {
    if (!id) return;

    try {
      localStorage.setItem(STORAGE_KEY, String(id));
    } catch (err) {
      console.error("Organization storage error:", err);
    }
  };

  // =====================================
  // FETCH ORGANIZATIONS
  // =====================================

  const fetchOrganizations = useCallback(
    async (preferredId = null) => {
      const startTime = Date.now();

      try {
        setError("");

        const response = await getMyOrganizations();

        console.log("MY ORGANIZATIONS RESPONSE:", response);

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

        setOrganizations(normalizedOrganizations);

        const savedId = getSavedOrganizationId();

        const desiredId =
          preferredId ||
          passedOrganizationId ||
          savedId;

        const selectedOrg =
          normalizedOrganizations.find(
            (org) => org._id === String(desiredId)
          ) ||
          normalizedOrganizations.find(
            (org) => org.role === "owner"
          ) ||
          normalizedOrganizations[0];

        if (selectedOrg) {
          setOrganization(selectedOrg);

          saveOrganizationId(selectedOrg._id);
        } else {
          setOrganization(null);

          try {
            localStorage.removeItem(STORAGE_KEY);
          } catch {
            // Ignore storage errors.
          }

          setError("No organizations found.");
        }

        return normalizedOrganizations;

      } catch (err) {
        console.error("FETCH ORGANIZATIONS ERROR:", err);

        setError(
          err?.response?.data?.message ||
          err?.response?.data?.msg ||
          err?.message ||
          "Unable to load organizations."
        );

        return [];

      } finally {
        // Minimum loader display time: 1000ms
        const elapsed = Date.now() - startTime;

        const remaining = Math.max(0, 1000 - elapsed);

        if (remaining > 0) {
          await new Promise((resolve) =>
            setTimeout(resolve, remaining)
          );
        }

        setLoading(false);
      }
    },
    [passedOrganizationId]
  );

  // Initial fetch
  useEffect(() => {
    fetchOrganizations();
  }, [fetchOrganizations]);

  // =====================================
  // SWITCH ORGANIZATION
  // =====================================

  const handleOrganizationChange = useCallback(
    (orgId) => {
      const selected = organizations.find(
        (org) => org._id === String(orgId)
      );

      if (!selected) {
        console.error("Organization not found:", orgId);
        return;
      }

      setOrganization(selected);

      saveOrganizationId(selected._id);

      setIsSidebarOpen(false);
    },
    [organizations]
  );

  // =====================================
  // REFRESH ORGANIZATIONS
  // =====================================

  const handleOrganizationsRefresh = useCallback(
    async (preferredId = null) => {
      if (preferredId) {
        saveOrganizationId(preferredId);
      }

      return await fetchOrganizations(preferredId);
    },
    [fetchOrganizations]
  );

  // =====================================
  // USER INFORMATION
  // =====================================

  const ownerName =
    user?.name ||
    user?.fullName ||
    user?.username ||
    user?.email ||
    "Organization Owner";

  const currentUser = {
    ...user,
    name: ownerName,
  };

  // =====================================
  // TOPBAR PROPS
  // =====================================

  const topbarProps = {
    role: "owner",
    orgId: organization?._id,
    teamName: organization?.name,
    organizationName: organization?.name,
    organization,
    user: currentUser,

    isDarkMode,
    onToggleTheme: handleThemeToggle,
  };

  // =====================================
  // LOADING SCREEN
  // =====================================

  // if (loading) {
  //   return (
  //     <div className="flex h-dvh w-full items-center justify-center bg-slate-50 px-4 transition-colors duration-300 dark:bg-slate-950">

  //       <div className="text-center">

  //         {/* Purple Spinner */}
  //         <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-purple-200 border-t-purple-600 dark:border-slate-700 dark:border-t-purple-500" />

  //         <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
  //           Loading organization...
  //         </p>

  //       </div>
  //     </div>
  //   );
  // }

  // =====================================
  // NO ORGANIZATION SCREEN
  // =====================================

  if (!organization) {
    return (
      <div className="flex h-dvh w-full flex-col items-center justify-center bg-slate-50 px-4 py-6 dark:bg-slate-950">

        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          Organization not found
        </h2>

        <p className="mt-2 max-w-md text-center text-sm text-slate-500 dark:text-slate-400">
          {error}
        </p>

        <button
          type="button"
          onClick={() => {
            setLoading(true);
            fetchOrganizations();
          }}
          className="mt-5 rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-purple-700"
        >
          Retry
        </button>

      </div>
    );
  }

  // =====================================
  // MAIN LAYOUT
  // =====================================

  return (
    <div className="relative flex h-dvh w-full min-w-0 overflow-hidden bg-slate-50 transition-colors duration-300 dark:bg-slate-950">

      {/* MOBILE SIDEBAR OVERLAY */}

      {isSidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/65 backdrop-blur-[2px] lg:hidden"
        />
      )}

      {/* SIDEBAR */}

      <aside
        id="owner-mobile-sidebar"
        className={`
          fixed inset-y-0 left-0 z-50
          h-dvh w-[270px] min-w-[270px] max-w-[85vw]
          border-r transition-transform duration-300 ease-in-out
          ${isDarkMode ? "border-slate-800" : "border-gray-200"}
          lg:relative lg:inset-auto
          lg:h-dvh lg:w-[270px]
          lg:min-w-[270px] lg:max-w-none
          lg:shrink-0 lg:translate-x-0
          ${
            isSidebarOpen
              ? "translate-x-0"
              : "-translate-x-full lg:translate-x-0"
          }
        `}
      >
        <Sidebar
          role="owner"
          organizationId={organization._id}
          organizationName={organization.name}
          organizations={organizations}
          user={currentUser}
          onOrganizationChange={handleOrganizationChange}
          onOrganizationsRefresh={handleOrganizationsRefresh}
          darkMode={isDarkMode}
        />
      </aside>

      {/* MAIN DASHBOARD AREA */}

      <div className="flex h-dvh min-h-0 min-w-0 flex-1 flex-col overflow-hidden">

        {/* MOBILE HEADER */}

        <header
          className="
            flex h-16 w-full shrink-0
            items-center justify-between gap-2
            border-b border-slate-200 bg-white px-3
            transition-colors duration-300
            dark:border-slate-800 dark:bg-slate-950
            sm:px-5 lg:hidden
          "
        >
          <div className="flex min-w-0 flex-1 items-center gap-3">

            <button
              type="button"
              aria-label={
                isSidebarOpen ? "Close sidebar" : "Open sidebar"
              }
              aria-controls="owner-mobile-sidebar"
              aria-expanded={isSidebarOpen}
              onClick={() =>
                setIsSidebarOpen((prev) => !prev)
              }
              className="
                flex h-10 w-10 shrink-0
                items-center justify-center rounded-lg
                text-slate-700 hover:bg-slate-100
                dark:text-white dark:hover:bg-slate-800
              "
            >
              {isSidebarOpen ? (
                <X size={21} />
              ) : (
                <Menu size={22} />
              )}
            </button>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                TeamFlow
              </p>

              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {organization.name}
              </p>
            </div>
          </div>

          {/* MOBILE TOPBAR */}

          <div className="flex shrink-0 items-center justify-end">
            <Topbar
              {...topbarProps}
              compact={true}
            />
          </div>
        </header>

        {/* DESKTOP TOPBAR */}

        <div className="hidden w-full shrink-0 lg:block">
          <Topbar {...topbarProps} />
        </div>

        {/* DASHBOARD CONTENT */}

        <main
          className="
            min-h-0 min-w-0 flex-1
            overflow-x-hidden overflow-y-auto
            transition-colors duration-200
            bg-slate-50 dark:bg-slate-950
          "
        >
          <Outlet
            context={{
              organization,
              organizationId: organization._id,
              organizations,

              refreshOrganizations: handleOrganizationsRefresh,
              switchOrganization: handleOrganizationChange,

              isDarkMode,
              toggleTheme: handleThemeToggle,
            }}
          />
        </main>

      </div>
    </div>
  );
};

export default OwnerLayout;
