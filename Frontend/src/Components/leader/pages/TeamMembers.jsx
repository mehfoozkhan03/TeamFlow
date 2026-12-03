
import React, { useState } from "react";

// Reusable Components
import { Sidebar } from "../../../ResuableComponents/Sidebar";
import { Topbar } from "../../../ResuableComponents/Topbar";

// Team Members Data
const initialMembers = [
  {
    id: 1,
    initials: "MS",
    name: "Maya Singh",
    role: "Product Designer",
    assigned: 12,
    completed: 8,
    workload: 78,
    status: "Active",
    color: "bg-purple-100 text-purple-700",
  },
  {
    id: 2,
    initials: "NW",
    name: "Noah Williams",
    role: "Marketing Lead",
    assigned: 8,
    completed: 5,
    workload: 38,
    status: "Active",
    color: "bg-orange-100 text-orange-700",
  },
  {
    id: 3,
    initials: "LP",
    name: "Lena Park",
    role: "Frontend Developer",
    assigned: 10,
    completed: 7,
    workload: 64,
    status: "Active",
    color: "bg-green-100 text-green-700",
  },
  {
    id: 4,
    initials: "EC",
    name: "Ethan Chen",
    role: "Product Manager",
    assigned: 9,
    completed: 6,
    workload: 52,
    status: "Active",
    color: "bg-blue-100 text-blue-700",
  },
];

const TeamMembers = () => {
  const [members, setMembers] = useState(initialMembers);
  const [search, setSearch] = useState("");
  const [showInvite, setShowInvite] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null);

  const [inviteData, setInviteData] = useState({
    name: "",
    email: "",
    role: "Team Member",
  });

  // Search Members
  const filteredMembers = members.filter((member) =>
    `${member.name} ${member.role}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Invite Member
  const handleInvite = (e) => {
    e.preventDefault();

    const name = inviteData.name.trim();
    const email = inviteData.email.trim();

    if (!name || !email) return;

    const initials = name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    setMembers((prev) => [
      ...prev,
      {
        id: Date.now(),
        initials,
        name,
        role: inviteData.role,
        assigned: 0,
        completed: 0,
        workload: 0,
        status: "Invited",
        color: "bg-indigo-100 text-indigo-700",
      },
    ]);

    setInviteData({
      name: "",
      email: "",
      role: "Team Member",
    });

    setShowInvite(false);
  };

  // Remove Member
  const removeMember = (id) => {
    if (window.confirm("Are you sure you want to remove this member?")) {
      setMembers((prev) => prev.filter((member) => member.id !== id));
    }

    setActiveMenu(null);
  };

  return (
    <div className="flex min-h-screen bg-[#f8f9fc]">

      {/* Reusable Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">

        {/* Reusable Topbar */}
        <Topbar />

        <main className="flex-1 p-5 md:p-7">

          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">

            <div>
              <h1 className="text-2xl font-semibold text-gray-900">
                Team Members
              </h1>

              <p className="text-xs text-gray-500 mt-2">
                Manage roles, assignments and workload across Nova Studio.
              </p>
            </div>

            <button
              onClick={() => setShowInvite(true)}
              className="flex items-center justify-center gap-2 px-5 py-3 bg-violet-600 text-white rounded-lg text-xs font-semibold hover:bg-violet-700 shadow-sm"
            >
              <span className="text-lg">+</span>
              Invite Members
            </button>

          </div>

          {/* Workspace Owner Card */}
          <div className="bg-gradient-to-r from-purple-50 to-white border border-purple-200 rounded-xl p-5 mb-5">

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

              <div className="flex items-center gap-4">

                <div className="relative">
                  <div className="w-11 h-11 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-xs">
                    AK
                  </div>

                  <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-purple-600 text-white text-[10px] flex items-center justify-center">
                    ★
                  </span>
                </div>

                <div>
                  <p className="text-[10px] text-violet-600 font-semibold mb-1">
                    Workspace owner
                  </p>

                  <h2 className="text-sm font-semibold text-gray-900">
                    Arnav Kharade
                  </h2>

                  <p className="text-[10px] text-gray-400 mt-1">
                    Team Leader · Full administrative access
                  </p>
                </div>

              </div>

              <div className="flex items-center gap-3 border border-gray-200 bg-white rounded-lg p-3">

                <span className="text-xl text-violet-600">
                  ♙
                </span>

                <div>
                  <p className="text-xs font-semibold text-gray-700">
                    Leader permissions
                  </p>

                  <p className="text-[10px] text-gray-400 mt-1">
                    Can manage team, projects, tasks and settings.
                  </p>
                </div>

              </div>

            </div>
          </div>

          {/* Member Directory */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">

            {/* Directory Header */}
            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">

              <div>
                <h2 className="text-sm font-semibold text-gray-800">
                  Member directory
                </h2>

                <p className="text-[10px] text-gray-400 mt-1">
                  {members.filter((m) => m.status === "Active").length} active members
                </p>
              </div>

              {/* Search */}
              <div className="relative w-full sm:w-64">

                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  ⌕
                </span>

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search members..."
                  className="w-full border border-gray-200 rounded-lg py-2.5 pl-9 pr-3 text-xs outline-none focus:border-violet-500"
                />

              </div>
            </div>

            {/* Member Table */}
            <div className="overflow-x-auto">

              <table className="w-full min-w-[850px]">

                <thead className="bg-gray-50 border-y border-gray-100">

                  <tr className="text-left text-[10px] text-gray-400">

                    <th className="px-5 py-4 font-medium">
                      Member
                    </th>

                    <th className="px-5 py-4 font-medium">
                      Assigned
                    </th>

                    <th className="px-5 py-4 font-medium">
                      Completed
                    </th>

                    <th className="px-5 py-4 font-medium">
                      Workload
                    </th>

                    <th className="px-5 py-4 font-medium">
                      Status
                    </th>

                    <th className="px-5 py-4 font-medium">
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {filteredMembers.map((member) => (

                    <tr
                      key={member.id}
                      className="border-b border-gray-100 hover:bg-gray-50 transition"
                    >

                      {/* Member Details */}
                      <td className="px-5 py-4">

                        <div className="flex items-center gap-3">

                          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold ${member.color}`}>
                            {member.initials}
                          </div>

                          <div>
                            <p className="text-xs font-semibold text-gray-800">
                              {member.name}
                            </p>

                            <p className="text-[10px] text-gray-400 mt-1">
                              {member.role}
                            </p>
                          </div>

                        </div>

                      </td>

                      {/* Assigned Tasks */}
                      <td className="px-5 py-4">
                        <span className="text-xs font-semibold text-gray-700">
                          {member.assigned} tasks
                        </span>
                      </td>

                      {/* Completed Tasks */}
                      <td className="px-5 py-4">
                        <span className="text-xs text-gray-500">
                          {member.completed} tasks
                        </span>
                      </td>

                      {/* Workload */}
                      <td className="px-5 py-4">

                        <div className="flex items-center gap-2">

                          <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-violet-600 rounded-full"
                              style={{
                                width: `${member.workload}%`,
                              }}
                            />
                          </div>

                          <span className="text-[10px] text-gray-400">
                            {member.workload}%
                          </span>

                        </div>

                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">

                        <div className="flex items-center gap-2">

                          <span className={`w-1.5 h-1.5 rounded-full ${
                            member.status === "Active"
                              ? "bg-green-500"
                              : "bg-amber-500"
                          }`} />

                          <span className={`text-[10px] ${
                            member.status === "Active"
                              ? "text-green-600"
                              : "text-amber-600"
                          }`}>
                            {member.status}
                          </span>

                        </div>

                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 relative">

                        <button
                          onClick={() =>
                            setActiveMenu(
                              activeMenu === member.id
                                ? null
                                : member.id
                            )
                          }
                          className="text-gray-400 hover:text-violet-600 text-lg"
                        >
                          ⋯
                        </button>

                        {activeMenu === member.id && (
                          <div className="absolute right-8 top-12 z-20 bg-white border border-gray-200 shadow-lg rounded-lg w-36 py-2">

                            <button
                              onClick={() => {
                                window.alert(
                                  `Member: ${member.name}\nRole: ${member.role}`
                                );
                                setActiveMenu(null);
                              }}
                              className="w-full text-left px-3 py-2 text-xs hover:bg-gray-50"
                            >
                              View details
                            </button>

                            <button
                              onClick={() => removeMember(member.id)}
                              className="w-full text-left px-3 py-2 text-xs text-red-500 hover:bg-red-50"
                            >
                              Remove member
                            </button>

                          </div>
                        )}

                      </td>

                    </tr>

                  ))}

                  {filteredMembers.length === 0 && (
                    <tr>
                      <td
                        colSpan="6"
                        className="text-center py-12 text-xs text-gray-400"
                      >
                        No team members found.
                      </td>
                    </tr>
                  )}

                </tbody>

              </table>
            </div>

          </div>

        </main>
      </div>

      {/* Invite Members Modal */}
      {showInvite && (

        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">

          <div className="bg-white w-full max-w-md rounded-xl p-6 shadow-xl">

            <div className="flex items-center justify-between mb-5">

              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Invite Team Member
                </h2>

                <p className="text-xs text-gray-400 mt-1">
                  Add a new member to Nova Studio.
                </p>
              </div>

              <button
                onClick={() => setShowInvite(false)}
                className="text-gray-400 text-2xl hover:text-gray-700"
              >
                ×
              </button>

            </div>

            <form onSubmit={handleInvite} className="space-y-4">

              {/* Name */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-2">
                  Full Name
                </label>

                <input
                  required
                  type="text"
                  value={inviteData.name}
                  onChange={(e) =>
                    setInviteData({
                      ...inviteData,
                      name: e.target.value,
                    })
                  }
                  placeholder="Enter full name"
                  className="w-full border border-gray-200 rounded-lg p-3 text-xs outline-none focus:border-violet-500"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-2">
                  Email Address
                </label>

                <input
                  required
                  type="email"
                  value={inviteData.email}
                  onChange={(e) =>
                    setInviteData({
                      ...inviteData,
                      email: e.target.value,
                    })
                  }
                  placeholder="Enter email address"
                  className="w-full border border-gray-200 rounded-lg p-3 text-xs outline-none focus:border-violet-500"
                />
              </div>

              {/* Role */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-2">
                  Member Role
                </label>

                <select
                  value={inviteData.role}
                  onChange={(e) =>
                    setInviteData({
                      ...inviteData,
                      role: e.target.value,
                    })
                  }
                  className="w-full border border-gray-200 rounded-lg p-3 text-xs outline-none focus:border-violet-500"
                >
                  <option>Team Member</option>
                  <option>Designer</option>
                  <option>Developer</option>
                  <option>Project Manager</option>
                </select>
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-3 pt-3">

                <button
                  type="button"
                  onClick={() => setShowInvite(false)}
                  className="px-4 py-2.5 border border-gray-200 rounded-lg text-xs hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-5 py-2.5 bg-violet-600 text-white rounded-lg text-xs font-semibold hover:bg-violet-700"
                >
                  Send Invitation
                </button>

              </div>

            </form>
          </div>

        </div>

      )}

    </div>
  );
};

export default TeamMembers;
