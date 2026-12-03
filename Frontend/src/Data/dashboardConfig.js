import {
  LayoutDashboard,
  Folder,
  ClipboardList,
  Users,
  ChartColumn,
  Activity,
  Settings,
  Bell,
  UserRound,
  CreditCard,
  ShieldCheck,
  Building2,
} from "lucide-react";

export const dashboardConfig = {
  // ================= ORGANIZATION OWNER =================
  owner: {
    label: "Organization Owner",
    basePath: "/org",
    sections: [
      {
        title: "MAIN MENU",
        items: [
          {
            name: "Overview",
            path: "overview",
            icon: LayoutDashboard,
          },
        ],
      },
      {
        title: "WORKSPACE",
        items: [
          { name: "Projects", path: "projects", icon: Folder },
          { name: "Tasks", path: "tasks", icon: ClipboardList },
          { name: "Teams", path: "teams", icon: Users },
        ],
      },
      {
        title: "ORGANIZATION",
        items: [
          { name: "Members", path: "members", icon: UserRound },
          {
            name: "Reports & Analytics",
            path: "reports",
            icon: ChartColumn,
          },
          {
            name: "Activity",
            path: "activity",
            icon: Activity,
          },
        ],
      },
      {
        title: "MANAGEMENT",
        items: [
          {
            name: "Notifications",
            path: "notifications",
            icon: Bell,
          },
          {
            name: "Subscription & Billing",
            path: "billing",
            icon: CreditCard,
          },
          {
            name: "Roles & Permissions",
            path: "permissions",
            icon: ShieldCheck,
          },
          {
            name: "Organization Settings",
            path: "settings",
            icon: Building2,
          },
        ],
      },
    ],
  },

  // ================= TEAM LEADER =================
  leader: {
    label: "Team Leader",
    basePath: "/leader",
    sections: [
      {
        title: "WORKSPACE",
        items: [
          { name: "Overview", path: "overview", icon: LayoutDashboard },
          { name: "Projects", path: "projects", icon: Folder },
          { name: "Tasks", path: "tasks", icon: ClipboardList },
          { name: "Team Members", path: "team", icon: Users },
        ],
      },
      {
        title: "MANAGEMENT",
        items: [
          {
            name: "Reports & Analytics",
            path: "reports",
            icon: ChartColumn,
          },
          { name: "Activity", path: "activity", icon: Activity },
          { name: "Team Settings", path: "settings", icon: Settings },
        ],
      },
    ],
  },

  // ================= TEAM MEMBER =================
  member: {
    label: "Team Member",
    basePath: "/member",
    sections: [
      {
        title: "WORKSPACE",
        items: [
          { name: "Overview", path: "overview", icon: LayoutDashboard },
          { name: "My Tasks", path: "tasks", icon: ClipboardList },
          { name: "Projects", path: "projects", icon: Folder },
          { name: "Team Members", path: "team", icon: Users },
        ],
      },
      {
        title: "COMMUNICATION",
        items: [
          { name: "Activity", path: "activity", icon: Activity },
          {
            name: "Notifications",
            path: "notifications",
            icon: Bell,
            hasNotification: true,
          },
        ],
      },
      {
        title: "PERSONAL",
        items: [
          { name: "My Profile", path: "profile", icon: UserRound },
          { name: "Settings", path: "settings", icon: Settings },
        ],
      },
    ],
  },
};
