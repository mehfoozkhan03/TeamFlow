
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  ShieldAlert,
} from "lucide-react";

const StatusBadge = ({ status }) => {
  const statusConfig = {
    Active: {
      className: "bg-green-50 text-green-700",
      icon: CheckCircle2,
    },
    Pending: {
      className: "bg-yellow-50 text-yellow-700",
      icon: Clock,
    },
    Completed: {
      className: "bg-blue-50 text-blue-700",
      icon: CheckCircle2,
    },
    Suspended: {
      className: "bg-red-50 text-red-700",
      icon: ShieldAlert,
    },
    Overdue: {
      className: "bg-red-50 text-red-700",
      icon: AlertCircle,
    },
  };

  const config = statusConfig[status];
  const Icon = config?.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
        config?.className || "bg-slate-100 text-slate-600"
      }`}
    >
      {Icon && <Icon size={13} />}
      {status}
    </span>
  );
};

export default StatusBadge;
