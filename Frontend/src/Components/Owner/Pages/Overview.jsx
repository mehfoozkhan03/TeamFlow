import {
  LayoutDashboard,
  FolderKanban,
  Users,
  CheckSquare,
  TrendingUp,
  Activity,
  BarChart3,
} from "lucide-react";
import PageHeader from "../Components/PageHeader";
import StatCard from "../Components/StatCard";

export const Overview = () => {
  const stats = [
    { title: "Total Projects", value: "24", change: "+12% this month", icon: FolderKanban },
    { title: "Total Members", value: "48", change: "+8 new members", icon: Users },
    { title: "Total Tasks", value: "156", change: "32 tasks completed", icon: CheckSquare },
    { title: "Productivity", value: "86%", change: "+5.2% this month", icon: TrendingUp },
  ];

  const activities = [
    { title: "New project created", user: "John Smith", time: "10 minutes ago" },
    { title: "Task completed", user: "Sarah Wilson", time: "1 hour ago" },
    { title: "New member joined", user: "Alex Johnson", time: "3 hours ago" },
    { title: "Project updated", user: "David Brown", time: "Yesterday" },
  ];

  return (
    <div>
      <PageHeader
        title="Organization Overview"
        description="Monitor your organization performance and activities."
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      <div className="mt-7 grid gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-2">
          <h2 className="text-lg font-bold text-slate-900">
            Organization Performance
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Monthly project and task progress
          </p>

          <div className="mt-8 flex h-52 items-center justify-center rounded-xl bg-slate-50">
            <div className="text-center">
              <BarChart3 size={42} className="mx-auto text-purple-500" />
              <p className="mt-3 text-sm text-slate-500">
                Connect your analytics data to display charts.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Recent Activity
          </h2>

          <div className="mt-5 space-y-5">
            {activities.map((activity) => (
              <div key={activity.title} className="flex gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-purple-50 text-purple-600">
                  <Activity size={17} />
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {activity.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    {activity.user} · {activity.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
