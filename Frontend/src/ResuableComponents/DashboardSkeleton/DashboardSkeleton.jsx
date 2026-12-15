
import {
  SkeletonText,
  SkeletonCard,
  SkeletonTable,
} from "../Skeleton";

// Reusable page heading.
const SkeletonHeading = () => (
  <div className="mb-6 space-y-2">
    <SkeletonText width="w-40" height="h-7" />
    <SkeletonText width="w-64" height="h-4" />
  </div>
);

// Reusable rounded placeholder block.
const SkeletonBlock = ({ className = "" }) => (
  <div
    className={`animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700 ${className}`}
  />
);

// Overview skeleton.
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

// My Tasks page skeleton.
export const TasksSkeleton = () => (
  <div className="space-y-6 p-6">
    <SkeletonHeading />

    <div className="flex flex-wrap justify-end gap-3">
      <SkeletonBlock className="h-10 w-24 rounded-full" />
      <SkeletonBlock className="h-10 w-24 rounded-full" />
    </div>

    <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
      <div className="flex flex-wrap gap-3 border-b border-slate-200 p-5 dark:border-slate-700">
        <SkeletonBlock className="h-11 min-w-48 flex-1" />
        <SkeletonBlock className="h-11 w-28" />
        <SkeletonBlock className="h-11 w-28" />
        <SkeletonBlock className="h-11 w-28" />
        <SkeletonBlock className="h-11 w-28" />
      </div>

      <div className="space-y-5 p-5">
        <div className="flex justify-between">
          <SkeletonText width="w-32" />
          <SkeletonText width="w-24" />
        </div>

        <div className="flex min-h-64 flex-col items-center justify-center gap-4">
          <SkeletonBlock className="h-10 w-10 rounded-lg" />
          <SkeletonText width="w-32" />
          <SkeletonText width="w-64" />
        </div>
      </div>
    </div>
  </div>
);

// Projects page skeleton.
export const ProjectsSkeleton = () => (
  <div className="min-h-screen space-y-6 bg-slate-50 p-6 dark:bg-[#171923]">
    <SkeletonHeading />

    {/* Project statistics */}
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }).map((_, index) => (
        <SkeletonCard key={index} />
      ))}
    </div>

    {/* Project cards */}
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-[#202433]"
        >
          <div className="flex items-center justify-between">
            <SkeletonBlock className="h-11 w-11 rounded-xl" />
            <SkeletonBlock className="h-6 w-24 rounded-full" />
          </div>

          <SkeletonText width="w-40" height="h-5" />
          <SkeletonText width="w-full" height="h-3" />
          <SkeletonText width="w-3/4" height="h-3" />

          <div className="space-y-2">
            <div className="flex justify-between">
              <SkeletonText width="w-20" height="h-3" />
              <SkeletonText width="w-10" height="h-3" />
            </div>
            <SkeletonBlock className="h-2 w-full rounded-full" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <SkeletonText width="w-20" height="h-5" />
            <SkeletonText width="w-20" height="h-5" />
          </div>

          <div className="flex justify-between">
            <SkeletonBlock className="h-8 w-24 rounded-full" />
            <SkeletonText width="w-24" height="h-4" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

// Activity page skeleton.
export const ActivitySkeleton = () => (
  <div className="space-y-6 p-6">
    <SkeletonHeading />

    <div className="rounded-2xl border border-slate-200 p-6 dark:border-slate-700">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-700">
        <div className="space-y-2">
          <SkeletonText width="w-44" height="h-5" />
          <SkeletonText width="w-52" />
        </div>

        <div className="flex flex-wrap gap-3">
          <SkeletonBlock className="h-10 w-40" />
          <SkeletonBlock className="h-10 w-32" />
          <SkeletonBlock className="h-10 w-24" />
        </div>
      </div>

      <div className="flex min-h-40 items-center justify-center">
        <SkeletonText width="w-36" />
      </div>
    </div>
  </div>
);

// Team Members page skeleton.
export const TeamMembersSkeleton = () => (
  <div className="space-y-6 p-6">
    <SkeletonHeading />

    <div className="flex flex-wrap gap-3">
      <SkeletonBlock className="h-10 min-w-48 flex-1" />
      <SkeletonBlock className="h-10 w-28" />
    </div>

    <div className="rounded-2xl border border-slate-200 p-5 dark:border-slate-700">
      <SkeletonTable rows={6} columns={4} />
    </div>
  </div>
);

// Notifications page skeleton.
export const NotificationsSkeleton = () => (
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

// Profile page skeleton.
export const ProfileSkeleton = () => (
  <div className="space-y-6 p-6">

    {/* Page Heading */}
    <div className="space-y-2">
      <SkeletonText width="w-40" height="h-7" />
      <SkeletonText width="w-80" height="h-4" />
    </div>

    {/* Profile Content */}
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

      {/* Left Profile Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col items-center text-center">

          <SkeletonBlock className="h-24 w-24 rounded-full" />

          <div className="mt-4">
            <SkeletonText width="w-32" height="h-6" />
          </div>

          <div className="mt-2">
            <SkeletonText width="w-20" height="h-4" />
          </div>

          <div className="mt-7 flex w-full flex-col items-center gap-5">
            <SkeletonText width="w-52" height="h-4" />
            <SkeletonText width="w-40" height="h-4" />
            <SkeletonText width="w-44" height="h-4" />
          </div>

          <SkeletonBlock className="mt-7 h-11 w-full rounded-lg" />
        </div>
      </div>

      {/* Right Information Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">

        {/* Personal Information */}
        <div className="space-y-2">
          <SkeletonText width="w-52" height="h-6" />
          <SkeletonText width="w-72" height="h-4" />
        </div>

        <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="space-y-2">
              <SkeletonText width="w-28" height="h-4" />
              <SkeletonText width="w-36" height="h-5" />
            </div>
          ))}
        </div>

        <div className="my-7 border-t border-slate-200" />

        {/* Account Information */}
        <SkeletonText width="w-52" height="h-6" />

        <div className="mt-7 grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="space-y-2">
              <SkeletonText width="w-32" height="h-4" />
              <SkeletonText width="w-36" height="h-5" />
            </div>
          ))}
        </div>

      </div>
    </div>
  </div>
);

// Settings page skeleton.
export const SettingsSkeleton = () => (
  <div className="space-y-6 p-6">

    {/* Page Heading */}
    <div className="flex items-center gap-3">
      <SkeletonBlock className="h-11 w-11 rounded-xl" />

      <div className="space-y-2">
        <SkeletonText width="w-32" height="h-7" />
        <SkeletonText width="w-64" height="h-4" />
      </div>
    </div>

    {/* Preferences Section */}
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <SkeletonText width="w-36" height="h-6" />
      <SkeletonText width="w-64" height="h-4" />

      <div className="mt-6 divide-y divide-slate-100">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="flex items-center justify-between gap-4 py-5"
          >
            <div className="space-y-2">
              <SkeletonText width="w-36" height="h-5" />
              <SkeletonText width="w-64" height="h-4" />
            </div>

            <SkeletonBlock className="h-6 w-11 shrink-0 rounded-full" />
          </div>
        ))}
      </div>

      <div className="mt-6 flex justify-end border-t border-slate-100 pt-5">
        <SkeletonBlock className="h-10 w-36 rounded-lg" />
      </div>
    </div>
  </div>
);

export default DashboardSkeleton;
