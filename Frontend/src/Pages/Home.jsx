
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { steps } from "../Data/home";
import { driver } from "driver.js";
import "driver.js/dist/driver.css";

import CreateOrganization from "../Components/Organization/CreateOrganization";
import JoinOrganization from "../Components/Organization/JoinOrganization";

import { getMyOrganizations } from "../Services/OrganizationServices";
import { getMyTeams } from "../Services/TeamServices";

import {
  ArrowRight,
  CircleCheck,
  MessageSquare,
  PlayCircle,
  UserRoundPlus,
  Users,
} from "lucide-react";

export const Home = () => {
  const navigate = useNavigate();

  const [activeModal, setActiveModal] = useState(null);
  const [checkingOrganizations, setCheckingOrganizations] = useState(true);

  // ================= CHECK USER ORGANIZATIONS =================


useEffect(() => {
  let isMounted = true;

  const checkUserWorkspace = async () => {
    try {
      const [orgResponse, teamResponse] = await Promise.all([
        getMyOrganizations(),
        getMyTeams(),
      ]);

      if (!isMounted) return;

      const organizations =
        orgResponse?.organizations ||
        orgResponse?.data?.organizations ||
        [];

      const teams = teamResponse?.teams || [];

      // 1. Check whether user owns an organization
      const ownedOrganization = organizations.find((item) => {
        const organization =
          item.organization || item.org || item;

        const membership =
          item.membership ||
          item.member ||
          item.organizationMember ||
          item;

        const role = (
          membership.role ||
          item.role ||
          organization.role ||
          ""
        ).toLowerCase();

        return role === "owner";
      });

      if (ownedOrganization) {
        const organization =
          ownedOrganization.organization ||
          ownedOrganization.org ||
          ownedOrganization;

        const orgId =
          organization._id ||
          ownedOrganization.organizationId ||
          ownedOrganization.orgId;

        if (orgId) {
  console.log("Redirecting organization owner to Owner Dashboard:", orgId);

  navigate("/owner/overview", {
    replace: true,
    state: {
      organizationId: String(orgId),
      organization: ownedOrganization,
      organizationRole: "owner",
    },
  });

  return;
}
      }

      // 2. Existing team membership
      if (teams.length > 0) {
        navigate("/member/overview", {
          replace: true,
        });
        return;
      }

      // 3. Existing organization membership, but no team
      const joinedOrganization = organizations.find((item) => {
        const organization =
          item.organization || item.org || item;

        const membership =
          item.membership ||
          item.member ||
          item.organizationMember ||
          item;

        const role = (
          membership.role ||
          item.role ||
          organization.role ||
          ""
        ).toLowerCase();

        return ["member", "admin"].includes(role);
      });

      if (joinedOrganization) {
        const organization =
          joinedOrganization.organization ||
          joinedOrganization.org ||
          joinedOrganization;

        const orgId =
          organization._id ||
          joinedOrganization.organizationId ||
          joinedOrganization.orgId;

        if (orgId) {
          navigate(`/org/${orgId}/team-onboarding`, {
            replace: true,
          });
          return;
        }
      }
    } catch (error) {
      console.error(
        "Workspace initialization error:",
        error.response?.data || error
      );
    } finally {
      if (isMounted) {
        setCheckingOrganizations(false);
      }
    }
  };

  checkUserWorkspace();

  return () => {
    isMounted = false;
  };
}, [navigate]);


  // ================= MODAL ESCAPE HANDLER =================
  // IMPORTANT: Keep this before the loading condition.

  useEffect(() => {
    if (!activeModal) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setActiveModal(null);
      }
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [activeModal]);

  // ================= LOADING =================

  if (checkingOrganizations) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-purple-600 border-t-transparent" />
      </div>
    );
  }

  // ================= DRIVER JS TOUR =================

  const startTour = () => {
    const driverObj = driver({
      showProgress: true,
      animate: true,
      smoothScroll: true,
      allowClose: true,
      overlayOpacity: 0.65,
      popoverClass: "teamflow-tour",
      nextBtnText: "Next →",
      prevBtnText: "← Previous",
      doneBtnText: "Finish",

      steps: [
        {
          element: "body",
          popover: {
            title: "Welcome to TeamFlow! 👋",
            description:
              "Create or join your organization to get started.",
            side: "over",
            align: "center",
          },
        },
        {
          element: '[data-tour="create-team"]',
          popover: {
            title: "Create Organization 🚀",
            description:
              "Start your own organization and manage your teams.",
            side: "bottom",
            align: "center",
          },
        },
        {
          element: '[data-tour="join-team"]',
          popover: {
            title: "Join Organization",
            description:
              "Use your organization invitation code.",
            side: "bottom",
            align: "center",
          },
        },
        {
          element: '[data-tour="how-it-works"]',
          popover: {
            title: "How TeamFlow Works",
            description:
              "Follow these steps to get started.",
            side: "top",
            align: "center",
          },
        },
      ],
    });

    driverObj.drive();
  };

  // ================= CLOSE MODAL =================

  const closeModal = () => {
    setActiveModal(null);
  };

  // ================= CREATE ORGANIZATION SUCCESS =================

const handleCreateOrganizationSuccess = (orgId) => {
  if (!orgId) {
    console.error("Organization ID is missing");
    return;
  }

  setActiveModal(null);

  // Organization creator goes to Owner Dashboard
  navigate(`/org/${orgId}/overview`, {
    replace: true,
  });
};

// ================= JOIN ORGANIZATION SUCCESS =================


// ================= JOIN ORGANIZATION SUCCESS =================

const handleJoinOrganizationSuccess = (orgId) => {
  if (!orgId) {
    console.error("Organization ID is missing");
    return;
  }

  setActiveModal(null);

  // Member must select or join a team first
  navigate(`/org/${orgId}/team-onboarding`, {
    replace: true,
  });
};


  // ================= UI =================

  return (
    <main className="relative min-h-screen overflow-hidden bg-white text-slate-900">

      {/* Background Decoration */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-indigo-900/10 blur-[120px]" />

        <div className="absolute right-0 top-136 h-80 w-80 rounded-full bg-indigo-500/10 blur-[110px]" />
      </div>

      {/* Main Content */}
      <div className="relative mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-12 lg:py-16">

        {/* Hero Section */}
        <section className="mx-auto max-w-3xl text-center">

          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700">
            <MessageSquare size={16} />
            YOUR NEXT CHAPTER
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-blue-950 sm:text-3xl lg:text-5xl">
            Let's Set up your Organization.
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-gray-500 sm:text-lg">
            Create your organization, invite members, create teams,
            and bring everyone together to collaborate and manage projects.
          </p>

          <div className="mt-7 flex justify-center">
            <button
              type="button"
              onClick={startTour}
              className="inline-flex items-center gap-2 rounded-xl border border-purple-200 bg-white px-5 py-3 text-sm font-semibold text-purple-700 shadow-sm transition hover:bg-purple-50"
            >
              <PlayCircle size={18} />
              Take a Tour
            </button>
          </div>

        </section>

        {/* Organization Cards */}
        <section className="mt-10 flex justify-center">

          <div className="grid w-full max-w-5xl grid-cols-1 gap-5 md:grid-cols-2">

            {/* Create Organization Card */}
            <div
              data-tour="create-team"
              className="group relative overflow-hidden rounded-3xl border border-[#e9defe] bg-[#f7f2ff] p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_35px_rgba(90,50,150,0.12)]"
            >

              <div className="pointer-events-none absolute -right-8 -top-20 h-40 w-40 rounded-full border border-[#eee4fc]" />

              <div className="relative z-10">

                <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-[#7c2cf5] text-white shadow-lg shadow-purple-200">
                  <Users size={23} />
                </div>

                <h2 className="mt-7 text-[22px] font-extrabold tracking-tight text-[#19172b]">
                  Create an Organization
                </h2>

                <p className="mt-3 max-w-sm text-sm leading-6 text-[#7c879a]">
                  Start a new organization, invite your colleagues,
                  and manage multiple teams in one place.
                </p>

                <div className="mt-7 flex flex-wrap items-center justify-between gap-4">

                  <div className="flex items-center gap-2 text-xs font-medium text-[#72778b]">
                    <CircleCheck
                      size={15}
                      className="shrink-0 text-[#9958ff]"
                    />
                    Become an Organization Owner
                  </div>

                  <button
                    data-tour="create-button"
                    type="button"
                    onClick={() => setActiveModal("create")}
                    className="inline-flex items-center gap-2 rounded-2xl bg-[#7c2cf5] px-5 py-3 text-xs font-bold text-white shadow-lg shadow-purple-200 transition hover:bg-[#6920df] active:scale-95"
                  >
                    Create Organization
                    <ArrowRight size={16} />
                  </button>

                </div>
              </div>
            </div>

            {/* Join Organization Card */}
            <div
              data-tour="join-team"
              className="group relative overflow-hidden rounded-3xl border border-[#f0edf5] bg-white p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_35px_rgba(50,40,80,0.10)]"
            >

              <div className="pointer-events-none absolute -right-8 -top-20 h-40 w-40 rounded-full border border-[#f0e9fa] bg-[#faf7ff]" />

              <div className="relative z-10">

                <div className="flex h-[52px] w-[52px] items-center justify-center rounded-2xl bg-[#f1e7ff] text-[#8b3df5]">
                  <UserRoundPlus size={23} />
                </div>

                <h2 className="mt-7 text-[22px] font-extrabold tracking-tight text-[#19172b]">
                  Join an Organization
                </h2>

                <p className="mt-3 max-w-sm text-sm leading-6 text-[#7c879a]">
                  Already have an organization? Join your colleagues
                  and start collaborating on shared projects.
                </p>

                <div className="mt-7 flex flex-wrap items-center justify-between gap-4">

                  <div className="flex items-center gap-2 text-xs font-medium text-[#7c879a]">
                    <CircleCheck
                      size={15}
                      className="shrink-0 text-[#9958ff]"
                    />
                    Become a Member
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveModal("join")}
                    className="inline-flex items-center gap-2 rounded-2xl border border-[#e8dafa] bg-white px-5 py-3 text-xs font-bold text-[#7c2cf5] transition hover:bg-[#f8f2ff] active:scale-95"
                  >
                    Join Organization
                    <ArrowRight size={16} />
                  </button>

                </div>
              </div>
            </div>

          </div>
        </section>

        {/* How TeamFlow Works */}
        <section
          data-tour="how-it-works"
          className="mx-auto mt-10 w-full max-w-5xl border-t border-slate-100 pt-6"
        >

          <div className="mb-6 flex flex-wrap items-center gap-4">

            <h2 className="shrink-0 text-sm font-bold text-slate-800">
              How TeamFlow works
            </h2>

            <div className="h-px min-w-5 flex-1 bg-slate-100" />

            <span className="shrink-0 text-[10px] font-bold tracking-[1.8px] text-slate-400">
              THREE SIMPLE STEPS
            </span>

          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-0">

            {steps.map(({ number, title, description, Icon }, index) => (
              <div key={title} className="relative flex items-start gap-4">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#eee5fc] bg-white text-[#994df5] shadow-[0_1px_5px_rgba(124,44,245,0.08)]">
                  <Icon size={19} strokeWidth={1.9} />
                </div>

                <div className="min-w-0 pt-0.5">

                  <h3 className="text-xs font-bold text-slate-800">
                    <span className="mr-1 text-slate-400">
                      {number}
                    </span>
                    {title}
                  </h3>

                  <p className="mt-2 max-w-[230px] text-xs leading-5 text-slate-500">
                    {description}
                  </p>

                </div>

                {index !== steps.length - 1 && (
                  <div className="hidden flex-1 items-center px-3 pt-5 md:flex">
                    <div className="w-full border-t border-dotted border-slate-300" />
                  </div>
                )}

              </div>
            ))}

          </div>
        </section>

      </div>

      {/* Create Organization Modal */}
      {activeModal === "create" && (
        <CreateOrganization
          onClose={closeModal}
          onSuccess={handleCreateOrganizationSuccess}
        />
      )}

      {/* Join Organization Modal */}
      {activeModal === "join" && (
        <JoinOrganization
           onClose={() => setActiveModal(null)}
          onSuccess={handleJoinOrganizationSuccess}
        />
      )}

    </main>
  );
};
