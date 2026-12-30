
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Activity as ActivityIcon,
  CheckCircle2,
  ClipboardList,
  FolderPlus,
  MessageSquare,
  Search,
  UserPlus,
  RefreshCw,
} from "lucide-react";

import { getMemberActivities } from "../../../Services/MemberServices";
import { ActivitySkeleton } from "../../../ResuableComponents/DashboardSkeleton/DashboardSkeleton";

const icons = {
  completed: CheckCircle2,
  task: ClipboardList,
  updated: ActivityIcon,
  comment: MessageSquare,
  project: FolderPlus,
  member: UserPlus,
};

const getActivityType = (activity) => {
  const value = String(
    activity.type || activity.action || activity.eventType || ""
  ).toLowerCase();

  if (value.includes("complet")) return "completed";
  if (value.includes("assign") || value.includes("task")) return "task";
  if (value.includes("comment")) return "comment";
  if (value.includes("project")) return "project";
  if (value.includes("member") || value.includes("join")) return "member";
  if (value.includes("updat") || value.includes("status")) return "updated";

  return "updated";
};

const getRelativeTime = (date) => {
  if (!date) return "";

  const timestamp = new Date(date).getTime();

  if (Number.isNaN(timestamp)) return "";

  const seconds = Math.floor((Date.now() - timestamp) / 1000);

  if (seconds < 60) return "Just now";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;

  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";

  if (days < 7) return `${days} days ago`;

  return new Date(date).toLocaleDateString();
};

const getActivityPerson = (activity) => {
  const actor = activity.actor || activity.user || activity.createdBy;

  if (typeof actor === "string") return "Team Member";

  return (
    actor?.name ||
    actor?.fullName ||
    actor?.username ||
    actor?.email ||
    "Team Member"
  );
};

const getActivitySubject = (activity) => {
  return (
    activity.subject ||
    activity.resourceName ||
    activity.metadata?.title ||
    activity.task?.title ||
    activity.project?.name ||
    activity.entity?.name ||
    activity.entity?.title ||
    "an item"
  );
};

const getActivityDetail = (activity) => {
  return (
    activity.detail ||
    activity.description ||
    activity.metadata?.description ||
    activity.metadata?.status ||
    activity.message ||
    ""
  );
};

const getActivityAction = (activity) => {
  return (
    activity.description ||
    activity.action ||
    activity.message ||
    "performed an action on"
  );
};

export const Activity = () => {
  const { organizationId } = useOutletContext() || {};

  const [activities, setActivities] = useState([]);
  const [filter, setFilter] = useState("All activity");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const LOADING_DURATION = 1000;

  const fetchActivities = useCallback(async () => {
  if (!organizationId) {
    setActivities([]);
    setLoading(false);
    return;
  }

  const startTime = Date.now();

  try {
    setLoading(true);
    setError("");

    const response = await getMemberActivities(organizationId);

    const activityData = response?.data;

    setActivities(
      Array.isArray(activityData) ? activityData : []
    );
  } catch (err) {
    console.error("Failed to fetch activities:", err);

    setError(
      err.response?.data?.message || "Failed to load team activities."
    );
  } finally {
    const elapsedTime = Date.now() - startTime;

    const remainingTime = Math.max(
      0,
      LOADING_DURATION - elapsedTime
    );

    setTimeout(() => {
      setLoading(false);
    }, remainingTime);
  }
}, [organizationId]);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  const filteredActivities = useMemo(() => {
    return activities.filter((activity) => {
      const type = getActivityType(activity);

      const matchesFilter =
        filter === "All activity" || type === filter;

      const searchableText = [
        getActivityPerson(activity),
        getActivitySubject(activity),
        getActivityDetail(activity),
        getActivityAction(activity),
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchableText.includes(
        search.toLowerCase()
      );

      return matchesFilter && matchesSearch;
    });
  }, [activities, filter, search]);

  if (loading) return <ActivitySkeleton />;

  return (
    <div className="min-h-screen bg-[#f7f8fc]">
      <main className="p-[30px] max-md:p-4">
        <h1 className="text-[30px] font-medium text-slate-900">
          Team Activity
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          See the latest updates and actions from your team.
        </p>

        <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Recent Team Activity
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Latest updates from your team.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <div className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-slate-400">
                <Search size={16} />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search activity..."
                  className="w-36 text-xs outline-none"
                />
              </div>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-600 outline-none"
              >
                <option value="All activity">All activity</option>
                <option value="completed">Completed</option>
                <option value="task">Task assigned</option>
                <option value="updated">Status updated</option>
                <option value="comment">Comments</option>
                <option value="project">Projects</option>
                <option value="member">Members</option>
              </select>

              <button
                onClick={fetchActivities}
                disabled={loading}
                className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                <RefreshCw
                  size={14}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>
          </div>

          <div className="mt-6 space-y-6">
            {loading ? (
              <div className="py-12 text-center text-sm text-slate-400">
                Loading activities...
              </div>
            ) : error ? (
              <div className="py-10 text-center">
                <p className="text-sm text-red-500">{error}</p>

                <button
                  onClick={fetchActivities}
                  className="mt-3 text-sm font-medium text-violet-600"
                >
                  Try again
                </button>
              </div>
            ) : filteredActivities.length > 0 ? (
              filteredActivities.map((activity, index) => {
                const type = getActivityType(activity);
                const Icon = icons[type] || ActivityIcon;

                return (
                  <div
                    key={activity._id || activity.id || index}
                    className="relative flex gap-4"
                  >
                    {index !== filteredActivities.length - 1 && (
                      <span className="absolute left-[17px] top-10 h-[calc(100%+12px)] w-px bg-slate-200" />
                    )}

                    <span className="z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-violet-50 text-violet-600">
                      <Icon size={17} />
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="text-xs leading-5 text-slate-600">
                        <b className="text-slate-800">
                          {getActivityPerson(activity)}
                        </b>{" "}
                        {getActivityAction(activity)}{" "}
                        <b className="text-violet-700">
                          {getActivitySubject(activity)}
                        </b>
                      </p>

                      <p className="mt-2 text-[10px] text-slate-400">
                        {getActivityDetail(activity)}
                      </p>
                    </div>

                    <span className="whitespace-nowrap pt-1 text-[10px] text-slate-400">
                      {getRelativeTime(activity.createdAt)}
                    </span>
                  </div>
                );
              })
            ) : (
              <p className="py-10 text-center text-sm text-slate-400">
                No activity found.
              </p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};
