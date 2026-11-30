
import React from "react";
import { useTheme } from "../../../Context/ThemeContext";

export const StatisticCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = "violet",
}) => {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const tones = {
    violet: isDark
      ? "bg-violet-500/15 text-violet-300"
      : "bg-violet-50 text-violet-600",
    blue: isDark
      ? "bg-sky-500/15 text-sky-300"
      : "bg-sky-50 text-sky-600",
    green: isDark
      ? "bg-emerald-500/15 text-emerald-300"
      : "bg-emerald-50 text-emerald-600",
    red: isDark
      ? "bg-rose-500/15 text-rose-300"
      : "bg-rose-50 text-rose-600",
    orange: isDark
      ? "bg-orange-500/15 text-orange-300"
      : "bg-orange-50 text-orange-600",
  };

  return (
    <div
      className={`flex min-h-[106px] items-center gap-3 rounded-2xl border p-4 shadow-[0_4px_18px_rgba(15,23,42,0.02)] transition-all duration-300 ease-in-out hover:-translate-y-1 hover:shadow-md ${
        isDark
          ? "border-slate-700 bg-[#202433]"
          : "border-slate-200 bg-white"
      }`}
    >
      <div
        className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl p-3 ${
          tones[tone] || tones.violet
        }`}
      >
        {Icon ? <Icon size={20} /> : null}
      </div>

      <div className="min-w-0">
        <p className={`text-[12px] ${isDark ? "text-slate-400" : "text-slate-500"}`}>
          {title}
        </p>

        <div className="mt-1 flex items-baseline gap-3">
          <span className={`text-[26px] font-bold leading-none ${isDark ? "text-slate-100" : "text-slate-900"}`}>
            {value}
          </span>

          <span className={`text-[10px] ${isDark ? "text-slate-500" : "text-slate-400"}`}>
            {subtitle}
          </span>
        </div>
      </div>
    </div>
  );
};
