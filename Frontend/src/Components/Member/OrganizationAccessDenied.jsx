
import { useNavigate } from "react-router-dom";
import {
  ShieldAlert,
  LogOut,
  Building2,
} from "lucide-react";

export const OrganizationAccessDenied = () => {
  const navigate = useNavigate();

  const handleJoinOrganization = () => {
    navigate("/join-organization");
  };

  return (
    <div className="flex min-h-[70vh] items-center justify-center p-6">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50">
          <ShieldAlert size={32} className="text-red-600" />
        </div>

        <h1 className="mt-6 text-2xl font-bold text-slate-900">
          Organization Access Removed
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-500">
          You no longer have active membership in this organization.
          Contact the organization owner if you believe this is a mistake,
          or join again using a valid organization invitation code.
        </p>

        <div className="mt-7 flex flex-col gap-3">
          <button
            onClick={handleJoinOrganization}
            className="flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white hover:bg-purple-700"
          >
            <Building2 size={18} />
            Join Organization
          </button>

          <button
            onClick={() => navigate("/")}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            <LogOut size={18} />
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};
