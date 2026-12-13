
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

import {
  Users,
  ChevronDown,
  MoreHorizontal,
  Check,
  Building2,
  Plus,
} from "lucide-react";

import { dashboardConfig } from "../Data/dashboardConfig";
import CreateOrganization from "../Components/Modals/CreateOrganization";

export const Sidebar = ({
  role = "member",
  teamName = "Nova Studio",
  organizationName = "My Organization",
  organizationId,
  organizations = [],
  user = {},
  onOrganizationsRefresh,
  onOrganizationChange,
}) => {
  const navigate = useNavigate();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [createOrgOpen, setCreateOrgOpen] = useState(false);

  const config =
    dashboardConfig[role] || dashboardConfig.member;

  const isOwner = role === "owner";

  // User details
  const fullName =
    user?.name ||
    user?.fullName ||
    user?.username ||
    user?.email ||
    "Team Member";

  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  // Organization helpers
  const getOrganization = (item) =>
    item?.organization || item?.org || item;

  const getOrganizationId = (item) => {
    const org = getOrganization(item);

    return String(
      org?._id ||
        item?.organizationId?._id ||
        item?.organizationId ||
        item?.orgId ||
        ""
    );
  };

  const getOrganizationName = (item) => {
    const org = getOrganization(item);
    return org?.name || "Unnamed Organization";
  };

  // Current organization
  const activeOrgId = String(organizationId || "");

  const currentOrganization = organizations.find(
    (item) => getOrganizationId(item) === activeOrgId
  );

  const currentOrganizationName = currentOrganization
    ? getOrganizationName(currentOrganization)
    : organizationName;

  const workspaceName = isOwner
    ? currentOrganizationName
    : teamName;

  // Switch organization
  const handleOrganizationSwitch = (item) => {
    const selectedOrgId = getOrganizationId(item);

    if (!selectedOrgId) return;

    setDropdownOpen(false);

    if (selectedOrgId === activeOrgId) return;

    if (isOwner) {
      onOrganizationChange?.(selectedOrgId);
      return;
    }

    navigate(`/org/${selectedOrgId}`);
  };

  // Navigation paths
  const getNavPath = (item) => {
    if (isOwner) {
      return `/owner/${item.path}`;
    }

    return `${config.basePath}/${item.path}`;
  };

  // Open create organization modal
  const handleOpenCreateOrganization = () => {
    setDropdownOpen(false);
    setCreateOrgOpen(true);
  };

  // Handle successful organization creation
  const handleOrganizationCreated = async (createdOrg) => {
    console.log("New organization:", createdOrg);

    const newOrgId =
      createdOrg?._id ||
      createdOrg?.organization?._id ||
      createdOrg?.data?.organization?._id ||
      createdOrg?.data?._id;

    setCreateOrgOpen(false);
    setDropdownOpen(false);

    if (!onOrganizationsRefresh) {
      console.error("Organization refresh function is missing");
      return;
    }

    await onOrganizationsRefresh(newOrgId);
  };

  return (
    <>
      {/* Sidebar */}
      <aside className="sticky top-0 flex h-dvh w-[270px] min-w-[270px] shrink-0 flex-col overflow-hidden border-r border-slate-800 bg-slate-900 text-white">

        {/* Logo */}
        <div className="flex h-[77px] shrink-0 items-center gap-3 border-b border-slate-800 px-6">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-600 text-white">
            <Users size={26} strokeWidth={2.5} />
          </div>

          <div className="min-w-0">
            <h1 className="text-[22px] font-extrabold text-white">
              TeamFlow
            </h1>

            <p className="text-xs text-slate-400">
              Work smarter together
            </p>
          </div>
        </div>

        {/* Organization / Team Selector */}
        <div className="relative z-30 shrink-0 px-4 py-5">
          <button
            type="button"
            onClick={() => {
              if (isOwner) {
                setDropdownOpen((prev) => !prev);
              }
            }}
            className="flex w-full items-center justify-between rounded-2xl border border-slate-700 p-3 transition hover:bg-slate-800"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-500/15 font-bold text-purple-400">
                {workspaceName.charAt(0).toUpperCase()}
              </div>

              <div className="min-w-0 text-left">
                <p className="text-[11px] text-slate-400">
                  {isOwner ? "Current organization" : "Current team"}
                </p>

                <p className="truncate text-sm font-bold text-white">
                  {workspaceName}
                </p>
              </div>
            </div>

            {isOwner && (
              <ChevronDown
                size={17}
                className={`shrink-0 text-slate-400 transition-transform ${
                  dropdownOpen ? "rotate-180" : ""
                }`}
              />
            )}
          </button>

          {/* Organization Dropdown */}
          {isOwner && dropdownOpen && (
            <div className="absolute left-4 right-4 top-full z-50 mt-2 max-h-80 overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-2 shadow-xl">
              <div className="px-3 py-2">
                <p className="text-[10px] font-bold tracking-wider text-slate-400">
                  YOUR ORGANIZATIONS
                </p>
              </div>

              {organizations.length > 0 ? (
                organizations.map((item) => {
                  const id = getOrganizationId(item);
                  const name = getOrganizationName(item);

                  if (!id) return null;

                  const isSelected = id === activeOrgId;

                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() =>
                        handleOrganizationSwitch(item)
                      }
                      className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-3 text-left transition ${
                        isSelected
                          ? "bg-purple-500/15 text-purple-300"
                          : "text-slate-300 hover:bg-slate-800"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-purple-500/15 text-purple-400">
                          <Building2 size={17} />
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">
                            {name}
                          </p>

                          <p className="text-[10px] text-slate-400">
                            Organization workspace
                          </p>
                        </div>
                      </div>

                      {isSelected && (
                        <Check
                          size={17}
                          className="shrink-0 text-purple-400"
                        />
                      )}
                    </button>
                  );
                })
              ) : (
                <p className="p-4 text-center text-xs text-slate-400">
                  No organizations found.
                </p>
              )}

              <div className="my-2 border-t border-slate-700" />

              {/* Create Organization */}
              <button
                type="button"
                onClick={handleOpenCreateOrganization}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-purple-400 transition hover:bg-slate-800"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-500/15">
                  <Plus size={19} />
                </div>

                <div>
                  <p>Create Organization</p>
                  <p className="text-[10px] font-normal text-slate-400">
                    Add another workspace
                  </p>
                </div>
              </button>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="sidebar-scrollbar min-h-0 flex-1 space-y-7 overflow-y-auto overscroll-contain px-4 pb-5">
          {config.sections.map((section) => (
            <div key={section.title}>
              <h3 className="mb-3 px-3 text-[10px] font-bold tracking-[1.5px] text-slate-400">
                {section.title}
              </h3>

              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const path = getNavPath(item);

                  return (
                    <NavLink
                      key={item.name}
                      to={path}
                      end={item.path === "overview"}
                      className={({ isActive }) =>
                        `group flex items-center justify-between rounded-xl px-3 py-3 text-sm transition-all ${
                          isActive
                            ? "bg-purple-500/15 font-semibold text-purple-400"
                            : "text-slate-300 hover:bg-slate-800 hover:text-purple-400"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <div className="flex items-center gap-3">
                            <Icon size={19} strokeWidth={1.8} />
                            {item.name}
                          </div>

                          {item.hasNotification ? (
                            <span className="relative flex h-2.5 w-2.5">
                              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
                            </span>
                          ) : (
                            isActive && (
                              <span className="h-1.5 w-1.5 rounded-full bg-purple-500" />
                            )
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* User Profile */}
        <div className="shrink-0 border-t border-slate-800 bg-slate-900 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-800 text-xs font-bold text-white">
              {initials}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-white">
                {fullName}
              </p>

              <p className="text-[10px] font-medium text-purple-400">
                {config.label}
              </p>
            </div>

            <button
              type="button"
              aria-label="More profile options"
              className="text-slate-400 transition hover:text-white"
            >
              <MoreHorizontal size={20} />
            </button>
          </div>
        </div>
      </aside>

      {/* Modal outside sidebar */}
      <CreateOrganization
        isOpen={createOrgOpen}
        onClose={() => setCreateOrgOpen(false)}
        onSuccess={handleOrganizationCreated}
      />
    </>
  );
};

export default Sidebar;
