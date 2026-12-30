import { useCallback, useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";

import {
  Activity as ActivityIcon,
  FolderKanban,
  CheckCircle,
  Users,
  MessageSquare,
  Settings,
  RefreshCw,
  Bell,
} from "lucide-react";

import { useTheme } from "../../../Context/ThemeContext";

import PageHeader from "../Components/PageHeader";

import { getOwnerActivities } from "../../../Services/OwnerServices";

const LOADING_DURATION = 1000;

const ActivitySkeleton = ({ isDark }) => {
  const bar = isDark ? "bg-slate-700/80" : "bg-slate-200/80";

  return (
    <div className="space-y-7">
      {[0, 1, 2, 3, 4].map((row) => (
        <div key={row} className="flex gap-4">
          <div className={`h-11 w-11 shrink-0 animate-pulse rounded-full ${bar}`} />
          <div className="min-w-0 flex-1 space-y-2">
            <div className={`h-4 w-3/4 animate-pulse rounded ${bar}`} />
            <div className={`h-3 w-36 animate-pulse rounded ${bar}`} />
            <div className={`h-3 w-28 animate-pulse rounded ${bar}`} />
          </div>
        </div>
      ))}
    </div>
  );
};

export const Activity = () => {
  const { organizationId } = useOutletContext();
  const { theme } = useTheme();

  const isDark = theme === "dark";

  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadingTimeoutRef = useRef(null);

  // ================= THEME STYLES =================

  const pageStyle = isDark
    ? "bg-[#171923] text-slate-100"
    : "bg-[#f7f8fc] text-slate-900";

  const cardStyle = isDark
    ? "border-slate-700 bg-[#202433]"
    : "border-slate-200 bg-white";

  const headingStyle = isDark
    ? "text-slate-100"
    : "text-slate-800";

  const descriptionStyle = isDark
    ? "text-slate-400"
    : "text-slate-500";

  const mutedStyle = isDark
    ? "text-slate-500"
    : "text-slate-400";

  useEffect(() => {
    return () => {
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
    };
  }, []);

  // ================= FETCH ACTIVITIES =================

  const fetchActivities = useCallback(
    async ({ isRefresh = false } = {}) => {
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
        loadingTimeoutRef.current = null;
      }

      if (!organizationId) {
        setActivities([]);
        setError("Organization ID is missing.");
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

        const response = await getOwnerActivities(organizationId);

        console.log("Organization Activities:", response);

        const activityList = Array.isArray(response)
          ? response
          : Array.isArray(response?.activities)
            ? response.activities
            : Array.isArray(response?.data?.activities)
              ? response.data.activities
              : Array.isArray(response?.data)
                ? response.data
                : [];

        setActivities(activityList);
      } catch (err) {
        console.error("Fetch Activities Error:", err);

        setError(
          err?.response?.data?.message ||
            err?.response?.data?.msg ||
            err?.message ||
            "Unable to fetch organization activities."
        );

        setActivities([]);
      } finally {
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
    [organizationId]
  );

  // ================= INITIAL FETCH =================

  useEffect(() => {
    fetchActivities({ isRefresh: false });
  }, [fetchActivities]);

  // ================= ACTIVITY ICON =================

  const getActivityIcon = (activity) => {
    const action = activity.action?.toLowerCase() || "";
    const entityType = activity.entityType?.toLowerCase() || "";

    if (entityType === "project" || action.includes("project")) {
      return FolderKanban;
    }

    if (entityType === "task" || action.includes("task")) {
      return CheckCircle;
    }

    if (
      entityType === "member" ||
      entityType === "invitation" ||
      action.includes("member") ||
      action.includes("invitation")
    ) {
      return Users;
    }

    if (entityType === "comment" || action.includes("comment")) {
      return MessageSquare;
    }

    if (entityType === "organization" || action.includes("setting")) {
      return Settings;
    }

    if (entityType === "subscription") {
      return Bell;
    }

    return ActivityIcon;
  };

  // ================= ACTIVITY DATE =================

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const activityDate = new Date(date);

    if (Number.isNaN(activityDate.getTime())) {
      return "Date unavailable";
    }

    return activityDate.toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // ================= UI =================

  return (
    <div
      className={`min-h-screen px-4 py-4 transition-colors duration-300 ${pageStyle}`}
    >
      {/* PAGE HEADER */}

      <PageHeader
        title="Activity"
        description="Track important actions across your organization."
        loading={loading}
      />

      {/* REFRESH BUTTON */}

      <div className="mb-5 flex justify-end">
        <button
          type="button"
          onClick={() => fetchActivities({ isRefresh: true })}
          disabled={loading || refreshing}
          className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
            isDark
              ? "border-slate-700 bg-[#202433] text-slate-300 hover:bg-slate-700"
              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          }`}
        >
          <RefreshCw
            size={16}
            className={loading || refreshing ? "animate-spin" : ""}
          />

          Refresh
        </button>
      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div
          className={`mb-5 flex items-center justify-between gap-3 rounded-xl border p-4 text-sm ${
            isDark
              ? "border-red-900/60 bg-red-950/40 text-red-300"
              : "border-red-200 bg-red-50 text-red-600"
          }`}
        >
          <span>{error}</span>

          <button
            type="button"
            onClick={() => fetchActivities({ isRefresh: true })}
            className="shrink-0 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* ACTIVITY LIST */}

      <div
        className={`rounded-2xl border p-5 shadow-sm transition-colors duration-300 sm:p-6 ${cardStyle}`}
      >
        {loading ? (
          <ActivitySkeleton isDark={isDark} />
        ) : activities.length === 0 ? (
          /* EMPTY STATE */

          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div
              className={`mb-4 flex h-14 w-14 items-center justify-center rounded-full ${
                isDark
                  ? "bg-purple-500/15 text-purple-400"
                  : "bg-purple-50 text-purple-600"
              }`}
            >
              <ActivityIcon size={26} />
            </div>

            <h3 className={`font-semibold ${headingStyle}`}>
              No activities found
            </h3>

            <p className={`mt-2 text-sm ${descriptionStyle}`}>
              No activities found for this organization.
            </p>
          </div>
        ) : (
          /* ACTIVITY ITEMS */

          <div className="space-y-7">
            {activities.map((item) => {
              const Icon = getActivityIcon(item);

              return (
                <div key={item._id} className="flex gap-4">
                  {/* Activity Icon */}

                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                      isDark
                        ? "bg-purple-500/15 text-purple-400"
                        : "bg-purple-50 text-purple-600"
                    }`}
                  >
                    <Icon size={20} />
                  </div>

                  {/* Activity Information */}

                  <div className="min-w-0 flex-1">
                    <p
                      className={`break-words text-sm font-semibold ${headingStyle}`}
                    >
                      {item.summary || "Organization activity"}
                    </p>

                    <p className={`mt-1 text-xs ${descriptionStyle}`}>
                      {item.actor?.name || "System"}
                    </p>

                    <p className={`mt-1 text-xs ${mutedStyle}`}>
                      {formatDate(item.createdAt)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};