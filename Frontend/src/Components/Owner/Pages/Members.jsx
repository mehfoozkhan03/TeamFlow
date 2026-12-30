import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { useOutletContext } from "react-router-dom";

import {
  Search,
  RefreshCw,
  Trash2,
  Users,
} from "lucide-react";

import { useTheme } from "../../../Context/ThemeContext";

import PageHeader from "../Components/PageHeader";
import TableWrapper from "../Components/TableWrapper";
import StatusBadge from "../Components/StatusBadge";

import {
  getOwnerMembers,
  removeOwnerMember,
} from "../../../Services/OwnerServices";

const LOADING_DURATION = 1000;

const MembersTableSkeleton = ({ isDark }) => {
  const bar = isDark ? "bg-slate-600/75" : "bg-slate-200/90";

  return (
    <>
      {[0, 1, 2, 3, 4].map((row) => (
        <tr
          key={row}
          className={`border-t ${
            isDark ? "border-slate-700/70" : "border-slate-100"
          }`}
        >
          <td className="px-5 py-4">
            <div className={`h-4 w-36 animate-pulse rounded ${bar}`} />
          </td>
          <td className="px-5 py-4">
            <div className={`h-4 w-48 animate-pulse rounded ${bar}`} />
          </td>
          <td className="px-5 py-4">
            <div className={`h-4 w-20 animate-pulse rounded ${bar}`} />
          </td>
          <td className="px-5 py-4">
            <div className={`h-6 w-20 animate-pulse rounded-full ${bar}`} />
          </td>
          <td className="px-5 py-4">
            <div className={`h-8 w-24 animate-pulse rounded-lg ${bar}`} />
          </td>
        </tr>
      ))}
    </>
  );
};

export const Members = () => {
  const { organizationId } = useOutletContext() || {};
  const { theme } = useTheme();

  const isDark = theme === "dark";

  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [deletingId, setDeletingId] = useState(null);

  const loadingTimeoutRef = useRef(null);
  const requestIdRef = useRef(0);

  // Theme styles
  const pageStyle = isDark
    ? "bg-[#171923] text-slate-100"
    : "bg-[#f7f8fc] text-slate-900";

  const cardStyle = isDark
    ? "border-slate-700 bg-[#202433]"
    : "border-slate-200 bg-white";

  const headingStyle = isDark
    ? "text-slate-100"
    : "text-slate-800";

  const descriptionStyle = isDark
    ? "text-slate-400"
    : "text-slate-500";

  const inputStyle = isDark
    ? "text-slate-100 placeholder:text-slate-500"
    : "text-slate-800 placeholder:text-slate-400";

  const mutedStyle = isDark
    ? "text-slate-400"
    : "text-slate-500";

  const skeletonBar = isDark ? "bg-slate-600/80" : "bg-slate-200/90";

  useEffect(() => {
    return () => {
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
    };
  }, []);

  // Fetch Members
  const fetchMembers = useCallback(
    async ({ isRefresh = false } = {}) => {
      const currentRequestId = ++requestIdRef.current;

      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
        loadingTimeoutRef.current = null;
      }

      if (!organizationId) {
        setMembers([]);
        setError("Organization ID is missing.");
        setLoading(false);
        setRefreshing(false);
        return;
      }

      const startTime = Date.now();

      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }
        setError("");

        const response = await getOwnerMembers(organizationId);

        if (currentRequestId !== requestIdRef.current) return;

        const memberList = Array.isArray(response?.members)
          ? response.members
          : Array.isArray(response?.data?.members)
            ? response.data.members
            : [];

        setMembers(memberList);
      } catch (err) {
        if (currentRequestId !== requestIdRef.current) return;

        console.error("Members API Error:", err);

        setError(
          err?.response?.data?.message ||
            err?.response?.data?.msg ||
            err?.message ||
            "Unable to fetch organization members."
        );

        setMembers([]);
      } finally {
        if (currentRequestId !== requestIdRef.current) return;

        setRefreshing(false);

        if (!isRefresh) {
          const elapsedTime = Date.now() - startTime;
          const remainingTime = Math.max(0, LOADING_DURATION - elapsedTime);

          loadingTimeoutRef.current = setTimeout(() => {
            setLoading(false);
            loadingTimeoutRef.current = null;
          }, remainingTime);
        } else {
          setLoading(false);
        }
      }
    },
    [organizationId]
  );

  // Initial Fetch
  useEffect(() => {
    fetchMembers({ isRefresh: false });
  }, [fetchMembers]);

  // Search Members
  const filteredMembers = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

    if (!searchValue) return members;

    return members.filter((member) => {
      const user = member.user || {};

      return (
        user.name?.toLowerCase().includes(searchValue) ||
        user.email?.toLowerCase().includes(searchValue) ||
        member.role?.toLowerCase().includes(searchValue) ||
        member.status?.toLowerCase().includes(searchValue)
      );
    });
  }, [members, search]);

  // Format Role
  const formatRole = (role) => {
    if (!role) return "Member";

    return role.charAt(0).toUpperCase() + role.slice(1);
  };

  // Format Status
  const formatStatus = (status) => {
    if (!status) return "Unknown";

    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  // Remove Member
  const handleRemoveMember = async (member) => {
    if (member.role === "owner") {
      setError("The organization owner cannot be removed.");
      setSuccess("");
      return;
    }

    const memberName = member.user?.name || "this member";

    const confirmed = window.confirm(
      `Are you sure you want to remove ${memberName} from this organization?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(member._id);
      setError("");
      setSuccess("");

      const response = await removeOwnerMember(
        organizationId,
        member._id
      );

      setMembers((prevMembers) =>
        prevMembers.filter((item) => item._id !== member._id)
      );

      setSuccess(
        response?.message || "Member removed successfully."
      );
    } catch (err) {
      console.error("Remove Member Error:", err);

      setError(
        err?.response?.data?.message ||
          err?.response?.data?.msg ||
          err?.message ||
          "Unable to remove organization member."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div
      className={`min-h-screen space-y-5 px-4 py-4 transition-colors duration-300 ${pageStyle}`}
    >
      {/* Page Header */}
      <PageHeader
        title="Organization Members"
        description="Manage organization members and their roles."
        loading={loading}
        isDark={isDark}
      />

      {/* Success Message */}
      {success && (
        <div
          className={`rounded-xl border p-3 text-sm ${
            isDark
              ? "border-green-900/60 bg-green-950/40 text-green-300"
              : "border-green-200 bg-green-50 text-green-700"
          }`}
        >
          {success}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border p-3 text-sm ${
            isDark
              ? "border-red-900/60 bg-red-950/40 text-red-300"
              : "border-red-200 bg-red-50 text-red-600"
          }`}
        >
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            className="font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Search and Refresh */}
      <div className="flex items-center justify-between gap-3">
        {loading ? (
          <>
            <div
              aria-busy="true"
              aria-label="Loading member search"
              className={`flex h-12 w-full items-center gap-3 rounded-xl border px-4 sm:max-w-sm ${cardStyle}`}
            >
              <div
                className={`h-4 w-4 shrink-0 animate-pulse rounded ${skeletonBar}`}
              />
              <div
                className={`h-4 w-36 animate-pulse rounded ${skeletonBar}`}
              />
            </div>

            <div
              className={`h-11 w-11 shrink-0 animate-pulse rounded-xl border ${cardStyle}`}
            />
          </>
        ) : (
          <>
            {/* Search */}
            <div
              className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 sm:max-w-sm ${cardStyle}`}
            >
              <Search size={18} className={mutedStyle} />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search members..."
                className={`w-full min-w-0 appearance-none border-0 !bg-transparent p-0 text-sm shadow-none outline-none focus:!bg-transparent focus:ring-0 ${inputStyle}`}
              />
            </div>

            {/* Refresh */}
            <button
              type="button"
              onClick={() => fetchMembers({ isRefresh: true })}
              disabled={refreshing || !!deletingId}
              className={`rounded-lg border p-3 transition disabled:cursor-not-allowed disabled:opacity-50 ${
                isDark
                  ? "border-slate-700 bg-[#202433] text-slate-300 hover:bg-slate-700"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
              }`}
              title="Refresh members"
            >
              <RefreshCw
                size={18}
                className={refreshing ? "animate-spin" : ""}
              />
            </button>
          </>
        )}
      </div>

      {/* Member Count */}
      <div className={`flex items-center gap-2 text-sm ${mutedStyle}`}>
        <Users size={17} />

        {loading ? (
          <div
            aria-busy="true"
            aria-label="Loading member count"
            className={`h-4 w-28 animate-pulse rounded ${skeletonBar}`}
          />
        ) : (
          <span>{members.length} members</span>
        )}
      </div>

      {/* Members Table */}
      <div className={`overflow-hidden rounded-xl border ${cardStyle}`}>
        <TableWrapper
          headers={[
            "Member",
            "Email",
            "Role",
            "Status",
            "Action",
          ]}
        >
          {loading ? (
            <MembersTableSkeleton isDark={isDark} />
          ) : filteredMembers.length === 0 ? (
            <tr>
              <td
                colSpan={5}
                className={`px-5 py-8 text-center text-sm ${mutedStyle}`}
              >
                {search
                  ? "No matching members found."
                  : "No organization members found."}
              </td>
            </tr>
          ) : (
            filteredMembers.map((member) => (
              <tr
                key={member._id}
                className={`border-t transition-colors ${
                  isDark
                    ? "border-slate-700 hover:bg-slate-800/60"
                    : "border-slate-100 hover:bg-slate-50"
                }`}
              >
                {/* Member */}
                <td
                  className={`px-5 py-4 text-sm font-semibold ${headingStyle}`}
                >
                  {member.user?.name || "Unknown User"}
                </td>

                {/* Email */}
                <td
                  className={`px-5 py-4 text-sm ${descriptionStyle}`}
                >
                  {member.user?.email || "No email"}
                </td>

                {/* Role */}
                <td
                  className={`px-5 py-4 text-sm ${descriptionStyle}`}
                >
                  {formatRole(member.role)}
                </td>

                {/* Status */}
                <td className="px-5 py-4">
                  <StatusBadge
                    status={formatStatus(member.status)}
                  />
                </td>

                {/* Action */}
                <td className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() => handleRemoveMember(member)}
                    disabled={
                      deletingId === member._id ||
                      member.role === "owner" ||
                      !!deletingId
                    }
                    title={
                      member.role === "owner"
                        ? "Owner cannot be removed"
                        : "Remove member"
                    }
                    className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
                      isDark
                        ? "text-red-400 hover:bg-red-500/10"
                        : "text-red-600 hover:bg-red-50"
                    }`}
                  >
                    {deletingId === member._id ? (
                      <RefreshCw
                        size={17}
                        className="animate-spin"
                      />
                    ) : (
                      <Trash2 size={17} />
                    )}

                    <span>
                      {deletingId === member._id
                        ? "Removing..."
                        : "Remove"}
                    </span>
                  </button>
                </td>
              </tr>
            ))
          )}
        </TableWrapper>
      </div>
    </div>
  );
};