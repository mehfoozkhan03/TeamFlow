
import { useEffect, useState } from "react";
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

import PageHeader from "../Components/PageHeader";
import { getOwnerActivities } from "../../../Services/OwnerServices";

export const Activity = () => {
  const { organizationId } = useOutletContext();

  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch organization activities
  const fetchActivities = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getOwnerActivities(organizationId);

      setActivities(response?.data || []);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to fetch organization activities"
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch activities when organization ID changes
  useEffect(() => {
    if (organizationId) {
      fetchActivities();
    }
  }, [organizationId]);

  // Select icon based on activity type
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
      action.includes("member")
    ) {
      return Users;
    }

    if (entityType === "comment" || action.includes("comment")) {
      return MessageSquare;
    }

    if (
      entityType === "organization" ||
      action.includes("setting")
    ) {
      return Settings;
    }

    if (entityType === "subscription") {
      return Bell;
    }

    return ActivityIcon;
  };

  // Format activity date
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

  return (
    <div className="px-4 py-4">
      <PageHeader
        title="Activity"
        description="Track important actions across your organization."
      />

      {/* Refresh */}
      <div className="mb-5 flex justify-end">
        <button
          onClick={fetchActivities}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Activity List */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        {loading ? (
          <div className="py-10 text-center text-sm text-slate-500">
            Loading activities...
          </div>
        ) : activities.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500">
            No activities found for this organization.
          </div>
        ) : (
          <div className="space-y-7">
            {activities.map((item) => {
              const Icon = getActivityIcon(item);

              return (
                <div
                  key={item._id}
                  className="flex gap-4"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-purple-50 text-purple-600">
                    <Icon size={20} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-800">
                      {item.summary || "Organization activity"}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {item.actor?.name || "System"}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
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
