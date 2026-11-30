import {
  Users,
  UserPlus,
  Crown,
  FolderKanban,
  MoreHorizontal,
} from "lucide-react";
import PageHeader from "../Components/PageHeader";

export const Teams = () => {
  const teams = [
    { name: "Frontend Team", leader: "John Smith", members: 8, projects: 4 },
    { name: "Backend Team", leader: "David Brown", members: 6, projects: 3 },
    { name: "Design Team", leader: "Sarah Wilson", members: 5, projects: 2 },
    { name: "Marketing Team", leader: "Alex Johnson", members: 4, projects: 2 },
  ];

  return (
    <div>
      <PageHeader
        title="Teams"
        description="Manage teams and their assigned leaders."
        action="Create Team"
        onAction={() => alert("Connect your Create Team modal here.")}
      />

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {teams.map((team) => (
          <div key={team.name} className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                <Users size={23} />
              </div>
              <button aria-label="Team options"><MoreHorizontal size={20} /></button>
            </div>

            <h2 className="mt-5 font-bold text-slate-900">{team.name}</h2>
            <p className="mt-1 text-sm text-slate-500">Leader: {team.leader}</p>

            <div className="mt-5 flex justify-between border-t border-slate-100 pt-4 text-sm">
              <span className="text-slate-500">{team.members} Members</span>
              <span className="font-semibold text-purple-600">{team.projects} Projects</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};