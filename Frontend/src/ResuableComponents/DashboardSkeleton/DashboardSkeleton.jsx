import {
  SkeletonText,
  SkeletonCard,
  SkeletonTable,
} from "../Skeleton";

// Reusable page heading.
const SkeletonHeading = () => (
  <div className="mb-6 space-y-2">
    <SkeletonText width="w-44" height="h-7" />
    <SkeletonText width="w-72 max-w-full" height="h-4" />
  </div>
);

// Reusable rounded placeholder block (stronger dark-mode contrast for visible shimmer).
const SkeletonBlock = ({ className = "", style }) => (
  <div
    aria-hidden="true"
    style={style}
    className={`animate-pulse rounded-lg bg-slate-200/90 dark:bg-slate-600/70 ${className}`}
  />
);

// Reusable page shell matching the #f7f8fc / #171923 owner pages.
const OwnerPageShell = ({ children, className = "space-y-6" }) => (
  <div className="min-h-full w-full overflow-x-hidden bg-[#f7f8fc] px-4 py-4 transition-colors duration-200 dark:bg-[#171923]">
    <div className={`w-full ${className}`}>{children}</div>
  </div>
);

// Reusable owner card placeholder.
const OwnerCardShell = ({ children, className = "" }) => (
  <div
    className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-700 dark:bg-[#202433] ${className}`}
  >
    {children}
  </div>
);

// Organization Overview skeleton (matches Overview_2.jsx).
export const OrganizationOverviewSkeleton = ({ cards = 4 }) => (
  <OwnerPageShell className="space-y-6">
    <SkeletonHeading />

    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: cards }).map((_, index) => (
        <SkeletonCard key={index} />
      ))}
    </div>

    <div className="mt-7 grid gap-6 xl:grid-cols-3">
      <OwnerCardShell className="space-y-6 xl:col-span-2">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <SkeletonText width="w-56" height="h-6" />
            <SkeletonText width="w-40" height="h-4" />
          </div>
          <SkeletonBlock className="h-9 w-9 rounded-lg" />
        </div>

        <div className="space-y-3 pt-2">
          <div className="flex justify-between">
            <SkeletonText width="w-32" height="h-4" />
            <SkeletonText width="w-12" height="h-4" />
          </div>
          <SkeletonBlock className="h-4 w-full rounded-full" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          {Array.from({ length: 2 }).map((_, idx) => (
            <div
              key={idx}
              className="space-y-2.5 rounded-xl bg-slate-100 p-4 dark:bg-slate-800/70"
            >
              <SkeletonBlock className="h-6 w-6 rounded-md" />
              <SkeletonText width="w-16" height="h-7" />
              <SkeletonText width="w-28" height="h-3.5" />
            </div>
          ))}
        </div>
      </OwnerCardShell>

      <OwnerCardShell className="space-y-5">
        <div className="space-y-2">
          <SkeletonText width="w-40" height="h-6" />
          <SkeletonText width="w-48" height="h-4" />
        </div>

        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="flex gap-3">
            <SkeletonBlock className="h-9 w-9 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1 space-y-2">
              <SkeletonText width="w-full" height="h-4" />
              <SkeletonText width="w-36" height="h-3" />
            </div>
          </div>
        ))}
      </OwnerCardShell>
    </div>
  </OwnerPageShell>
);

// Leader Overview page skeleton.
export const LeaderOverviewSkeleton = ({ cards = 5 }) => (
  <div className="min-h-full w-full overflow-x-hidden bg-[#F7F8FC] px-4 py-4 dark:bg-[#171923]">
    <div className="w-full space-y-6 p-4 sm:p-5 md:p-6 lg:p-8">
      <div className="mb-6 flex flex-col gap-5 sm:mb-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1 space-y-3">
          <SkeletonText width="w-40" height="h-3" />
          <SkeletonText width="w-80 max-w-full" height="h-9" />
          <SkeletonText width="w-96 max-w-full" height="h-4" />
        </div>

        <div className="flex flex-wrap gap-3">
          <SkeletonBlock className="h-11 w-44 rounded-xl" />
          <SkeletonBlock className="h-11 w-36 rounded-xl" />
          <SkeletonBlock className="h-11 w-36 rounded-xl" />
        </div>
      </div>

      <div className="flex flex-col gap-5 rounded-[18px] border border-purple-200 bg-purple-50 p-4 sm:rounded-[22px] sm:p-6 lg:flex-row lg:items-center lg:justify-between dark:border-purple-900/60 dark:bg-purple-950/30">
        <div className="flex items-start gap-4">
          <SkeletonBlock className="h-12 w-12 shrink-0 rounded-full bg-purple-200/80 dark:bg-purple-900/50" />
          <div className="space-y-2.5">
            <SkeletonText width="w-64 max-w-full" height="h-5" />
            <SkeletonText width="w-80 max-w-full" height="h-3.5" />
          </div>
        </div>
        <SkeletonBlock className="h-12 w-48 rounded-xl bg-purple-200/80 dark:bg-purple-900/50" />
      </div>

      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:gap-4 xl:grid-cols-5">
        {Array.from({ length: cards }).map((_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>

      <div className="space-y-5 rounded-[18px] border border-slate-200 bg-white p-4 sm:rounded-[22px] sm:p-6 dark:border-slate-700 dark:bg-[#202433]">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <SkeletonText width="w-36" height="h-6" />
            <SkeletonText width="w-28" height="h-3.5" />
          </div>
          <SkeletonText width="w-10" height="h-4" />
        </div>

        <SkeletonBlock className="h-2 w-full rounded-full" />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="min-h-30 space-y-3 rounded-[18px] border border-slate-200 bg-white p-4 sm:rounded-[22px] sm:p-5 dark:border-slate-700 dark:bg-[#191a27]"
            >
              <div className="flex items-center gap-3">
                <SkeletonBlock className="h-6 w-6 shrink-0 rounded-full" />
                <SkeletonText width="w-32" height="h-4" />
              </div>
              <SkeletonText width="w-40" height="h-3" className="ml-9" />
              <SkeletonText width="w-20" height="h-3" className="ml-9" />
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

// Generic Overview skeleton.
const DashboardSkeleton = ({ cards = 4 }) => (
  <div className="w-full space-y-6 p-6">
    <SkeletonHeading />

    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: cards }).map((_, index) => (
        <SkeletonCard key={index} />
      ))}
    </div>

    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <div className="space-y-5 rounded-xl border border-slate-200 p-5 dark:border-slate-700 lg:col-span-2">
        <SkeletonText width="w-40" height="h-5" />
        <SkeletonTable rows={5} columns={3} />
      </div>

      <div className="space-y-4 rounded-xl border border-slate-200 p-5 dark:border-slate-700">
        <SkeletonText width="w-32" height="h-5" />
        {Array.from({ length: 4 }).map((_, index) => (
          <SkeletonBlock key={index} className="h-12 w-full" />
        ))}
      </div>
    </div>
  </div>
);

// Organization Tasks page skeleton (3 stat cards + search/refresh + table).
export const OwnerTasksSkeleton = () => (
  <div className="space-y-6">
    <div className="grid gap-4 sm:grid-cols-3">
      {Array.from({ length: 3 }).map((_, idx) => (
        <OwnerCardShell key={idx} className="flex items-center justify-between">
          <div className="space-y-2.5">
            <SkeletonText width="w-24" height="h-3.5" />
            <SkeletonBlock className="h-7 w-14 rounded-md" />
          </div>
          <SkeletonBlock className="h-11 w-11 rounded-xl" />
        </OwnerCardShell>
      ))}
    </div>

    <div className="flex items-center justify-between gap-3">
      <SkeletonBlock className="h-11 w-full max-w-sm rounded-xl" />
      <SkeletonBlock className="h-11 w-11 shrink-0 rounded-xl" />
    </div>

    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-[#202433]">
      <div className="grid grid-cols-4 gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3.5 dark:border-slate-700 dark:bg-slate-800">
        {["Task", "Project", "Assigned To", "Status"].map((col) => (
          <SkeletonText key={col} width="w-20" height="h-3.5" />
        ))}
      </div>
      <div className="divide-y divide-slate-100 dark:divide-slate-700">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="grid grid-cols-4 items-center gap-4 px-5 py-4">
            <SkeletonBlock className="h-4 w-40" />
            <SkeletonBlock className="h-4 w-28" />
            <SkeletonBlock className="h-4 w-32" />
            <SkeletonBlock className="h-6 w-20 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

// Tasks page skeleton (Kanban + List).
export const TasksSkeleton = ({ view = "kanban" }) => (
  <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
    <div className="space-y-6 p-5 md:p-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-2">
          <SkeletonText width="w-48" height="h-7" />
          <SkeletonText width="w-72 max-w-full" height="h-4" />
        </div>
        <SkeletonBlock className="h-10 w-32 rounded-lg" />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-3 xl:flex-row xl:items-center">
          <div className="flex gap-2">
            <SkeletonBlock className="h-9 w-24 rounded-lg" />
            <SkeletonBlock className="h-9 w-20 rounded-lg" />
          </div>
          <div className="flex flex-wrap gap-2">
            <SkeletonBlock className="h-9 w-32 rounded-lg" />
            <SkeletonBlock className="h-9 w-32 rounded-lg" />
            <SkeletonBlock className="h-9 w-32 rounded-lg" />
            <SkeletonBlock className="h-9 w-32 rounded-lg" />
            <SkeletonBlock className="h-9 w-20 rounded-lg" />
          </div>
        </div>
      </div>

      {view === "list" ? (
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <SkeletonTable rows={6} columns={6} />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, colIndex) => (
            <div
              key={colIndex}
              className="min-h-96 space-y-3 rounded-xl bg-[#f1f2f7] p-3 dark:bg-slate-900/70"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <SkeletonBlock className="h-2.5 w-2.5 rounded-full" />
                  <SkeletonText width="w-20" height="h-4" />
                </div>
                <SkeletonBlock className="h-5 w-5 rounded-md" />
              </div>

              {Array.from({ length: 3 }).map((__, cardIndex) => (
                <div
                  key={cardIndex}
                  className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-center justify-between">
                    <SkeletonBlock className="h-5 w-14 rounded-md" />
                    <SkeletonBlock className="h-4 w-8 rounded-md" />
                  </div>
                  <SkeletonText width="w-full" height="h-4" />
                  <SkeletonText width="w-24" height="h-3" />
                  <div className="flex items-center justify-between pt-2">
                    <SkeletonText width="w-20" height="h-3" />
                    <div className="flex -space-x-2">
                      <SkeletonBlock className="h-7 w-7 rounded-full" />
                      <SkeletonBlock className="h-7 w-7 rounded-full" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  </div>
);

// Owner Projects table/cards skeleton (matches Projects_2.jsx).
export const OwnerProjectsSkeleton = () => (
  <OwnerCardShell className="space-y-4">
    <div className="hidden md:block">
      <SkeletonTable rows={5} columns={6} />
    </div>
    <div className="grid grid-cols-1 gap-4 md:hidden">
      {Array.from({ length: 3 }).map((_, idx) => (
        <div
          key={idx}
          className="space-y-4 rounded-2xl border border-slate-200 p-4 dark:border-slate-700"
        >
          <div className="flex items-center justify-between">
            <SkeletonText width="w-36" height="h-5" />
            <SkeletonBlock className="h-7 w-7 rounded-lg" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <SkeletonText width="w-24" height="h-4" />
            <SkeletonText width="w-16" height="h-4" />
          </div>
          <SkeletonBlock className="h-2 w-full rounded-full" />
        </div>
      ))}
    </div>
  </OwnerCardShell>
);

// Projects page skeleton.
export const ProjectsSkeleton = () => (
  <div className="min-h-full w-full overflow-x-hidden bg-slate-50 px-4 py-4 dark:bg-slate-950">
    <div className="space-y-6 p-4 sm:p-5 md:p-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-2">
          <SkeletonText width="w-24" height="h-3" />
          <SkeletonText width="w-36" height="h-7" />
          <SkeletonText width="w-72 max-w-full" height="h-4" />
        </div>
        <div className="flex flex-wrap gap-2">
          <SkeletonBlock className="h-11 w-40 rounded-lg" />
          <SkeletonBlock className="h-11 w-28 rounded-lg" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <SkeletonBlock className="h-12 w-12 rounded-xl" />
            <SkeletonText width="w-16" height="h-8" />
            <SkeletonText width="w-28" height="h-4" />
            <SkeletonText width="w-36" height="h-3" />
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SkeletonBlock className="h-11 w-full rounded-lg sm:max-w-sm" />
        <SkeletonBlock className="h-11 w-full rounded-lg sm:w-40" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <SkeletonBlock className="h-12 w-12 rounded-xl" />
              <SkeletonBlock className="h-5 w-5 rounded-md" />
            </div>

            <SkeletonText width="w-40" height="h-5" />
            <SkeletonText width="w-full" height="h-3" />
            <SkeletonText width="w-3/4" height="h-3" />
            <SkeletonBlock className="h-7 w-24 rounded-md" />

            <div className="space-y-2">
              <div className="flex justify-between">
                <SkeletonText width="w-16" height="h-3" />
                <SkeletonText width="w-10" height="h-3" />
              </div>
              <SkeletonBlock className="h-2 w-full rounded-full" />
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-700">
              <SkeletonText width="w-24" height="h-3.5" />
              <SkeletonText width="w-20" height="h-3.5" />
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// Project Details page skeleton.
export const ProjectDetailsSkeleton = () => (
  <div className="min-h-full w-full overflow-x-hidden bg-[#f8f9fc] px-4 py-4 dark:bg-slate-950">
    <div className="space-y-6 p-4 sm:p-5 md:p-7">
      <div className="flex items-center gap-2">
        <SkeletonText width="w-20" height="h-4" />
        <SkeletonText width="w-24" height="h-4" />
        <SkeletonText width="w-32" height="h-4" />
      </div>

      <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-start gap-4">
          <SkeletonBlock className="h-12 w-12 shrink-0 rounded-xl" />
          <div className="space-y-2">
            <SkeletonText width="w-16" height="h-3" />
            <SkeletonText width="w-56 max-w-full" height="h-7" />
            <SkeletonText width="w-80 max-w-full" height="h-4" />
          </div>
        </div>
        <div className="flex gap-2">
          <SkeletonBlock className="h-11 w-36 rounded-lg" />
          <SkeletonBlock className="h-11 w-32 rounded-lg" />
        </div>
      </div>

      <div className="grid grid-cols-1 overflow-hidden rounded-xl border border-slate-200 bg-white sm:grid-cols-2 xl:grid-cols-4 dark:border-slate-800 dark:bg-slate-900">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="space-y-3 p-5">
            <SkeletonText width="w-20" height="h-3" />
            <SkeletonText width="w-28" height="h-4" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_260px]">
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <SkeletonText width="w-36" height="h-5" />
            <SkeletonBlock className="h-9 w-28 rounded-lg" />
          </div>
          <SkeletonTable rows={5} columns={5} />
        </div>

        <div className="space-y-5">
          <div className="flex flex-col items-center space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <SkeletonText width="w-32" height="h-4" />
            <SkeletonBlock className="h-28 w-28 rounded-full" />
            <SkeletonBlock className="h-20 w-full rounded-lg" />
          </div>
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <SkeletonText width="w-32" height="h-4" />
            <div className="flex -space-x-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <SkeletonBlock key={i} className="h-9 w-9 rounded-full" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

// Owner Activity list skeleton (matches Activity_2.jsx inner card).
export const OwnerActivityListSkeleton = ({ items = 5 }) => (
  <div className="space-y-7">
    {Array.from({ length: items }).map((_, idx) => (
      <div key={idx} className="flex gap-4">
        <SkeletonBlock className="h-11 w-11 shrink-0 rounded-full" />
        <div className="min-w-0 flex-1 space-y-2">
          <SkeletonBlock className="h-4 w-72 max-w-full" />
          <SkeletonBlock className="h-3 w-32" />
          <SkeletonBlock className="h-3 w-40" />
        </div>
      </div>
    ))}
  </div>
);

// Activity page skeleton.
export const ActivitySkeleton = () => (
  <OwnerPageShell className="space-y-6">
    <SkeletonHeading />
    <div className="mb-5 flex justify-end">
      <SkeletonBlock className="h-10 w-28 rounded-lg" />
    </div>
    <OwnerCardShell>
      <OwnerActivityListSkeleton items={5} />
    </OwnerCardShell>
  </OwnerPageShell>
);

// Owner Reports & Analytics skeleton (matches Reports.jsx).
export const OwnerReportsSkeleton = () => (
  <div className="space-y-6">
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <OwnerCardShell key={index} className="space-y-4">
          <div className="flex items-center justify-between">
            <SkeletonBlock className="h-11 w-11 rounded-xl" />
            <SkeletonBlock className="h-7 w-16 rounded-md" />
          </div>
          <SkeletonBlock className="h-4 w-32" />
          <SkeletonBlock className="h-3 w-36" />
        </OwnerCardShell>
      ))}
    </div>

    <div className="grid gap-6 lg:grid-cols-2">
      {Array.from({ length: 2 }).map((_, cardIdx) => (
        <OwnerCardShell key={cardIdx} className="space-y-6">
          <div className="flex items-center gap-3">
            <SkeletonBlock className="h-10 w-10 rounded-lg" />
            <div className="space-y-2">
              <SkeletonBlock className="h-5 w-40" />
              <SkeletonBlock className="h-3.5 w-52" />
            </div>
          </div>
          {Array.from({ length: 4 }).map((__, rowIdx) => (
            <div key={rowIdx} className="space-y-2">
              <div className="flex justify-between">
                <SkeletonBlock className="h-4 w-36" />
                <SkeletonBlock className="h-4 w-10" />
              </div>
              <SkeletonBlock className="h-2.5 w-full rounded-full" />
            </div>
          ))}
        </OwnerCardShell>
      ))}
    </div>
  </div>
);

// Reports & Analytics page skeleton (supports owner "owner" & leader "leader" variants).
export const ReportAnalyticsSkeleton = ({ variant = "owner" }) => {
  if (variant === "leader") {
    return (
      <div
        aria-busy="true"
        aria-label="Loading reports and analytics"
        className="min-h-full min-w-0 bg-[var(--background)] text-[var(--text-primary)]"
      >
        <main className="mx-auto w-full min-w-0 px-5 py-6 sm:px-7 lg:px-8">
          <header className="mb-7 flex min-w-0 flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 space-y-2.5">
              <SkeletonBlock className="h-3 w-36" />
              <SkeletonBlock className="h-8 w-64 max-w-full" />
              <SkeletonBlock className="h-4 w-96 max-w-full" />
            </div>
            <SkeletonBlock className="h-11 w-full shrink-0 rounded-xl sm:w-40" />
          </header>

          <div className="mb-6 grid min-w-0 grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="flex min-h-[160px] min-w-0 flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-3">
                    <SkeletonBlock className="h-4 w-28" />
                    <SkeletonBlock className="h-9 w-20" />
                  </div>
                  <SkeletonBlock className="h-11 w-11 shrink-0 rounded-xl" />
                </div>
                <SkeletonBlock className="mt-3 h-3 w-36" />
              </div>
            ))}
          </div>

          <div className="mb-6 grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-2">
            <section className="min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <SkeletonBlock className="h-9 w-9 rounded-xl" />
                <SkeletonBlock className="h-5 w-44" />
              </div>
              <div className="flex h-52 items-end gap-3 pt-4">
                {[45, 70, 55, 85, 60, 90, 50, 75].map((height, i) => (
                  <div key={i} className="flex h-full flex-1 items-end">
                    <SkeletonBlock
                      className="w-full rounded-t-lg"
                      style={{ height: `${height}%` }}
                    />
                  </div>
                ))}
              </div>
              <div className="mt-3 flex justify-between gap-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <SkeletonBlock key={i} className="h-3 w-8" />
                ))}
              </div>
            </section>

            <section className="min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <SkeletonBlock className="h-9 w-9 rounded-xl" />
                <SkeletonBlock className="h-5 w-36" />
              </div>
              <div className="space-y-6">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div key={idx} className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <SkeletonBlock className="h-9 w-9 rounded-xl" />
                        <SkeletonBlock className="h-4 w-40" />
                      </div>
                      <SkeletonBlock className="h-4 w-10" />
                    </div>
                    <SkeletonBlock className="h-2 w-full rounded-full" />
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-2">
            <section className="min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <SkeletonBlock className="h-9 w-9 rounded-xl" />
                <SkeletonBlock className="h-5 w-32" />
              </div>
              <div className="flex flex-col items-center justify-center gap-8 py-2 sm:flex-row">
                <SkeletonBlock className="h-36 w-36 shrink-0 rounded-full" />
                <div className="w-full flex-1 space-y-4">
                  {Array.from({ length: 4 }).map((_, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <SkeletonBlock className="h-3 w-3 rounded-full" />
                        <SkeletonBlock className="h-4 w-28" />
                      </div>
                      <SkeletonBlock className="h-4 w-8" />
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <SkeletonBlock className="h-9 w-9 rounded-xl" />
                <SkeletonBlock className="h-5 w-32" />
              </div>
              <div className="space-y-5">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div key={idx} className="space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <SkeletonBlock className="h-9 w-9 rounded-full" />
                        <SkeletonBlock className="h-4 w-36" />
                      </div>
                      <SkeletonBlock className="h-3.5 w-20" />
                    </div>
                    <SkeletonBlock className="h-2 w-full rounded-full" />
                  </div>
                ))}
              </div>
              <SkeletonBlock className="mt-6 h-3 w-72 max-w-full" />
            </section>
          </div>
        </main>
      </div>
    );
  }

  return (
    <OwnerPageShell className="space-y-6">
      <SkeletonHeading />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-2">
          <SkeletonText width="w-44" height="h-4" />
          <SkeletonText width="w-64" height="h-3" />
        </div>
        <SkeletonBlock className="h-10 w-28 rounded-lg" />
      </div>
      <OwnerReportsSkeleton />
    </OwnerPageShell>
  );
};

export const AnalyticsSkeleton = ReportAnalyticsSkeleton;

// Billing page skeleton (matches Billing.jsx).
export const BillingSkeleton = () => (
  <OwnerPageShell className="space-y-6">
    <SkeletonHeading />

    <div className="flex justify-end">
      <SkeletonBlock className="h-10 w-28 rounded-lg" />
    </div>

    <div className="grid gap-6 lg:grid-cols-2">
      <OwnerCardShell className="space-y-5">
        <div className="flex items-center justify-between">
          <SkeletonBlock className="h-5 w-32" />
          <SkeletonBlock className="h-10 w-10 rounded-xl" />
        </div>
        <SkeletonBlock className="h-8 w-48" />
        <SkeletonBlock className="h-4 w-28" />
        <SkeletonBlock className="h-6 w-20 rounded-full" />
        <div className="space-y-3 border-t border-slate-100 pt-5 dark:border-slate-700">
          <SkeletonBlock className="h-4 w-56" />
          <SkeletonBlock className="h-4 w-60" />
          <SkeletonBlock className="h-4 w-44" />
        </div>
      </OwnerCardShell>

      <OwnerCardShell className="space-y-4">
        <div className="flex items-center justify-between">
          <SkeletonBlock className="h-5 w-40" />
          <SkeletonBlock className="h-6 w-6 rounded-md" />
        </div>
        <SkeletonBlock className="h-4 w-full" />
        <SkeletonBlock className="h-36 w-full rounded-xl" />
      </OwnerCardShell>
    </div>

    <OwnerCardShell className="space-y-5">
      <div className="space-y-2">
        <SkeletonBlock className="h-5 w-36" />
        <SkeletonBlock className="h-4 w-64" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div
            key={idx}
            className="space-y-4 rounded-xl border border-slate-200 p-5 dark:border-slate-700"
          >
            <SkeletonBlock className="h-5 w-28" />
            <SkeletonBlock className="h-7 w-24" />
            <SkeletonBlock className="h-4 w-36" />
            <SkeletonBlock className="h-10 w-full rounded-lg" />
          </div>
        ))}
      </div>
    </OwnerCardShell>
  </OwnerPageShell>
);

// Owner Members table row skeleton (matches Members.jsx).
export const OwnerMembersTableSkeleton = ({ rows = 5 }) => (
  <>
    {Array.from({ length: rows }).map((_, idx) => (
      <tr key={idx} className="border-t border-slate-100 dark:border-slate-700">
        <td className="px-5 py-4">
          <SkeletonBlock className="h-4 w-32" />
        </td>
        <td className="px-5 py-4">
          <SkeletonBlock className="h-4 w-44" />
        </td>
        <td className="px-5 py-4">
          <SkeletonBlock className="h-4 w-16" />
        </td>
        <td className="px-5 py-4">
          <SkeletonBlock className="h-6 w-16 rounded-full" />
        </td>
        <td className="px-5 py-4">
          <SkeletonBlock className="h-8 w-20 rounded-lg" />
        </td>
      </tr>
    ))}
  </>
);

// Permissions role cards skeleton (matches Permissions.jsx).
export const PermissionsSkeleton = () => (
  <OwnerPageShell className="space-y-6">
    <SkeletonHeading />

    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, idx) => (
        <OwnerCardShell key={idx} className="space-y-4">
          <div className="flex items-center justify-between">
            <SkeletonBlock className="h-11 w-11 rounded-xl" />
            <SkeletonBlock className="h-7 w-10 rounded-md" />
          </div>
          <SkeletonBlock className="h-5 w-24" />
          <SkeletonBlock className="h-4 w-full" />
          <SkeletonBlock className="h-3 w-28" />
        </OwnerCardShell>
      ))}
    </div>

    <OwnerCardShell className="space-y-5">
      <SkeletonBlock className="h-5 w-56" />
      <div className="grid gap-4 sm:grid-cols-2">
        <SkeletonBlock className="h-28 w-full rounded-xl" />
        <SkeletonBlock className="h-28 w-full rounded-xl" />
      </div>
    </OwnerCardShell>
  </OwnerPageShell>
);

// Team Members page skeleton (Directory table default; "cards" optional).
export const TeamMembersSkeleton = ({ variant = "directory" }) => {
  if (variant === "cards") {
    return (
      <div className="min-h-screen space-y-8 p-6">
        <div className="space-y-3">
          <SkeletonBlock className="h-10 w-64 rounded-lg" />
          <SkeletonBlock className="h-5 w-96 max-w-full rounded-md" />
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="flex min-h-96 flex-col items-center rounded-[28px] border border-slate-200 bg-white p-7 dark:border-slate-700 dark:bg-[#191a27]"
            >
              <SkeletonBlock className="mt-4 h-20 w-20 rounded-full" />
              <SkeletonBlock className="mt-6 h-6 w-32 rounded-md" />
              <SkeletonBlock className="mt-3 h-4 w-48 max-w-full rounded-md" />
              <div className="mt-auto w-full pt-10">
                <SkeletonBlock className="h-14 w-full rounded-2xl" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50 px-4 py-4 dark:bg-slate-950">
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="flex-1 p-5 md:p-7">
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="space-y-2">
              <SkeletonText width="w-44" height="h-7" />
              <SkeletonText width="w-64 max-w-full" height="h-4" />
            </div>
            <SkeletonBlock className="h-11 w-36 rounded-lg" />
          </div>

          <div className="mb-5 rounded-xl border border-purple-200/80 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div className="flex items-center gap-4">
                <SkeletonBlock className="h-11 w-11 shrink-0 rounded-full" />
                <div className="space-y-2">
                  <SkeletonText width="w-28" height="h-3" />
                  <SkeletonText width="w-40" height="h-4" />
                  <SkeletonText width="w-52 max-w-full" height="h-3" />
                </div>
              </div>
              <SkeletonBlock className="h-14 w-full rounded-lg md:w-64" />
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
              <div className="space-y-2">
                <SkeletonText width="w-32" height="h-4" />
                <SkeletonText width="w-24" height="h-3" />
              </div>
              <SkeletonBlock className="h-10 w-full rounded-lg sm:w-64" />
            </div>

            <div className="divide-y divide-gray-100 border-t border-gray-100 dark:divide-slate-800 dark:border-slate-800">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="grid grid-cols-1 items-center gap-4 px-5 py-4 md:grid-cols-[2.2fr_1fr_1fr_1.2fr_0.9fr_auto]"
                >
                  <div className="flex items-center gap-3">
                    <SkeletonBlock className="h-10 w-10 shrink-0 rounded-full" />
                    <div className="space-y-1.5">
                      <SkeletonText width="w-32" height="h-3.5" />
                      <SkeletonText width="w-44" height="h-3" />
                    </div>
                  </div>
                  <SkeletonText width="w-16" height="h-3.5" />
                  <SkeletonText width="w-16" height="h-3.5" />
                  <SkeletonBlock className="h-2 w-24 rounded-full" />
                  <SkeletonText width="w-16" height="h-3.5" />
                  <SkeletonBlock className="h-5 w-6 rounded-md" />
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

// Notifications page skeleton (supports owner feed items + legacy tab shell).
export const NotificationsSkeleton = ({ variant = "feed" }) => {
  if (variant === "tabs") {
    return (
      <div className="space-y-6 p-6">
        <SkeletonHeading />

        <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
          <div className="flex gap-6 border-b border-slate-200 px-6 py-4 dark:border-slate-700">
            <SkeletonBlock className="h-5 w-16" />
            <SkeletonBlock className="h-5 w-20" />
          </div>

          <div className="flex min-h-40 flex-col items-center justify-center gap-4 p-6">
            <SkeletonBlock className="h-9 w-9 rounded-full" />
            <SkeletonText width="w-52" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {Array.from({ length: 4 }).map((_, idx) => (
        <OwnerCardShell key={idx} className="flex items-start gap-4">
          <SkeletonBlock className="h-11 w-11 shrink-0 rounded-xl" />
          <div className="min-w-0 flex-1 space-y-2">
            <SkeletonBlock className="h-4 w-44" />
            <SkeletonBlock className="h-4 w-full" />
            <SkeletonBlock className="h-3 w-24" />
          </div>
        </OwnerCardShell>
      ))}
    </div>
  );
};

// Profile page skeleton.
export const ProfileSkeleton = () => (
  <div className="space-y-6 p-6">
    <div className="space-y-2">
      <SkeletonText width="w-40" height="h-7" />
      <SkeletonText width="w-80" height="h-4" />
    </div>

    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-[#202433]">
        <div className="flex flex-col items-center text-center">
          <SkeletonBlock className="h-24 w-24 rounded-full" />
          <div className="mt-4">
            <SkeletonBlock className="mx-auto h-6 w-32" />
          </div>
          <div className="mt-2">
            <SkeletonBlock className="mx-auto h-4 w-20" />
          </div>
          <div className="mt-7 flex w-full flex-col items-center gap-5">
            <SkeletonBlock className="h-4 w-52" />
            <SkeletonBlock className="h-4 w-40" />
            <SkeletonBlock className="h-4 w-44" />
          </div>
          <SkeletonBlock className="mt-7 h-11 w-full rounded-lg" />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2 dark:border-slate-700 dark:bg-[#202433]">
        <div className="space-y-2">
          <SkeletonBlock className="h-6 w-52" />
          <SkeletonBlock className="h-4 w-72" />
        </div>

        <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="space-y-2">
              <SkeletonBlock className="h-4 w-28" />
              <SkeletonBlock className="h-5 w-36" />
            </div>
          ))}
        </div>

        <div className="my-7 border-t border-slate-200 dark:border-slate-700" />

        <SkeletonBlock className="h-6 w-52" />

        <div className="mt-7 grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="space-y-2">
              <SkeletonBlock className="h-4 w-32" />
              <SkeletonBlock className="h-5 w-36" />
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

// Settings page skeleton ("organization" matches Settings_2.jsx; "team" & "preferences" preserved).
export const SettingsSkeleton = ({ variant = "organization" }) => {
  if (variant === "organization") {
    return (
      <OwnerPageShell className="space-y-6">
        <SkeletonHeading />
        <OwnerCardShell className="max-w-3xl space-y-5">
          <div className="flex items-center gap-3">
            <SkeletonBlock className="h-11 w-11 rounded-xl" />
            <div className="space-y-2">
              <SkeletonBlock className="h-5 w-40" />
              <SkeletonBlock className="h-4 w-60" />
            </div>
          </div>
          <SkeletonBlock className="h-12 w-full rounded-xl" />
          <SkeletonBlock className="h-28 w-full rounded-xl" />
          <SkeletonBlock className="h-12 w-full rounded-xl" />
          <div className="flex flex-wrap gap-3 pt-2">
            <SkeletonBlock className="h-11 w-36 rounded-xl" />
            <SkeletonBlock className="h-11 w-24 rounded-xl" />
            <SkeletonBlock className="h-11 w-24 rounded-xl" />
          </div>
        </OwnerCardShell>
      </OwnerPageShell>
    );
  }

  if (variant === "preferences") {
    return (
      <div className="space-y-6 p-6">
        <div className="flex items-center gap-3">
          <SkeletonBlock className="h-11 w-11 rounded-xl" />
          <div className="space-y-2">
            <SkeletonBlock className="h-7 w-32" />
            <SkeletonBlock className="h-4 w-64" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-[#202433]">
          <SkeletonBlock className="h-6 w-36" />
          <SkeletonBlock className="h-4 w-64" />

          <div className="mt-6 divide-y divide-slate-100 dark:divide-slate-700/70">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center justify-between gap-4 py-5"
              >
                <div className="space-y-2">
                  <SkeletonBlock className="h-5 w-36" />
                  <SkeletonBlock className="h-4 w-64" />
                </div>
                <SkeletonBlock className="h-6 w-11 shrink-0 rounded-full" />
              </div>
            ))}
          </div>

          <div className="mt-6 flex justify-end border-t border-slate-100 pt-5 dark:border-slate-700/70">
            <SkeletonBlock className="h-10 w-36 rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full w-full p-3 sm:p-5 lg:p-7">
      <div className="mb-6 space-y-2">
        <SkeletonText width="w-40" height="h-7" />
        <SkeletonText width="w-72 max-w-full" height="h-4" />
      </div>

      <div className="grid max-w-5xl grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-[180px_minmax(0,1fr)]">
        <div className="flex gap-2 overflow-x-auto lg:flex-col">
          {Array.from({ length: 5 }).map((_, idx) => (
            <SkeletonBlock
              key={idx}
              className="h-10 w-36 shrink-0 rounded-lg lg:w-full"
            />
          ))}
        </div>

        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <SkeletonBlock className="h-12 w-12 rounded-xl" />
            <div className="space-y-2">
              <SkeletonBlock className="h-4 w-32" />
              <SkeletonBlock className="h-3 w-56" />
            </div>
          </div>
          <SkeletonBlock className="h-11 w-full rounded-lg" />
          <SkeletonBlock className="h-24 w-full rounded-lg" />
          <div className="flex justify-end border-t border-slate-100 pt-4 dark:border-slate-800">
            <SkeletonBlock className="h-10 w-32 rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardSkeleton;