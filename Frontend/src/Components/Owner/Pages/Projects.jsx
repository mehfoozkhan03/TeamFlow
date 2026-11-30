import {
  FolderKanban,
  Plus,
  Search,
  MoreHorizontal,
  CalendarDays,
  Users,
} from "lucide-react";
import PageHeader from "../Components/PageHeader";
import TableWrapper from "../Components/TableWrapper";
import StatusBadge from "../Components/StatusBadge";

export const Projects = () => {
  const projects = [
    { name: "Website Redesign", leader: "John Smith", members: 8, progress: 75, status: "Active" },
    { name: "Mobile Application", leader: "Sarah Wilson", members: 6, progress: 45, status: "Active" },
    { name: "CRM Development", leader: "David Brown", members: 5, progress: 100, status: "Completed" },
    { name: "Marketing Campaign", leader: "Alex Johnson", members: 4, progress: 20, status: "Pending" },
  ];

  return (
    <div>
      <PageHeader
        title="Projects"
        description="Manage and monitor all organization projects."
        action="Create Project"
        onAction={() => alert("Connect your Create Project modal here.")}
      />

      <div className="mb-5 flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 sm:max-w-sm">
        <Search size={18} className="text-slate-400" />
        <input
          placeholder="Search projects..."
          className="w-full text-sm outline-none"
        />
      </div>

      <TableWrapper headers={["Project", "Team Leader", "Members", "Progress", "Status", "Action"]}>
        {projects.map((project) => (
          <tr key={project.name}>
            <td className="px-5 py-4 text-sm font-semibold text-slate-800">{project.name}</td>
            <td className="px-5 py-4 text-sm text-slate-600">{project.leader}</td>
            <td className="px-5 py-4 text-sm text-slate-600">{project.members}</td>
            <td className="px-5 py-4">
              <div className="flex items-center gap-2">
                <div className="h-2 w-24 rounded-full bg-slate-100">
                  <div className="h-2 rounded-full bg-purple-600" style={{ width: `${project.progress}%` }} />
                </div>
                <span className="text-xs text-slate-500">{project.progress}%</span>
              </div>
            </td>
            <td className="px-5 py-4"><StatusBadge status={project.status} /></td>
            <td className="px-5 py-4"><button aria-label="Project options"><MoreHorizontal size={20} /></button></td>
          </tr>
        ))}
      </TableWrapper>
    </div>
  );
};
