import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

import { Sidebar } from "../../ResuableComponents/Sidebar";
import { Topbar } from "../../ResuableComponents/Topbar";
import { getMyTeams } from "../../Services/TeamServices";

export const MemberLayout = () => {
  const user = useSelector((state) => state.user?.user);

  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch the teams joined by the logged-in member.
  useEffect(() => {
    let isMounted = true;

    const fetchMyTeams = async () => {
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
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchMyTeams();

    return () => {
      isMounted = false;
    };
  }, []);

  const memberUser = {
    ...user,
    name:
      user?.name ||
      user?.fullName ||
      user?.username ||
      user?.email?.split("@")[0] ||
      "Team Member",
  };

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
  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Sidebar */}
      <Sidebar
        role="member"
        teamName={teamName}
        user={memberUser}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <Topbar
          role="member"
          teamName={teamName}
          user={memberUser}
        />
        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">
          {error && (
            <div className="px-6 pt-4">
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            </div>
          )}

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