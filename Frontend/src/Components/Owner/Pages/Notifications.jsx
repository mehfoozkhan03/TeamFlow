import {
  Bell,
  CheckCheck,
  Trash2,
  Settings,
} from "lucide-react";
import PageHeader from "../Components/PageHeader";

export const Notifications = () => {
  const notifications = [
    { title: "New member invitation", description: "An invitation was sent to a new member.", time: "10 minutes ago" },
    { title: "Project completed", description: "CRM Development has been completed.", time: "2 hours ago" },
    { title: "Subscription reminder", description: "Your subscription renewal is approaching.", time: "Yesterday" },
  ];

  return (
    <div>
      <PageHeader
        title="Notifications"
        description="Stay updated with organization notifications."
      />

      <div className="space-y-3">
        {notifications.map((item) => (
          <div key={item.title} className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5">
            <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
              <Bell size={20} />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-bold text-slate-800">{item.title}</h3>
              <p className="mt-1 text-sm text-slate-500">{item.description}</p>
              <p className="mt-2 text-xs text-slate-400">{item.time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
