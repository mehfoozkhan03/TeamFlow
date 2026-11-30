
import {
  Settings as SettingsIcon,
  Building2,
} from "lucide-react";

import PageHeader from "../Components/PageHeader";

export const Settings = () => (
  <div>
    <PageHeader
      title="Organization Settings"
      description="Manage your organization details and preferences."
    />

    <div className="max-w-3xl rounded-2xl border border-slate-200 bg-white p-6">
      <div className="mb-6 flex items-center gap-3">
        <Building2 className="text-purple-600" size={24} />

        <h2 className="text-lg font-bold text-slate-900">
          General Information
        </h2>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          alert("Connect this form to your organization update API.");
        }}
        className="space-y-5"
      >
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Organization Name
          </label>

          <input
            defaultValue="Nova Organization"
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-purple-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Description
          </label>

          <textarea
            defaultValue="Our organization workspace."
            rows={4}
            className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-purple-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Timezone
          </label>

          <select className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-purple-500">
            <option>Asia/Kolkata</option>
            <option>UTC</option>
            <option>Asia/Dubai</option>
          </select>
        </div>

        <button
          type="submit"
          className="flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white hover:bg-purple-700"
        >
          <SettingsIcon size={17} />
          Save Changes
        </button>
      </form>
    </div>
  </div>
);
