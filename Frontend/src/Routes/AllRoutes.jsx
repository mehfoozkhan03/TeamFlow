
import { Route, Routes, Navigate } from "react-router-dom";

// Layouts and Route Protection
import { Layout } from "../Components/Layout";
import { PrivateRoute } from "../Components/PrivateRoute";
import { PublicRoute } from "../Components/PublicRoute";
import { MemberLayout } from "../Components/Member/MemberLayout";
import LeaderLayout from "../Components/leader/LeaderLayout";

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

// Member Dashboard
import { MemberDashboard } from "../Components/Member/pages/Overview";
import { MyTasks } from "../Components/Member/pages/MyTasks";
import { Projects as MemberProjects } from "../Components/Member/pages/Project";
import { TeamMember } from "../Components/Member/pages/TeamMember";
import { Activity as MemberActivity } from "../Components/Member/pages/Activity";
import { Notification } from "../Components/Member/pages/Notification";
import { MyProfile } from "../Components/Member/pages/MyProfile";
import { Settings as MemberSettings } from "../Components/Member/pages/Settings";

// Leader Dashboard
import Overview from "../Components/leader/pages/Overview";
import Setting from "../Components/leader/pages/Settings";
import Tasks from "../Components/leader/pages/Tasks";
import TeamMembers from "../Components/leader/pages/TeamMembers";
import Projects from "../Components/leader/pages/Projects";
import ProjectDetails from "../Components/leader/pages/ProjectDetails";
import LeaderActivity from "../Components/leader/pages/Activity";
import ReportAnalytics from "../Components/leader/pages/Report&Analytics";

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
        {/* MAIN APPLICATION */}

        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/profile" element={<Profile />} />

          {/* ORGANIZATION ROUTES */}

          <Route
            path="/org/:orgId"
            element={<OrganizationDashboard />}
          />

          {/* TEAM ONBOARDING */}

          <Route
            path="/org/:orgId/team-onboarding"
            element={<TeamOnboarding />}
          />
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

          {/* Optional Project Details */}
          {/* <Route
            path="projects/:projectId"
            element={<ProjectDetails />}
          /> */}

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

          {/* Optional Project Details */}
          {/* <Route
            path="projects/:projectId"
            element={<ProjectDetails />}
          /> */}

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
