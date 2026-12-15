
import { useCallback, useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { Menu, X } from "lucide-react";

import { Sidebar } from "../../ResuableComponents/Sidebar";
import { Topbar } from "../../ResuableComponents/Topbar";
import { getMyOrganizations } from "../../Services/OrganizationServices";

const STORAGE_KEY = "ownerSelectedOrganizationId";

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

const OwnerLayout = () => {
  const location = useLocation();
  const user = useSelector((state) => state.user.user);

  const passedOrganizationId = location.state?.organizationId;

  const [organizations, setOrganizations] = useState([]);
  const [organization, setOrganization] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Close mobile sidebar after navigation
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [location.pathname]);

  // Prevent background scrolling while mobile sidebar is open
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

  // Organization storage
  const getSavedOrganizationId = () => {
    return localStorage.getItem(STORAGE_KEY);
  };

  const saveOrganizationId = (id) => {
    if (id) {
      localStorage.setItem(STORAGE_KEY, String(id));
    }
  };

  // Fetch organizations
  const fetchOrganizations = useCallback(
    async (preferredId = null) => {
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
          savedId ||
          passedOrganizationId;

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
          localStorage.removeItem(STORAGE_KEY);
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
        setLoading(false);
      }
    },
    [passedOrganizationId]
  );

  // Initial organization fetch
  useEffect(() => {
    fetchOrganizations();
  }, [fetchOrganizations]);

  // Switch organization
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

  // Refresh organizations
  const handleOrganizationsRefresh = useCallback(
    async (preferredId = null) => {
      if (preferredId) {
        saveOrganizationId(preferredId);
      }

      return await fetchOrganizations(preferredId);
    },
    [fetchOrganizations]
  );

  // Owner information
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

  // Topbar props
  const topbarProps = {
    role: "owner",
    orgId: organization?._id,
    teamName: organization?.name,
    organizationName: organization?.name,
    organization,
    user: currentUser,
  };

  // Loading screen
  if (loading) {
    return (
      <div className="flex h-dvh w-full items-center justify-center bg-slate-950 px-4">
        <div className="text-center">
          <div className="mx-auto mb-3 h-9 w-9 animate-spin rounded-full border-4 border-purple-500 border-t-transparent" />

          <p className="text-sm text-slate-400">
            Loading organization...
          </p>
        </div>
      </div>
    );
  }

  // No organization screen
  if (!organization) {
    return (
      <div className="flex h-dvh w-full flex-col items-center justify-center bg-slate-950 px-4 py-6">
        <h2 className="text-xl font-semibold text-white">
          Organization not found
        </h2>

        <p className="mt-2 max-w-md text-center text-sm text-slate-400">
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

  return (
    <div className="relative flex h-dvh w-full min-w-0 overflow-hidden bg-slate-950">

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/65 backdrop-blur-[2px] lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        id="owner-mobile-sidebar"
        className={`
          fixed inset-y-0 left-0 z-50
          h-dvh w-[270px] min-w-[270px] max-w-[85vw]
          border-r border-slate-800
          transition-transform duration-300 ease-in-out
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
        />
      </aside>

      {/* Main Dashboard Area */}
      <div className="flex h-dvh min-h-0 min-w-0 flex-1 flex-col overflow-hidden">

        {/* Mobile Header */}
        <header className="flex h-16 w-full shrink-0 items-center justify-between gap-2 border-b border-slate-800 bg-slate-950 px-3 sm:px-5 lg:hidden">

          {/* Menu and Organization */}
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
              className="flex h-10 w-10 shrink-0 items-center justify-center text-white transition hover:bg-slate-800"
            >
              {isSidebarOpen ? (
                <X size={21} />
              ) : (
                <Menu size={22} />
              )}
            </button>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                TeamFlow
              </p>

              <p className="truncate text-xs text-slate-400">
                {organization.name}
              </p>
            </div>
          </div>

          {/* Notification and Profile */}
          <div className="flex shrink-0 items-center justify-end">
            <Topbar
              {...topbarProps}
              compact={true}
            />
          </div>
        </header>

        {/* Desktop Topbar */}
        <div className="hidden w-full shrink-0 lg:block">
          <Topbar {...topbarProps} />
        </div>

        {/* Scrollable Dashboard Content */}
        <main className="min-h-0 min-w-0 w-full flex-1 overflow-x-hidden overflow-y-auto overscroll-contain bg-slate-950 px-3 py-4 sm:px-5 sm:py-5 md:px-6 lg:px-8 lg:py-6">

          <Outlet
            context={{
              organization,
              organizationId: organization._id,
              organizations,
              refreshOrganizations: handleOrganizationsRefresh,
              switchOrganization: handleOrganizationChange,
            }}
          />

        </main>
      </div>
    </div>
  );
};

export default OwnerLayout;
