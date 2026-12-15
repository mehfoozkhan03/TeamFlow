
import { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";

import {
  Search,
  RefreshCw,
  Trash2,
  Users,
} from "lucide-react";

import PageHeader from "../Components/PageHeader";
import TableWrapper from "../Components/TableWrapper";
import StatusBadge from "../Components/StatusBadge";

import {
  getOwnerMembers,
  removeOwnerMember,
} from "../../../Services/OwnerServices";

export const Members = () => {
  const { organizationId } = useOutletContext();

  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  // ================= FETCH MEMBERS =================

  const fetchMembers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getOwnerMembers(organizationId);

      console.log("Members API Response:", response);

      // Backend returns { success, total, members }
      setMembers(
        Array.isArray(response?.members)
          ? response.members
          : []
      );
    } catch (error) {
      console.error("Members API Error:", error);

      setError(
        error.response?.data?.message ||
          "Unable to fetch organization members."
      );
    } finally {
      setLoading(false);
    }
  };

  // ================= INITIAL FETCH =================

  useEffect(() => {
    if (organizationId) {
      fetchMembers();
    }
  }, [organizationId]);

  // ================= SEARCH MEMBERS =================

  const filteredMembers = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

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

  // ================= FORMAT ROLE =================

  const formatRole = (role) => {
    if (!role) return "Member";

    return role.charAt(0).toUpperCase() + role.slice(1);
  };

  // ================= FORMAT STATUS =================

  const formatStatus = (status) => {
    if (!status) return "Unknown";

    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  // ================= REMOVE MEMBER =================

  const handleRemoveMember = async (member) => {
    if (member.role === "owner") {
      setError("The organization owner cannot be removed.");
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

      // Update UI after successful API response
      setMembers((prevMembers) =>
        prevMembers.filter(
          (item) => item._id !== member._id
        )
      );

      setSuccess(
        response?.message || "Member removed successfully."
      );
    } catch (error) {
      console.error("Remove Member Error:", error);

      setError(
        error.response?.data?.message ||
          "Unable to remove organization member."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // ================= UI =================

  return (
    <div className="space-y-5 px-3 py-4">
      <PageHeader
        title="Organization Members"
        description="Manage organization members and their roles."
      />

      {/* SUCCESS MESSAGE */}
      {success && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* ERROR MESSAGE */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* SEARCH AND REFRESH */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 sm:max-w-sm">
          <Search size={18} className="text-slate-400" />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search members..."
            className="w-full min-w-0 appearance-none border-0 !bg-transparent p-0 text-sm text-white shadow-none outline-none placeholder:text-slate-400 focus:!bg-transparent focus:ring-0"
          />
        </div>

        <button
          type="button"
          onClick={fetchMembers}
          disabled={loading || !!deletingId}
          className="rounded-lg border border-slate-200 p-3 hover:bg-slate-50 disabled:opacity-50"
          title="Refresh members"
        >
          <RefreshCw
            size={18}
            className={loading ? "animate-spin" : ""}
          />
        </button>
      </div>

      {/* MEMBER COUNT */}
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Users size={17} />

        <span>
          {loading ? "Loading..." : `${members.length} members`}
        </span>
      </div>

      {/* MEMBERS TABLE */}
      <TableWrapper
        headers={["Member", "Email", "Role", "Status", "Action"]}
      >
        {loading ? (
          <tr>
            <td colSpan={5} className="px-5 py-8 text-center">
              Loading members...
            </td>
          </tr>
        ) : filteredMembers.length === 0 ? (
          <tr>
            <td
              colSpan={5}
              className="px-5 py-8 text-center text-slate-500"
            >
              {search
                ? "No matching members found."
                : "No organization members found."}
            </td>
          </tr>
        ) : (
          filteredMembers.map((member) => (
            <tr key={member._id}>
              {/* MEMBER */}
              <td className="px-5 py-4 text-sm font-semibold text-slate-800">
                {member.user?.name || "Unknown User"}
              </td>

              {/* EMAIL */}
              <td className="px-5 py-4 text-sm text-slate-600">
                {member.user?.email || "No email"}
              </td>

              {/* ROLE */}
              <td className="px-5 py-4 text-sm text-slate-600">
                {formatRole(member.role)}
              </td>

              {/* STATUS */}
              <td className="px-5 py-4">
                <StatusBadge
                  status={formatStatus(member.status)}
                />
              </td>

              {/* ACTION */}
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
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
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
  );
};
