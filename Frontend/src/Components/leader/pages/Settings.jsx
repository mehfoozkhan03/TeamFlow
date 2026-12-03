
import React, { useState } from "react";
import { Sidebar } from "../../../ResuableComponents/Sidebar";
import { Topbar } from "../../../ResuableComponents/Topbar";
// Settings Tabs
const tabs = [
  "General",
  "Members & permissions",
  "Invitation code",
  "Notifications",
  "Danger zone",
];

const Settings = () => {
  const [activeTab, setActiveTab] = useState("General");
  const [teamName, setTeamName] = useState("Nova Studio");
  const [description, setDescription] = useState(
    "A cross-functional team building thoughtful digital products."
  );
  const [visibility, setVisibility] = useState("private");
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="min-h-screen bg-[#f8f9fc] p-5 md:p-7">

      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">
          Team Settings
        </h1>
        <p className="text-xs text-gray-500 mt-2">
          Manage your team details, permissions and workspace preferences.
        </p>
      </div>

      {/* Settings Layout */}
      <div className="grid grid-cols-1 md:grid-cols-[180px_minmax(0,580px)] gap-5 max-w-5xl">

        {/* Settings Navigation */}
        <aside className="flex md:flex-col gap-2 overflow-x-auto md:overflow-visible pb-2 md:pb-0 h-fit">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`text-left text-xs px-3 py-3 rounded-lg whitespace-nowrap transition ${
                activeTab === tab
                  ? tab === "Danger zone"
                    ? "bg-red-50 text-red-600 font-semibold"
                    : "bg-purple-100 text-purple-700 font-semibold"
                  : tab === "Danger zone"
                    ? "text-red-500 hover:bg-red-50"
                    : "text-gray-500 hover:bg-gray-100"
              }`}
            >
              {tab}
            </button>
          ))}
        </aside>

        {/* Settings Content */}
        <div className="min-w-0">

          {/* GENERAL SETTINGS */}
          {activeTab === "General" && (
            <div className="space-y-4">

              {/* Team Information */}
              <div className="bg-white border border-gray-200 rounded-xl p-5">

                <h2 className="text-sm font-semibold text-gray-800">
                  Team information
                </h2>

                <p className="text-[10px] text-gray-400 mt-1 mb-5">
                  Update your team's basic information and details.
                </p>

                {/* Team Icon */}
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-12 h-12 rounded-xl bg-violet-600 text-white flex items-center justify-center text-lg font-bold">
                    N
                  </div>

                  <div>
                    <button className="px-4 py-2 border border-gray-200 rounded-lg text-xs font-medium hover:bg-gray-50">
                      Change icon
                    </button>
                    <p className="text-[9px] text-gray-400 mt-1">
                      PNG, JPG or SVG. Max 2MB.
                    </p>
                  </div>
                </div>

                {/* Team Name */}
                <div className="mb-4">
                  <label className="block text-xs font-semibold text-gray-700 mb-2">
                    Team name
                  </label>

                  <input
                    type="text"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-xs outline-none focus:border-violet-500"
                    placeholder="Enter team name"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-2">
                    Team description
                  </label>

                  <textarea
                    rows="3"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-3 text-xs outline-none resize-y focus:border-violet-500"
                    placeholder="Enter team description"
                  />
                </div>

                <div className="flex justify-end border-t border-gray-100 mt-5 pt-4">
                  <button
                    onClick={handleSave}
                    className="px-5 py-2.5 bg-violet-600 text-white rounded-lg text-xs font-semibold hover:bg-violet-700"
                  >
                    {saved ? "Saved!" : "Save changes"}
                  </button>
                </div>
              </div>

              {/* Team Visibility */}
              <div className="bg-white border border-gray-200 rounded-xl p-5">

                <h2 className="text-sm font-semibold text-gray-800">
                  Team visibility
                </h2>

                <p className="text-[10px] text-gray-400 mt-1 mb-5">
                  Choose who can find and join this workspace.
                </p>

                <label className="flex items-start gap-3 py-3 border-t border-gray-100 cursor-pointer">
                  <input
                    type="radio"
                    name="visibility"
                    value="private"
                    checked={visibility === "private"}
                    onChange={(e) => setVisibility(e.target.value)}
                    className="mt-1 accent-violet-600"
                  />

                  <div>
                    <p className="text-xs font-semibold text-gray-700">
                      Private team
                    </p>
                    <p className="text-[10px] text-gray-400 mt-1">
                      Only invited members can access this team.
                    </p>
                  </div>
                </label>

                <label className="flex items-start gap-3 py-3 border-t border-gray-100 cursor-pointer">
                  <input
                    type="radio"
                    name="visibility"
                    value="organization"
                    checked={visibility === "organization"}
                    onChange={(e) => setVisibility(e.target.value)}
                    className="mt-1 accent-violet-600"
                  />

                  <div>
                    <p className="text-xs font-semibold text-gray-700">
                      Organization visible
                    </p>
                    <p className="text-[10px] text-gray-400 mt-1">
                      Anyone in your organization can request access.
                    </p>
                  </div>
                </label>

                <div className="flex justify-end border-t border-gray-100 mt-2 pt-4">
                  <button
                    onClick={handleSave}
                    className="px-5 py-2.5 bg-violet-600 text-white rounded-lg text-xs font-semibold hover:bg-violet-700"
                  >
                    Save changes
                  </button>
                </div>
              </div>

              {/* Danger Zone */}
              <div className="bg-white border border-red-200 rounded-xl p-5">

                <h2 className="text-sm font-semibold text-red-500">
                  Danger zone
                </h2>

                {/* Delete Team */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-red-100 mt-4 pt-4">
                  <div>
                    <h3 className="text-xs font-semibold text-gray-800">
                      Delete this team
                    </h3>
                    <p className="text-[10px] text-gray-400 mt-1">
                      Permanently delete Nova Studio and all of its data. This cannot be undone.
                    </p>
                  </div>

                  <button
                    onClick={() => window.alert("Connect delete team API here.")}
                    className="px-4 py-2 border border-red-200 text-red-500 rounded-lg text-xs font-medium hover:bg-red-50 whitespace-nowrap"
                  >
                    Delete team
                  </button>
                </div>

                {/* Leave Team */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-red-100 mt-4 pt-4">
                  <div>
                    <h3 className="text-xs font-semibold text-gray-800">
                      Leave team
                    </h3>
                    <p className="text-[10px] text-gray-400 mt-1">
                      Leave this team and stop receiving updates.
                    </p>
                  </div>

                  <button
                    onClick={() => window.alert("Connect leave team API here.")}
                    className="px-4 py-2 border border-gray-200 text-gray-700 rounded-lg text-xs font-medium hover:bg-gray-50 whitespace-nowrap"
                  >
                    Transfer ownership
                  </button>
                </div>

              </div>
            </div>
          )}

          {/* MEMBERS & PERMISSIONS */}
          {activeTab === "Members & permissions" && (
            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <h2 className="text-sm font-semibold">Members & permissions</h2>
              <p className="text-xs text-gray-400 mt-2">
                Manage team member access and permissions.
              </p>

              <div className="mt-5 space-y-3">
                {["Team Leader", "Team Members", "Project Access"].map((role) => (
                  <div key={role} className="flex justify-between items-center border-t border-gray-100 pt-4">
                    <span className="text-xs font-medium text-gray-700">{role}</span>
                    <span className="text-xs text-violet-600">Manage</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* INVITATION CODE */}
          {activeTab === "Invitation code" && (
            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <h2 className="text-sm font-semibold">Invitation code</h2>
              <p className="text-xs text-gray-400 mt-2">
                Share an invitation code with people you want to add to your team.
              </p>

              <div className="mt-5">
                <label className="text-xs font-medium text-gray-700">
                  Team invitation code
                </label>

                <div className="flex gap-2 mt-2">
                  <input
                    readOnly
                    value="NOVA-TEAM-2026"
                    className="flex-1 min-w-0 border border-gray-200 rounded-lg px-3 py-2.5 text-xs bg-gray-50"
                  />
                  <button
                    onClick={() => navigator.clipboard.writeText("NOVA-TEAM-2026")}
                    className="px-4 py-2 bg-violet-600 text-white rounded-lg text-xs"
                  >
                    Copy
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* NOTIFICATIONS */}
          {activeTab === "Notifications" && (
            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <h2 className="text-sm font-semibold">Notifications</h2>
              <p className="text-xs text-gray-400 mt-2 mb-5">
                Manage your team notification preferences.
              </p>

              {["Task updates", "Project updates", "Member activities", "Team announcements"].map((item) => (
                <label key={item} className="flex justify-between items-center border-t border-gray-100 py-4">
                  <span className="text-xs font-medium text-gray-700">{item}</span>
                  <input type="checkbox" defaultChecked className="accent-violet-600 w-4 h-4" />
                </label>
              ))}

              <div className="flex justify-end border-t border-gray-100 pt-4">
                <button onClick={handleSave} className="px-5 py-2.5 bg-violet-600 text-white rounded-lg text-xs">
                  {saved ? "Saved!" : "Save changes"}
                </button>
              </div>
            </div>
          )}

          {/* DANGER ZONE TAB */}
          {activeTab === "Danger zone" && (
            <div className="bg-white border border-red-200 rounded-xl p-5">
              <h2 className="text-sm font-semibold text-red-500">Danger zone</h2>
              <p className="text-xs text-gray-400 mt-2">
                Actions in this section may permanently affect your team.
              </p>

              <div className="border-t border-red-100 mt-5 pt-5">
                <h3 className="text-xs font-semibold">Delete this team</h3>
                <p className="text-xs text-gray-400 mt-2">
                  Permanently delete this team and its data.
                </p>
                <button
                  onClick={() => window.alert("Connect delete team API here.")}
                  className="mt-3 px-4 py-2 border border-red-200 text-red-500 rounded-lg text-xs"
                >
                  Delete team
                </button>
              </div>

              <div className="border-t border-red-100 mt-5 pt-5">
                <h3 className="text-xs font-semibold">Transfer ownership</h3>
                <p className="text-xs text-gray-400 mt-2">
                  Transfer team ownership to another team member.
                </p>
                <button
                  onClick={() => window.alert("Connect ownership transfer API here.")}
                  className="mt-3 px-4 py-2 border border-gray-200 rounded-lg text-xs"
                >
                  Transfer ownership
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default Settings;
