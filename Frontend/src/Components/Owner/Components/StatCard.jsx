
const StatCard = ({ title, value, change, icon: Icon }) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        {Icon && (
          <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
            <Icon size={21} />
          </div>
        )}
      </div>

      <h2 className="mt-4 text-3xl font-bold text-slate-900">
        {value}
      </h2>

      {change && (
        <p className="mt-2 text-xs font-medium text-green-600">
          {change}
        </p>
      )}
    </div>
  );
};

export default StatCard;
