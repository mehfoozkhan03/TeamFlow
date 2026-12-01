
import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

import { Sidebar } from "../../ResuableComponents/Sidebar";
import { Topbar } from "../../ResuableComponents/Topbar";

import { getMyTeams } from "../../Services/TeamServices";

export const MemberLayout = () => {
  const user = useSelector((state) => state.user.user);

  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchMyTeams = async () => {
      try {
        setLoading(true);

        const response = await getMyTeams();

        console.log("My Teams:", response);

        if (isMounted) {
          setTeams(response?.teams || []);
        }
      } catch (error) {
        console.error(
          "Fetch My Teams Error:",
          error.response?.data || error
        );

        if (isMounted) {
          setTeams([]);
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

  // Current team
  const currentTeam = teams[0] || null;

  const teamName = loading
    ? "Loading team..."
    : currentTeam?.teamName || "No team joined";

  // Active organization and team IDs
  const organizationId =
    currentTeam?.organizationId?._id ||
    currentTeam?.organizationId ||
    null;

  const teamId = currentTeam?._id || null;

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar
        role="member"
        teamName={teamName}
        user={memberUser}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          role="member"
          teamName={teamName}
          user={memberUser}
        />

        <main className="flex-1 overflow-y-auto">
          <Outlet
            context={{
              organizationId,
              teamId,
              currentTeam,
              teams,
              memberUser,
              loading,
            }}
          />
        </main>
      </div>
    </div>
  );
};
