import {
  CreditCard,
  Receipt,
  Wallet,
  CalendarDays,
  Download,
} from "lucide-react";
import PageHeader from "../Components/PageHeader";

export const Billing = () => (
  <div>
    <PageHeader
      title="Subscription & Billing"
      description="Manage your organization subscription and payments."
    />

    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-purple-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-slate-900">Current Plan</h2>
          <CreditCard className="text-purple-600" />
        </div>

        <h3 className="mt-6 text-3xl font-bold text-slate-900">Free Plan</h3>
        <p className="mt-2 text-sm text-slate-500">Your current organization plan.</p>

        <div className="mt-6 space-y-3 text-sm text-slate-600">
          <p>Members: 5 / 10</p>
          <p>Projects: 4 / 10</p>
          <p>Storage: 2 GB / 5 GB</p>
        </div>

        <button className="mt-7 w-full rounded-xl bg-purple-600 px-4 py-3 text-sm font-semibold text-white hover:bg-purple-700">
          Upgrade Plan
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="font-bold text-slate-900">Billing Information</h2>
        <p className="mt-3 text-sm text-slate-500">
          Your payment methods and billing history will appear here.
        </p>
        <div className="mt-6 flex h-32 items-center justify-center rounded-xl bg-slate-50">
          <CreditCard size={35} className="text-slate-300" />
        </div>
      </div>
    </div>
  </div>
);
