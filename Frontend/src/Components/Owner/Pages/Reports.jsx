import {
  BarChart3,
  TrendingUp,
  Download,
  CalendarDays,
  Activity,
  FolderKanban,
  CheckCircle,
  Users,
} from "lucide-react";
import PageHeader from "../Components/PageHeader";
import StatCard from "../Components/StatCard";

export const Reports = () => (
  <div>
    <PageHeader
      title="Reports & Analytics"
      description="Analyze organization performance and productivity."
    />

    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard title="Project Completion" value="82%" icon={FolderKanban} />
      <StatCard title="Task Completion" value="91%" icon={CheckCircle} />
      <StatCard title="Team Productivity" value="86%" icon={TrendingUp} />
      <StatCard title="Active Members" value="48" icon={Users} />
    </div>

    <div className="mt-7 grid gap-6 lg:grid-cols-2">
      {["Project Performance", "Team Productivity"].map((title) => (
        <div key={title} className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-bold text-slate-900">{title}</h2>
          <div className="mt-6 flex h-52 items-center justify-center rounded-xl bg-slate-50">
            <BarChart3 size={40} className="text-purple-500" />
          </div>
        </div>
      ))}
    </div>
  </div>
);
