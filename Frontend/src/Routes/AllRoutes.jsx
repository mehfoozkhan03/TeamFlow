
import { Route, Routes, Navigate } from "react-router-dom";

// Layouts and Route Protection
import { Layout } from "../Components/Layout";
import { PrivateRoute } from "../Components/PrivateRoute";
import { PublicRoute } from "../Components/PublicRoute";

import { MemberLayout } from "../Components/Member/MemberLayout";
import LeaderLayout from "../Components/leader/LeaderLayout";
import OwnerLayout from "../Components/Owner/OwnerLayout";

// Public Pages
import { Home } from "../Pages/Home";
import { About } from "../Pages/About";
import { Contact } from "../Pages/Contact";
import { Profile } from "../Pages/Profile";
import { Settings } from "../Pages/Settings";
import { ErrorPage } from "../Pages/ErrorPage";
import { Login } from "../Pages/Login";
import { Signup } from "../Pages/Signup";

// Organization and Team
import TeamOnboarding from "../Components/Team/TeamOnboarding";
import OrganizationDashboard from "../Pages/OrganizationDashboard";

// ================= OWNER DASHBOARD PAGES =================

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

// ================= MEMBER DASHBOARD PAGES =================

import { MemberDashboard } from "../Components/Member/pages/Overview";
import { MyTasks } from "../Components/Member/pages/MyTasks";
import { Projects as MemberProjects } from "../Components/Member/pages/Project";
import { TeamMember } from "../Components/Member/pages/TeamMember";
import { Activity as MemberActivity } from "../Components/Member/pages/Activity";
import { Notification } from "../Components/Member/pages/Notification";
import { MyProfile } from "../Components/Member/pages/MyProfile";
import { Settings as MemberSettings } from "../Components/Member/pages/Settings";

// ================= LEADER DASHBOARD PAGES =================

import Overview from "../Components/leader/pages/Overview";
import Setting from "../Components/leader/pages/Settings";
import Tasks from "../Components/leader/pages/Tasks";
import TeamMembers from "../Components/leader/pages/TeamMembers";
import Projects from "../Components/leader/pages/Projects";
import LeaderActivity from "../Components/leader/pages/Activity";
import ReportAnalytics from "../Components/leader/pages/Report&Analytics";

import CreateTeamModal from "../Components/Modals/CreateTeamModal";

export const AllRoutes = () => {
  return (
    <Routes>

      {/* ================= PUBLIC ROUTES ================= */}

      <Route element={<PublicRoute />}>
        <Route element={<Layout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
        </Route>
      </Route>

      {/* ================= PROTECTED ROUTES ================= */}

      <Route element={<PrivateRoute />}>

        {/* ================= MAIN APPLICATION ================= */}

        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/profile" element={<Profile />} />

          {/* ================= ORGANIZATION ROUTES ================= */}

          <Route
            path="/org"
            element={<Navigate to="/owner/overview" replace />}
          />

          <Route
            path="/org/:orgId"
            element={<OrganizationDashboard />}
          />

          <Route
            path="/org/:orgId/overview"
            element={<OrganizationDashboard />}
          />

          <Route
            path="/org/:orgId/team-onboarding"
            element={<TeamOnboarding />}
          />

          <Route
            path="/org/:orgId/teams/create"
            element={<CreateTeamModal />}
            />
            </Route>

        {/* ================= OWNER DASHBOARD ================= */}

        <Route path="/owner" element={<OwnerLayout />}>

          <Route
            index
            element={<Navigate to="overview" replace />}
          />

          <Route path="overview" element={<OwnerOverview />} />

          <Route path="projects" element={<OwnerProjects />} />

          <Route path="tasks" element={<OwnerTasks />} />

          <Route path="teams" element={<OwnerTeams />} />

          <Route path="members" element={<OwnerMembers />} />

          <Route path="reports" element={<OwnerReports />} />

          <Route path="activity" element={<OwnerActivity />} />

          <Route
            path="notifications"
            element={<OwnerNotifications />}
          />

          <Route path="billing" element={<OwnerBilling />} />

          <Route
            path="permissions"
            element={<OwnerPermissions />}
          />

          <Route path="settings" element={<OwnerSettings />} />

        </Route>

        {/* ================= MEMBER DASHBOARD ================= */}

        <Route path="/member" element={<MemberLayout />}>

          <Route
            index
            element={<Navigate to="overview" replace />}
          />

          <Route path="overview" element={<MemberDashboard />} />
          <Route path="tasks" element={<MyTasks />} />
          <Route path="projects" element={<MemberProjects />} />
          <Route path="team" element={<TeamMember />} />
          <Route path="activity" element={<MemberActivity />} />
          <Route path="notifications" element={<Notification />} />
          <Route path="profile" element={<MyProfile />} />
          <Route path="settings" element={<MemberSettings />} />

        </Route>

        {/* ================= LEADER DASHBOARD ================= */}

        <Route path="/leader" element={<LeaderLayout />}>

          <Route
            index
            element={<Navigate to="overview" replace />}
          />

          <Route path="overview" element={<Overview />} />
          <Route path="tasks" element={<Tasks />} />
          <Route path="projects" element={<Projects />} />
          <Route path="team-members" element={<TeamMembers />} />
          <Route path="activity" element={<LeaderActivity />} />
          <Route path="report-analytics" element={<ReportAnalytics />} />
          <Route path="settings" element={<Setting />} />

        </Route>

      </Route>

      {/* ================= UNKNOWN ROUTES ================= */}

      <Route path="*" element={<ErrorPage />} />

    </Routes>
  );
};

export default AllRoutes;
