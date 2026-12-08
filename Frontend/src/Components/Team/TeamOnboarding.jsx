
    import { useState } from "react";
    import { useNavigate, useOutletContext, useParams } from "react-router-dom";

    import {
      ArrowRight,
      CircleCheck,
      Users,
      UserRoundPlus,
      MessageSquare,
    } from "lucide-react";

    import CreateTeam from "./CreateTeam";
    import JoinTeam from "./JoinTeam";

    const TeamOnboarding = () => {
      const { organizationId } = useParams();
      const navigate = useNavigate();

      const [activeModal, setActiveModal] = useState(null);

      const closeModal = () => {
        setActiveModal(null);
      };

      // After successful team creation
      const handleCreateSuccess = (team) => {
      console.log("Created Team:", team);

      setActiveModal(null);

      console.log("Redirecting to LEADER Dashboard");

      navigate("/leader/overview", {
        replace: true,
        state: {
          organizationId: organizationId,
          teamId: team?._id || team?.team?._id,
          team,
          role: "leader",
        },
      });
    };

      // After successfully joining a team
      const handleJoinSuccess = (team) => {
      console.log("Joined Team:", team);

      setActiveModal(null);

      navigate("/member/overview", {
        replace: true,
        state: {
          organizationId: organizationId,
          teamId: team?._id || team?.team?._id,
          team,
          role: "member",
        },
      });
    };

      return (
        <main className="relative min-h-screen overflow-hidden bg-white text-slate-900">

          {/* Background */}
          <div className="pointer-events-none fixed inset-0 overflow-hidden">
            <div className="absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-indigo-900/10 blur-[120px]" />

            <div className="absolute right-0 top-136 h-80 w-80 rounded-full bg-indigo-500/10 blur-[110px]" />
          </div>

          <div className="relative mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-12 lg:py-16">

            {/* Header */}
            <section className="mx-auto max-w-3xl text-center">

              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-purple-200 bg-purple-50 px-4 py-2 text-sm font-medium text-purple-700">
                <MessageSquare size={16} />
                TEAM ONBOARDING
              </div>

              <h1 className="text-4xl font-bold tracking-tight text-blue-950 sm:text-5xl">
                Let's get your team started.
              </h1>

              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-gray-500 sm:text-lg">
                Create a new team or join an existing one to start
                collaborating, managing projects, and achieving more together.
              </p>

            </section>

            {/* Team Cards */}
            <section className="mt-12 flex justify-center">

              <div className="grid w-full max-w-5xl grid-cols-1 gap-6 md:grid-cols-2">

                {/* Create Team */}
                <div className="rounded-3xl border border-[#e9defe] bg-[#f7f2ff] p-8 transition hover:-translate-y-1 hover:shadow-xl">

                  <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-[#7c2cf5] text-white">
                    <Users size={23} />
                  </div>

                  <h2 className="mt-7 text-2xl font-extrabold text-[#19172b]">
                    Create a Team
                  </h2>

                  <p className="mt-3 text-sm leading-6 text-[#7c879a]">
                    Start a new team, bring people together, and lead
                    your team towards success.
                  </p>

                  <div className="mt-7 flex flex-wrap items-center justify-between gap-4">

                    <div className="flex items-center gap-2 text-xs text-[#72778b]">
                      <CircleCheck size={15} className="text-purple-600" />
                      Become a Team Leader
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveModal("create")}
                      className="inline-flex items-center gap-2 rounded-2xl bg-[#7c2cf5] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#6920df]"
                    >
                      Create Team
                      <ArrowRight size={16} />
                    </button>

                  </div>
                </div>

                {/* Join Team */}
                <div className="rounded-3xl border border-[#f0edf5] bg-white p-8 transition hover:-translate-y-1 hover:shadow-xl">

                  <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-[#f1e7ff] text-[#8b3df5]">
                    <UserRoundPlus size={23} />
                  </div>

                  <h2 className="mt-7 text-2xl font-extrabold text-[#19172b]">
                    Join a Team
                  </h2>

                  <p className="mt-3 text-sm leading-6 text-[#7c879a]">
                    Already have a team? Join your colleagues and start
                    collaborating on shared projects.
                  </p>

                  <div className="mt-7 flex flex-wrap items-center justify-between gap-4">

                    <div className="flex items-center gap-2 text-xs text-[#72778b]">
                      <CircleCheck size={15} className="text-purple-600" />
                      Become a Team Member
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveModal("join")}
                      className="inline-flex items-center gap-2 rounded-2xl border border-[#e8dafa] bg-white px-5 py-3 text-sm font-bold text-[#7c2cf5] transition hover:bg-[#f8f2ff]"
                    >
                      Join Team
                      <ArrowRight size={16} />
                    </button>

                  </div>
                </div>

              </div>
            </section>

          </div>

          {/* Create Team Modal */}
          {activeModal === "create" && (
            <CreateTeam
              organizationId={organizationId}
              onClose={closeModal}
              onSuccess={handleCreateSuccess}
            />
          )}

          {/* Join Team Modal */}
          {activeModal === "join" && (
            <JoinTeam
              organizationId={organizationId}
              onClose={closeModal}
              onSuccess={handleJoinSuccess}
            />
          )}

        </main>
      );
    };

    export default TeamOnboarding;
