
/* =====================================
   1. Skeleton Text
===================================== */

export const SkeletonText = ({
  width = "w-32",
  height = "h-4",
  className = "",
}) => {
  return (
    <div
      className={`${width} ${height} rounded bg-slate-200 animate-pulse ${className}`}
    />
  );
};


/* =====================================
   2. Skeleton Circle
===================================== */

export const SkeletonCircle = ({
  size = "h-10 w-10",
  className = "",
}) => {
  return (
    <div
      className={`${size} rounded-full bg-slate-200 animate-pulse ${className}`}
    />
  );
};


/* =====================================
   3. Skeleton Card
===================================== */

export const SkeletonCard = ({
  className = "",
}) => {
  return (
    <div
      className={`rounded-xl border border-slate-200 bg-white p-5 space-y-4 animate-pulse ${className}`}
    >
      <div className="h-10 w-10 rounded-lg bg-slate-200" />

      <div className="h-4 w-24 rounded bg-slate-200" />

      <div className="h-7 w-16 rounded bg-slate-200" />

      <div className="h-3 w-28 rounded bg-slate-200" />
    </div>
  );
};


/* =====================================
   4. Skeleton Button
===================================== */

export const SkeletonButton = ({
  width = "w-28",
}) => {
  return (
    <div
      className={`${width} h-10 rounded-lg bg-slate-200 animate-pulse`}
    />
  );
};


/* =====================================
   5. Skeleton Avatar
===================================== */

// Displays a loading placeholder for a user's avatar and name.
export const SkeletonAvatar = () => {
  return (
    <div className="flex items-center gap-3">

      <SkeletonCircle size="h-12 w-12" />

      <div className="space-y-2">
        <SkeletonText width="w-28" />
        <SkeletonText width="w-20" height="h-3" />
      </div>

    </div>
  );
};

/* =====================================
   6. Skeleton Table
===================================== */

export const SkeletonTable = ({
  rows = 5,
  columns = 4,
}) => {
  return (
    <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white">

      {/* Table Header */}
      <div
        className="grid gap-4 border-b border-slate-200 bg-slate-50 p-4"
        style={{
          gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        }}
      >
        {Array.from({ length: columns }).map((_, index) => (
          <SkeletonText
            key={index}
            width="w-20"
            height="h-4"
          />
        ))}
      </div>

      {/* Table Rows */}
      <div className="divide-y divide-slate-100">

        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div
            key={rowIndex}
            className="grid gap-4 p-4"
            style={{
              gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
            }}
          >
            {Array.from({ length: columns }).map((_, colIndex) => (
              <SkeletonText
                key={colIndex}
                width="w-full"
                height="h-4"
              />
            ))}
          </div>
        ))}

      </div>

    </div>
  );
};


/* =====================================
   7. Skeleton List
===================================== */

export const SkeletonList = ({
  items = 5,
}) => {
  return (
    <div className="space-y-4">

      {Array.from({ length: items }).map((_, index) => (
        <div
          key={index}
          className="flex items-center gap-4 rounded-lg border border-slate-100 bg-white p-4"
        >
          <SkeletonCircle />

          <div className="flex-1 space-y-2">
            <SkeletonText width="w-1/2" />
            <SkeletonText width="w-3/4" height="h-3" />
          </div>

          <SkeletonButton width="w-16" />
        </div>
      ))}

    </div>
  );
};


/* =====================================
   8. Skeleton Image
===================================== */

export const SkeletonImage = ({
  height = "h-40",
  className = "",
}) => {
  return (
    <div
      className={`${height} w-full rounded-xl bg-slate-200 animate-pulse ${className}`}
    />
  );
};
