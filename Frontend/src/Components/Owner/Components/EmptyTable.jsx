
import { Inbox } from "lucide-react";

const EmptyTable = ({ message = "No records found." }) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white py-12 text-center">
      <Inbox
        size={36}
        className="mx-auto text-slate-300"
      />

      <p className="mt-3 text-sm text-slate-500">
        {message}
      </p>
    </div>
  );
};

export default EmptyTable;
