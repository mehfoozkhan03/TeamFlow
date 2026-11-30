import {
  ShieldCheck,
  Lock,
  KeyRound,
  UserCog,
  Users,
} from "lucide-react";
import PageHeader from "../Components/PageHeader";

export const Permissions = () => {
  const roles = [
    { name: "Owner", description: "Full organization access." },
    { name: "Admin", description: "Manage members, teams and projects." },
    { name: "Manager", description: "Manage assigned teams and projects." },
    { name: "Member", description: "Access assigned projects and tasks." },
  ];

  return (
    <div>
      <PageHeader
        title="Roles & Permissions"
        description="Review organization roles and access levels."
      />

      <div className="grid gap-5 md:grid-cols-2">
        {roles.map((role) => (
          <div key={role.name} className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                <ShieldCheck size={22} />
              </div>
              <h2 className="font-bold text-slate-900">{role.name}</h2>
            </div>

            <p className="mt-4 text-sm text-slate-500">{role.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};