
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
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchMyTeams = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getMyTeams();

        console.log("My Teams API Response:", response);

        const teamList =
          response?.teams ||
          response?.data?.teams ||
          [];

        if (isMounted) {
          setTeams(teamList);
        }
      } catch (error) {
        console.error(
          "Fetch My Teams Error:",
          error.response?.data || error
        );

        if (isMounted) {
          setTeams([]);
          setError("Unable to load your teams.");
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

  // Support different backend population structures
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

  const teamName =
    loading
      ? "Loading team..."
      : currentTeam?.teamName ||
        currentTeam?.name ||
        "No team joined";

  console.log("Current Team:", currentTeam);
  console.log("Organization ID:", organizationId);
  console.log("Team ID:", teamId);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar
        role="member"
<<<<<<< HEAD
        teamName={teamName}
        user={memberUser}
=======
        teamName="DevSquad"
        user={{ name: "Abhisehk Gautam" }}
>>>>>>> 6bb7fd0af555a0b397713ff940cc96532164a626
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
              error,
            }}
          />
        </main>
      </div>
    </div>
  );
};
