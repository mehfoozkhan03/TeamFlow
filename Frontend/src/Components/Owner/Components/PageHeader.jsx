import { Plus } from "lucide-react";

const PageHeader = ({
  title,
  description,
  action,
  onAction,
  loading = false,
  isDark,
}) => {
  const skeletonBar =
    isDark === true
      ? "bg-slate-600/80"
      : isDark === false
        ? "bg-slate-200/90"
        : "bg-slate-200/90 dark:bg-slate-600/80";

  if (loading) {
    return (
      <div
        aria-busy="true"
        aria-label="Loading page header"
        className="mb-7 flex flex-wrap items-center justify-between gap-4"
      >
        <div className="min-w-0 space-y-2">
          <div className={`h-8 w-44 animate-pulse rounded-lg ${skeletonBar}`} />
          <div
            className={`h-4 w-72 max-w-full animate-pulse rounded ${skeletonBar}`}
          />
        </div>

        {action && (
          <div
            className={`h-11 w-36 shrink-0 animate-pulse rounded-xl ${skeletonBar}`}
          />
        )}
      </div>
    );
  }

  return (
    <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          {title}
        </h1>

        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {description}
        </p>
      </div>

      {action && (
        <button
          type="button"
          onClick={onAction}
          className="flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-purple-700"
        >
          <Plus size={17} />
          {action}
        </button>
      )}
    </div>
  );
};

export default PageHeader;