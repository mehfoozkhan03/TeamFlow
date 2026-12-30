const StatCard = ({
  title,
  value,
  change,
  icon: Icon,
  loading = false,
  isDark,
}) => {
  const bar =
    isDark === true
      ? "bg-slate-600/80"
      : isDark === false
        ? "bg-slate-200/90"
        : "bg-slate-200/90 dark:bg-slate-600/80";

  if (loading) {
    return (
      <div
        aria-busy="true"
        aria-label={`Loading ${title || "stat"}`}
        className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-[#202433]"
      >
        <div className="flex items-center justify-between gap-3">
          <div className={`h-4 w-24 animate-pulse rounded ${bar}`} />

          {Icon && (
            <div
              className={`h-11 w-11 shrink-0 animate-pulse rounded-xl ${bar}`}
            />
          )}
        </div>

        <div className={`mt-4 h-9 w-20 animate-pulse rounded-lg ${bar}`} />

        {change && (
          <div className={`mt-2.5 h-3.5 w-28 animate-pulse rounded ${bar}`} />
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-[#202433]">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
          {title}
        </p>

        {Icon && (
          <div className="rounded-xl bg-purple-50 p-3 text-purple-600 dark:bg-purple-500/15 dark:text-purple-400">
            <Icon size={21} />
          </div>
        )}
      </div>

      <h2 className="mt-4 text-3xl font-bold text-slate-900 dark:text-slate-100">
        {value}
      </h2>

      {change && (
        <p className="mt-2 text-xs font-medium text-green-600 dark:text-green-400">
          {change}
        </p>
      )}
    </div>
  );
};

export default StatCard;