
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Building2,
  Users,
  Copy,
  ArrowRight,
  Loader2,
  FolderKanban,
} from "lucide-react";

import { getOrganizationById } from "../Services/OrganizationServices";

const OrganizationDashboard = () => {
  const { organizationId } = useParams();
  const navigate = useNavigate();

  const [organization, setOrganization] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


useEffect(() => {
    const fetchOrganization = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getOrganizationById(organizationId);

            console.log("Organization API response:", response);

            // Handle the possible response structures
            const organization =
                response?.organization ??
                response?.data?.organization ??
                response?.data ??
                response;

            if (!organization?._id) {
                throw new Error(
                    "Organization data not found in API response"
                );
            }

            setOrganization(organization);

        } catch (err) {
            console.error(
                "Organization dashboard error:",
                err.response?.data || err
            );

            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to load organization"
            );
        } finally {
            setLoading(false);
        }
    };

    if (organizationId) {
        fetchOrganization();
    }
}, [organizationId]);

  const copyOrganizationCode = async () => {
    try {
      await navigator.clipboard.writeText(
        organization.organizationCode
      );
    } catch (error) {
      console.error("Copy failed:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#10121d] text-white">
        <Loader2 className="animate-spin" size={32} />
      </div>
    );
  }

  if (error || !organization) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#10121d] px-4 text-white">
        <p className="text-red-400">
          {error || "Organization not found"}
        </p>

        <button
          onClick={() => navigate("/")}
          className="rounded-lg bg-purple-600 px-5 py-3"
        >
          Back to Home
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#10121d] px-5 py-10 text-white sm:px-10">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-600/20 text-purple-400">
              <Building2 size={25} />
            </div>

            <div>
              <p className="text-xs text-slate-400">
                TEAMFLOW ORGANIZATION
              </p>

              <h1 className="text-2xl font-bold">
                {organization.name}
              </h1>
            </div>
          </div>

          <span className="rounded-full bg-green-500/10 px-4 py-2 text-xs font-semibold text-green-400">
            {organization.status}
          </span>
        </header>

        {/* Welcome */}
        <section className="mb-8 rounded-3xl border border-white/10 bg-[#191d2b] p-7 sm:p-10">
          <p className="mb-3 text-sm font-semibold text-purple-400">
            ORGANIZATION DASHBOARD
          </p>

          <h2 className="text-3xl font-extrabold">
            Welcome to {organization.name}
          </h2>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
            {organization.description ||
              "Manage your organization, create teams and collaborate with your members."}
          </p>

          <button
            onClick={() =>
              navigate(`/org/${organizationId}/team-onboarding`)
            }
            className="mt-7 flex items-center gap-2 rounded-xl bg-purple-600 px-6 py-3 text-sm font-bold hover:bg-purple-700"
          >
            Continue to Team Setup
            <ArrowRight size={17} />
          </button>
        </section>

        {/* Information cards */}
        <div className="grid gap-5 md:grid-cols-2">

          {/* Organization Code */}
          <div className="rounded-2xl border border-white/10 bg-[#191d2b] p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-purple-500/20 p-3 text-purple-400">
                <Users size={22} />
              </div>

              <h3 className="font-bold">
                Organization Code
              </h3>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl bg-[#242938] p-4">
              <span className="break-all text-sm font-semibold tracking-wider">
                {organization.organizationCode}
              </span>

              <button
                onClick={copyOrganizationCode}
                title="Copy organization code"
                className="shrink-0 rounded-lg p-2 text-purple-400 hover:bg-purple-500/10"
              >
                <Copy size={18} />
              </button>
            </div>

            <p className="mt-3 text-xs leading-5 text-slate-400">
              Share this code with people you want to allow
              to join your organization.
            </p>
          </div>

          {/* Role */}
          <div className="rounded-2xl border border-white/10 bg-[#191d2b] p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-blue-500/20 p-3 text-blue-400">
                <FolderKanban size={22} />
              </div>

              <h3 className="font-bold">
                Your Organization Role
              </h3>
            </div>

            <p className="text-2xl font-bold capitalize text-purple-400">
              {organization.role || "Member"}
            </p>

            <p className="mt-3 text-xs text-slate-400">
              Your current access role in this organization.
            </p>
          </div>

        </div>

      </div>
    </div>
  );
};

export default OrganizationDashboard;
