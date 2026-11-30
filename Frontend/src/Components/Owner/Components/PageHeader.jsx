
import { Plus } from "lucide-react";

const PageHeader = ({ title, description, action, onAction }) => {
  return (
    <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {title}
        </h1>

        <p className="mt-1 text-sm text-slate-500">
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
