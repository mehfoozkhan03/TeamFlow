
import { CalendarDays, Check, Folder } from "lucide-react";
import { useTheme } from "../../../Context/ThemeContext";

export const WelcomeBanner = () => {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  // Get the current date dynamically.
  const currentDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <section
      className={`relative flex min-h-[184px] items-center justify-between overflow-hidden rounded-[22px] border px-8 py-6 ${
        isDark
          ? "border-violet-900/60 bg-gradient-to-r from-[#29213d] to-[#242039]"
          : "border-violet-100 bg-gradient-to-r from-[#f7f0ff] to-[#f2ebff]"
      }`}
    >
      <div className="relative z-10">
        <p className={`mb-4 flex items-center gap-2 text-[10px] font-bold tracking-[0.12em] ${
          isDark ? "text-violet-300" : "text-violet-700"
        }`}>
          <span className={`h-2.5 w-2.5 rounded-full ${
            isDark
              ? "bg-violet-400 ring-4 ring-violet-500/20"
              : "bg-violet-600 ring-4 ring-violet-200"
          }`} />
          DEVSQUAD WORKSPACE
        </p>

        <h1 className={`text-[26px] font-medium tracking-tight max-sm:text-2xl ${
          isDark ? "text-slate-100" : "text-slate-900"
        }`}>
          Welcome back, Rahul!
        </h1>

        <p className={`mt-2.5 text-[13px] ${
          isDark ? "text-slate-300" : "text-slate-500"
        }`}>
          Here’s an overview of your tasks, projects and team activities.
        </p>

        <div className={`mt-4 flex flex-wrap items-center gap-5 text-[12px] ${
          isDark ? "text-slate-300" : "text-slate-500"
        }`}>
          <span className={`rounded-md px-2 py-1 text-[10px] font-semibold ${
            isDark
              ? "bg-violet-500/20 text-violet-300"
              : "bg-violet-100 text-violet-700"
          }`}>
            Team Member
          </span>

          <span className="flex items-center gap-2">
            <CalendarDays size={17} />
            {currentDate}
          </span>
        </div>
      </div>

      <div className={`relative mr-4 grid h-48 w-48 shrink-0 place-items-center rounded-full border max-lg:hidden ${
        isDark ? "border-violet-800" : "border-violet-200"
      }`}>
        <div className={`absolute inset-7 rounded-full border border-dashed ${
          isDark ? "border-violet-800" : "border-violet-200"
        }`} />

        <div className="flex -space-x-3">
          {["RS", "PP", "AM"].map((initials, index) => (
            <span
              key={initials}
              className={`grid h-11 w-11 place-items-center rounded-full border-2 text-sm font-bold text-white shadow ${
                isDark ? "border-[#29213d]" : "border-white"
              } ${
                index === 1
                  ? "bg-indigo-500"
                  : index === 2
                    ? "bg-sky-500"
                    : "bg-violet-600"
              }`}
            >
              {initials}
            </span>
          ))}
        </div>

        <span className={`absolute right-4 top-12 grid h-11 w-11 rotate-6 place-items-center rounded-xl shadow-lg ${
          isDark
            ? "bg-[#343047] text-violet-300"
            : "bg-white text-violet-600"
        }`}>
          <Check size={20} />
        </span>

        <span className={`absolute bottom-5 left-0 grid h-11 w-11 -rotate-6 place-items-center rounded-xl shadow-lg ${
          isDark
            ? "bg-[#343047] text-violet-300"
            : "bg-white text-violet-600"
        }`}>
          <Folder size={19} />
        </span>
      </div>
    </section>
  );
};
