
import { CalendarDays, Check, Folder } from "lucide-react";
import { useTheme } from "../../../Context/ThemeContext";

export const WelcomeBanner = ({
  user,
  teamName,
  organizationName,
  role = "Team Member",
}) => {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const currentDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  // Get logged-in user's name.
  const userName =
    user?.name ||
    user?.fullName ||
    user?.username ||
    user?.email?.split("@")[0] ||
    "Team Member";

  const firstName = userName.split(" ")[0];

  // Generate user's initials.
  const initials = userName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  const workspaceName =
    teamName || organizationName || "Team Workspace";

  return (
    <section
      className={`relative flex min-h-[184px] items-center justify-between overflow-hidden rounded-[22px] border px-8 py-6 ${
        isDark
          ? "border-violet-900/60 bg-gradient-to-r from-[#29213d] to-[#242039]"
          : "border-violet-100 bg-gradient-to-r from-[#f7f0ff] to-[#f2ebff]"
      }`}
    >
      <div className="relative z-10">
        <p
          className={`mb-4 flex items-center gap-2 text-[10px] font-bold tracking-[0.12em] ${
            isDark ? "text-violet-300" : "text-violet-700"
          }`}
        >
          {/* Animated workspace status dot */}
          <span className="relative flex h-2.5 w-2.5">
            <span
              className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
                isDark ? "bg-violet-400" : "bg-violet-600"
              }`}
            />

            <span
              className={`relative inline-flex h-2.5 w-2.5 rounded-full ring-4 ${
                isDark
                  ? "bg-violet-400 ring-violet-500/20"
                  : "bg-violet-600 ring-violet-200"
              }`}
            />
          </span>

          {workspaceName.toUpperCase()} WORKSPACE
        </p>

        <h1
          className={`text-[26px] font-medium tracking-tight max-sm:text-2xl ${
            isDark ? "text-slate-100" : "text-slate-900"
          }`}
        >
          Welcome back, {firstName}!
        </h1>

        <p
          className={`mt-2.5 text-[13px] ${
            isDark ? "text-slate-300" : "text-slate-500"
          }`}
        >
          Here’s an overview of your tasks, projects and team activities.
        </p>

        <div
          className={`mt-4 flex flex-wrap items-center gap-5 text-[12px] ${
            isDark ? "text-slate-300" : "text-slate-500"
          }`}
        >
          <span
            className={`rounded-md px-2 py-1 text-[10px] font-semibold ${
              isDark
                ? "bg-violet-500/20 text-violet-300"
                : "bg-violet-100 text-violet-700"
            }`}
          >
            {role}
          </span>

          <span className="flex items-center gap-2">
            <CalendarDays size={17} />
            {currentDate}
          </span>
        </div>
      </div>

      {/* Dynamic user initials */}
      <div
        className={`relative mr-4 grid h-48 w-48 shrink-0 place-items-center rounded-full border max-lg:hidden ${
          isDark ? "border-violet-800" : "border-violet-200"
        }`}
      >
        <div
          className={`absolute inset-7 rounded-full border border-dashed ${
            isDark ? "border-violet-800" : "border-violet-200"
          }`}
        />

        <div
          className={`grid h-16 w-16 place-items-center rounded-full border-4 text-xl font-bold shadow-lg ${
            isDark
              ? "border-[#29213d] bg-violet-600 text-white"
              : "border-white bg-violet-600 text-white"
          }`}
        >
          {initials}
        </div>

        <span
          className={`absolute right-4 top-12 grid h-11 w-11 rotate-6 place-items-center rounded-xl shadow-lg ${
            isDark
              ? "bg-[#343047] text-violet-300"
              : "bg-white text-violet-600"
          }`}
        >
          <Check size={20} />
        </span>

        <span
          className={`absolute bottom-5 left-0 grid h-11 w-11 -rotate-6 place-items-center rounded-xl shadow-lg ${
            isDark
              ? "bg-[#343047] text-violet-300"
              : "bg-white text-violet-600"
          }`}
        >
          <Folder size={19} />
        </span>
      </div>
    </section>
  );
};
