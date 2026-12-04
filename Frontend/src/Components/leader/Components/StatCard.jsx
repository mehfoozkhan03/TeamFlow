
import React from "react";
import { MoreHorizontal } from "lucide-react";

const StatCard = ({
  icon,
  value,
  title,
  subtitle,
  count,
  label,
  color = "bg-purple-100 text-purple-600",
  variant = "dashboard",
}) => {
  const Icon = icon;

  // Compact card for Project Details
  if (variant === "compact") {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4">
        <div className={`rounded-lg p-3 ${color}`}>
          {React.isValidElement(icon) ? icon : Icon && <Icon size={19} />}
        </div>

        <div>
          <p className="text-xs text-gray-400">{label || title}</p>
          <h3 className="mt-1 text-xl font-bold text-gray-800">
            {count ?? value ?? 0}
          </h3>
        </div>
      </div>
    );
  }

  // Dashboard card for Overview
  return (
    <div className="rounded-[22px] border border-slate-200 bg-white p-5 transition hover:shadow-md">
      <div className="flex items-start justify-between">
        <div className={`rounded-xl p-3 ${color}`}>
          {React.isValidElement(icon) ? icon : Icon && <Icon size={22} />}
        </div>

        <MoreHorizontal size={20} className="text-slate-400" />
      </div>

      <h2 className="mt-7 text-3xl font-extrabold text-slate-900">
        {value ?? count ?? 0}
      </h2>

      <p className="mt-1 text-sm font-medium text-slate-700">
        {title || label}
      </p>

      <p className="mt-3 text-xs text-slate-400">{subtitle}</p>
    </div>
  );
};

export default StatCard;
