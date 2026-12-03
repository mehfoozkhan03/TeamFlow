
import React from "react";
import { Outlet } from "react-router-dom";

// Reusable Components
import { Sidebar } from "../../../ResuableComponents/Sidebar";
import { Topbar } from "../../../ResuableComponents/Topbar";

const LeaderLayout = () => {
  return (
    <div className="flex min-h-screen bg-[#f8f9fc]">

      {/* Reusable Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">

        {/* Reusable Topbar */}
        <Topbar />

        {/* Child Pages */}
        <main className="flex-1 min-w-0">
          <Outlet />
        </main>

      </div>
    </div>
  );
};

export default LeaderLayout;
