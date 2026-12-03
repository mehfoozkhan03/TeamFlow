import React from "react";
import { Outlet } from "react-router-dom";
import { Sidebar } from "../../ResuableComponents/Sidebar";
import { Topbar } from "../../ResuableComponents/Topbar";

const LeaderLayout = () => {
  return (
    <div className="flex min-h-screen bg-[#f8f9fc]">
      <Sidebar role="leader" />

      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar role="leader" />

        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default LeaderLayout;