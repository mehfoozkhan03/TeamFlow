
import {
  Activity as ActivityIcon,
  Clock,
  User,
  FolderKanban,
  CheckCircle,
  Users,
  Settings,
} from "lucide-react";

import PageHeader from "../Components/PageHeader";

export const Activity = () => {
  const activities = [
    {
      title: "John created a new project",
      time: "Today, 10:30 AM",
      icon: FolderKanban,
    },
    {
      title: "Sarah completed a task",
      time: "Today, 09:15 AM",
      icon: CheckCircle,
    },
    {
      title: "David joined the organization",
      time: "Yesterday, 04:20 PM",
      icon: Users,
    },
    {
      title: "Organization settings updated",
      time: "Yesterday, 02:10 PM",
      icon: Settings,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Activity"
        description="Track important actions across your organization."
      />

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="space-y-7">
          {activities.map((item) => {
            const Icon = item.icon;

            return (
              <div key={item.title} className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-purple-50 text-purple-600">
                  <Icon size={20} />
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {item.title}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {item.time}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
