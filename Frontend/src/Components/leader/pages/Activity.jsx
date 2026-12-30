import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  CheckCircle,
  ClipboardList,
  Users,
  FolderKanban,
  Clock,
  AlertCircle,
  Filter,
  RefreshCw,
} from "lucide-react";

import { ApiCall } from "../../../Api/ApiCall";

const LOADING_DURATION = 1000;

// Activity Icon
const ActivityIcon = ({ type }) => {
  const icons = {
    task: <ClipboardList size={16} />,
    project: <FolderKanban size={16} />,
    member: <Users size={16} />,
    completed: <CheckCircle size={16} />,
    default: <Clock size={16} />,
  };

  return (
    <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-4 border-[var(--surface)] bg-purple-50 text-violet-600 sm:h-9 sm:w-9">
      {icons[type] || icons.default}
    </div>
  );
};

// Skeleton Block (stronger dark-mode contrast for visible shimmer)
const SkeletonBlock = ({ className = "" }) => (
  <div
    aria-hidden="true"
    className={`animate-pulse rounded-lg bg-slate-200/90 dark:bg-slate-600/75 ${className}`}
  />
);

// Activity Timeline Skeleton
const ActivityTimelineSkeleton = () => (
  <div
    aria-busy="true"
    aria-label="Loading activity timeline"
    className="space-y-6"
  >
    {[
      { label: "Today", count: 3 },
      { label: "Yesterday", count: 2 },
    ].map((group) => (
      <div key={group.label} className="mb-6 last:mb-0">
        <SkeletonBlock className="mb-4 h-3 w-20 rounded" />

        <div className="relative">
          <div className="absolute bottom-0 left-4 top-4 w-px bg-[var(--border)]" />

          {Array.from({ length: group.count }).map((_, idx) => (
            <div
              key={idx}
              className="relative flex items-start gap-3 pb-7 last:pb-2 sm:gap-4 sm:pb-8"
            >
              <SkeletonBlock className="relative z-10 h-8 w-8 shrink-0 rounded-full border-4 border-[var(--surface)] sm:h-9 sm:w-9" />

              <div className="min-w-0 flex-1 space-y-2 pt-1">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <SkeletonBlock className="h-4 w-64 max-w-full" />
                  <SkeletonBlock className="h-3 w-20 shrink-0" />
                </div>
                <SkeletonBlock className="h-3 w-40" />
                <SkeletonBlock className="h-3 w-28" />
              </div>
            </div>
          ))}
        </div>
      </div>
    ))}
  </div>
);

// Group Activities By Date
const getGroup = (date) => {
  const activityDate = new Date(date);

  if (Number.isNaN(activityDate.getTime())) return "Earlier";

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (activityDate >= today) return "Today";
  if (activityDate >= yesterday) return "Yesterday";

  return "Earlier";
};

// Format Activity Time
const formatTime = (date) => {
  const activityDate = new Date(date);

  if (Number.isNaN(activityDate.getTime())) return "Unknown date";

  const diff = Math.max(
    0,
    Math.floor((Date.now() - activityDate.getTime()) / 1000)
  );

  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff / 60)} minutes ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;

  return activityDate.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
};

// Get Activity Type
const getActivityType = (activity) => {
  const action = activity.action?.toLowerCase() || "";

  if (
    activity.entityType === "task" &&
    ["completed", "complete", "task_completed"].includes(action)
  ) {
    return "completed";
  }

  return activity.entityType || "default";
};

// Leader Activity Component
const Activity = () => {
  // Organization ID from LeaderLayout
  const outletData = useOutletContext() || {};
  const { orgId } = outletData;

  const [activities, setActivities] = useState([]);
  const [filter, setFilter] = useState("All activity");
  const [showFilter, setShowFilter] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadingTimeoutRef = useRef(null);
  const requestIdRef = useRef(0);

  useEffect(() => {
    return () => {
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
    };
  }, []);

  // Fetch Activities
  const fetchActivities = useCallback(
    async ({ isRefresh = false } = {}) => {
      const currentRequestId = ++requestIdRef.current;

      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
        loadingTimeoutRef.current = null;
      }

      if (!orgId) {
        setActivities([]);
        setError("Organization ID is missing from LeaderLayout.");
        setLoading(false);
        setRefreshing(false);
        return;
      }

      const startTime = Date.now();

      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }
        setError("");

        const response = await ApiCall.get(
          `/organizations/${orgId}/activities`,
          {
            params: {
              page: 1,
              limit: 50,
            },
          }
        );

        if (currentRequestId !== requestIdRef.current) return;

        const responseData = response?.data;

        const activityList = Array.isArray(responseData?.data)
          ? responseData.data
          : Array.isArray(responseData?.activities)
            ? responseData.activities
            : [];

        setActivities(activityList);
      } catch (err) {
        if (currentRequestId !== requestIdRef.current) return;

        console.error(
          "Leader activity fetch error:",
          err?.response?.data || err
        );

        setError(
          err?.response?.data?.message ||
            "Failed to load organization activities."
        );
      } finally {
        if (currentRequestId !== requestIdRef.current) return;

        setRefreshing(false);

        if (!isRefresh) {
          const elapsedTime = Date.now() - startTime;
          const remainingTime = Math.max(0, LOADING_DURATION - elapsedTime);

          loadingTimeoutRef.current = setTimeout(() => {
            setLoading(false);
            loadingTimeoutRef.current = null;
          }, remainingTime);
        } else {
          setLoading(false);
        }
      }
    },
    [orgId]
  );

  // Load Activities
  useEffect(() => {
    fetchActivities({ isRefresh: false });
  }, [fetchActivities]);

  // Filter Activities
  const filteredActivities = useMemo(() => {
    return activities.filter((activity) => {
      if (filter === "All activity") return true;
      if (filter === "Tasks") return activity.entityType === "task";
      if (filter === "Projects") return activity.entityType === "project";
      if (filter === "Members") return activity.entityType === "member";

      return true;
    });
  }, [activities, filter]);

  // Group Activities
  const groupedActivities = useMemo(() => {
    const groups = ["Today", "Yesterday", "Earlier"];

    return groups.map((group) => ({
      name: group,
      activities: filteredActivities.filter(
        (activity) => getGroup(activity.createdAt) === group
      ),
    }));
  }, [filteredActivities]);

  return (
    <div className="min-h-full w-full overflow-x-hidden bg-[var(--background)] px-4 py-4">
      <main className="w-full p-4 sm:p-5 md:p-6 lg:p-7">
        {/* Header */}
        <div className="mb-6 flex flex-col gap-4 sm:mb-7 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-xl font-semibold text-[var(--text-primary)] sm:text-2xl">
              Activity
            </h1>

            <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              A chronological history of work happening in your organization.
            </p>
          </div>

          {/* Filter & Refresh */}
          <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:shrink-0">
            <button
              type="button"
              onClick={() => fetchActivities({ isRefresh: true })}
              disabled={loading || refreshing}
              className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-xs font-medium text-[var(--text-primary)] transition hover:bg-[var(--surface-secondary)] disabled:cursor-not-allowed disabled:opacity-50"
              title="Refresh activities"
            >
              <RefreshCw
                size={14}
                className={loading || refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <div className="relative flex-1 sm:flex-initial">
              <button
                type="button"
                disabled={loading}
                onClick={() => setShowFilter((prev) => !prev)}
                className="flex w-full items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-xs font-medium text-[var(--text-primary)] transition hover:bg-[var(--surface-secondary)] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:justify-center"
              >
                <span className="flex items-center gap-2">
                  <Filter size={14} />
                  {filter}
                </span>

                <span className="text-[var(--text-muted)]">⌄</span>
              </button>

              {showFilter && !loading && (
                <div className="absolute right-0 top-12 z-30 w-full min-w-44 rounded-lg border border-[var(--border)] bg-[var(--surface)] py-2 shadow-lg sm:w-44">
                  {["All activity", "Tasks", "Projects", "Members"].map(
                    (item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => {
                          setFilter(item);
                          setShowFilter(false);
                        }}
                        className={`w-full px-4 py-3 text-left text-xs transition hover:bg-violet-500/10 ${
                          filter === item
                            ? "bg-violet-500/15 font-semibold text-violet-600 dark:text-violet-300"
                            : "text-[var(--text-secondary)]"
                        }`}
                      >
                        {item}
                      </button>
                    )
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Activity Timeline */}
        <div className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 md:p-7">
          {/* Loading */}
          {loading && <ActivityTimelineSkeleton />}

          {/* Error */}
          {!loading && error && (
            <div className="py-12 text-center">
              <AlertCircle
                className="mx-auto mb-3 text-red-500"
                size={28}
              />

              <p className="wrap-break-word text-sm text-red-500">
                {error}
              </p>

              <button
                type="button"
                onClick={() => fetchActivities({ isRefresh: true })}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-medium text-white transition hover:bg-violet-700"
              >
                <RefreshCw size={14} />
                Try Again
              </button>
            </div>
          )}

          {/* Activities */}
          {!loading &&
            !error &&
            groupedActivities.map(({ name, activities: groupActivities }) => {
              if (!groupActivities.length) return null;

              return (
                <div key={name} className="mb-6 last:mb-0">
                  {/* Group Heading */}
                  <h3 className="mb-4 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    {name}
                  </h3>

                  <div className="relative">
                    {/* Timeline Line */}
                    <div className="absolute bottom-0 left-4 top-4 w-px bg-[var(--border)]" />

                    {/* Activity Items */}
                    {groupActivities.map((activity) => {
                      const type = getActivityType(activity);

                      return (
                        <div
                          key={activity._id}
                          className="relative flex items-start gap-3 pb-7 last:pb-2 sm:gap-4 sm:pb-8"
                        >
                          {/* Icon */}
                          <ActivityIcon type={type} />

                          <div className="min-w-0 flex-1 pt-1">
                            {/* Activity Title and Time */}
                            <div className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                              <h4 className="min-w-0 wrap-break-word text-xs font-semibold leading-relaxed text-[var(--text-primary)] sm:text-sm">
                                {activity.summary ||
                                  `${activity.actor?.name || "Someone"} performed ${
                                    activity.action || "an action"
                                  }`}
                              </h4>

                              <span className="shrink-0 text-[10px] text-[var(--text-muted)] sm:pt-0.5">
                                {formatTime(activity.createdAt)}
                              </span>
                            </div>

                            {/* Project or Task Name */}
                            <p className="mt-2 wrap-break-word text-[10px] leading-relaxed text-[var(--text-muted)] sm:text-xs">
                              {activity.project?.name ||
                                activity.task?.title ||
                                activity.entityType}
                            </p>

                            {/* Activity User */}
                            <p className="mt-1 wrap-break-word text-[10px] text-[var(--text-muted)] sm:text-xs">
                              By {activity.actor?.name || "Unknown user"}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}

          {/* Empty State */}
          {!loading && !error && filteredActivities.length === 0 && (
            <div className="py-16 text-center">
              <Clock
                className="mx-auto mb-3 text-[var(--text-muted)]"
                size={32}
              />

              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                No activities found
              </h3>

              <p className="mt-2 text-xs text-[var(--text-muted)]">
                There are no activities in this category yet.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Activity;