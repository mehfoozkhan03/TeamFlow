import { Route, Routes, Navigate } from "react-router-dom";

import { Layout } from "../Components/Layout";
import { PrivateRoute } from "../Components/PrivateRoute";
import { PublicRoute } from "../Components/PublicRoute";

import { Home } from "../Pages/Home";
import { About } from "../Pages/About";
import { Contact } from "../Pages/Contact";
import { Login } from "../Pages/Login";
import { Signup } from "../Pages/Signup";
import { ErrorPage } from "../Pages/ErrorPage";

import TeamOnboarding from "../Components/Team/TeamOnboarding";
import CreateTeam from "../Components/Team/CreateTeam";

// Owner dashboard
import OwnerLayout from "../Components/Owner/OwnerLayout";
import { Overview as OwnerOverview } from "../Components/Owner/Pages/Overview";
import { Projects as OwnerProjects } from "../Components/Owner/Pages/Projects";
import { Tasks as OwnerTasks } from "../Components/Owner/Pages/Tasks";
import { Teams as OwnerTeams } from "../Components/Owner/Pages/Teams";
import { Members as OwnerMembers } from "../Components/Owner/Pages/Members";
import { Reports as OwnerReports } from "../Components/Owner/Pages/Reports";
import { Activity as OwnerActivity } from "../Components/Owner/Pages/Activity";
import { Notifications as OwnerNotifications } from "../Components/Owner/Pages/Notifications";
import { Billing as OwnerBilling } from "../Components/Owner/Pages/Billing";
import { Permissions as OwnerPermissions } from "../Components/Owner/Pages/Permissions";
import { Settings as OwnerSettings } from "../Components/Owner/Pages/Settings";

// Member dashboard
import { MemberLayout } from "../Components/Member/MemberLayout";
import { MemberDashboard } from "../Components/Member/pages/Overview";
import { MyTasks } from "../Components/Member/pages/MyTasks";
import { Project } from "../Components/Member/pages/Project";
import { TeamMember } from "../Components/Member/pages/TeamMember";
import { Activity as MemberActivity } from "../Components/Member/pages/Activity";
import { Notification } from "../Components/Member/pages/Notification";
import { MyProfile } from "../Components/Member/pages/MyProfile";
import { Settings as MemberSettings } from "../Components/Member/pages/Settings";

export const AllRoutes = () => {
  return (
    <Routes>

      {/* PUBLIC WEBSITE PAGES */}
      <Route element={<Layout />}>
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
      </Route>

      {/* LOGIN AND SIGNUP */}
      <Route element={<PublicRoute />}>
        <Route element={<Layout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
        </Route>
      </Route>

      {/* PROTECTED ROUTES */}
      <Route element={<PrivateRoute />}>

        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />

          <Route
            path="/org/:orgId/team-onboarding"
            element={<TeamOnboarding />}
          />
        </Route>

        {/* OWNER DASHBOARD */}
        <Route path="/org/:orgId" element={<OwnerLayout />}>
          <Route
            index
            element={<Navigate to="overview" replace />}
          />

          <Route path="overview" element={<OwnerOverview />} />
          <Route path="projects" element={<OwnerProjects />} />
          <Route path="tasks" element={<OwnerTasks />} />
          <Route path="teams" element={<OwnerTeams />} />
          <Route path="teams/create" element={<CreateTeam />} />
          <Route path="members" element={<OwnerMembers />} />
          <Route path="reports" element={<OwnerReports />} />
          <Route path="activity" element={<OwnerActivity />} />
          <Route path="notifications" element={<OwnerNotifications />} />
          <Route path="billing" element={<OwnerBilling />} />
          <Route path="permissions" element={<OwnerPermissions />} />
          <Route path="settings" element={<OwnerSettings />} />
        </Route>

        {/* MEMBER DASHBOARD */}
        <Route path="/member" element={<MemberLayout />}>
          <Route
            index
            element={<Navigate to="overview" replace />}
          />

          <Route path="overview" element={<MemberDashboard />} />
          <Route path="tasks" element={<MyTasks />} />
          <Route path="projects" element={<Project />} />
          <Route path="team" element={<TeamMember />} />
          <Route path="activity" element={<MemberActivity />} />
          <Route path="notifications" element={<Notification />} />
          <Route path="profile" element={<MyProfile />} />
          <Route path="settings" element={<MemberSettings />} />
        </Route>

      </Route>

      <Route path="*" element={<ErrorPage />} />

    </Routes>
  );
};

export default AllRoutes;