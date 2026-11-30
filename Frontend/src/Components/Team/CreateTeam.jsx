
import { useState } from "react";
import { createTeamService } from "../../Services/TeamServices";
import {
  Users,
  ArrowRight,
  X,
  FolderKanban,
} from "lucide-react";

const CreateTeam = ({ orgId, onClose, onSuccess }) => {
  const [teamData, setTeamData] = useState({
    teamName: "",
    description: "",
    projectName: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  
  const handleSubmit = async (e) => {
  e.preventDefault();

  if (!teamData.teamName.trim()) {
    setError("Please enter your team name.");
    return;
  }

  if (!teamData.projectName.trim()) {
    setError("Please enter your project name.");
    return;
  }

  try {
    setLoading(true);
    setError("");

    const response = await createTeamService(orgId, {
      teamName: teamData.teamName.trim(),
      description: teamData.description.trim(),
      projectName: teamData.projectName.trim(),
    });

    if (response.success) {
      onSuccess?.(response.team);
      onClose();
    }

  } catch (err) {
    console.error("Create Team API Error:", err.response?.data || err);
    setError(
      err.response?.data?.message ||
      "Failed to create team."
    );
  } finally {
    setLoading(false);
  }
};


  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-team-title"
        className="relative max-h-[90vh] w-full max-w-[540px] overflow-y-auto rounded-[26px] bg-[#171923] p-7 text-white shadow-2xl sm:p-9"
      >
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <span className="text-[11px] font-bold tracking-[2px] text-purple-500">
            NEW TEAM
          </span>

          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-400 hover:bg-white/10"
          >
            <X size={20} />
          </button>
        </div>

        {/* Icon */}
        <div className="mb-7 flex h-[58px] w-[58px] items-center justify-center rounded-2xl bg-purple-500/20 text-purple-400">
          <Users size={27} />
        </div>

        <h2 id="create-team-title" className="text-3xl font-extrabold">
          Create your Team
        </h2>

        <p className="mt-3 text-sm leading-6 text-slate-400">
          Set up your team and start collaborating with your members.
        </p>

        <form onSubmit={handleSubmit} className="mt-9 space-y-6">

          {/* Team Name */}
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-300">
              Team Name <span className="text-purple-500">*</span>
            </label>

            <input
              type="text"
              required
              maxLength={80}
              value={teamData.teamName}
              onChange={(e) => {
                setTeamData({ ...teamData, teamName: e.target.value });
                setError("");
              }}
              placeholder="e.g. Frontend Development"
              className="w-full rounded-[18px] border border-slate-700 bg-[#222633] px-4 py-4 text-sm outline-none focus:border-purple-500"
            />
          </div>

          {/* Description */}
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-300">
              Team Description
            </label>

            <textarea
              rows={3}
              maxLength={500}
              value={teamData.description}
              onChange={(e) =>
                setTeamData({ ...teamData, description: e.target.value })
              }
              placeholder="Describe what your team does..."
              className="w-full resize-none rounded-[18px] border border-slate-700 bg-[#222633] px-4 py-4 text-sm outline-none focus:border-purple-500"
            />
          </div>

          {/* Project */}
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-300">
              Project Name
            </label>

            <div className="relative">
              <FolderKanban
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-400"
              />

                    <input type="text" required maxLength={120} value={teamData.projectName} 
                    onChange={(e)=> {setTeamData({...teamData,projectName: e.target.value,}); setError("")}}
                           placeholder="e.g. TeamFlow Website"
                            className="w-full rounded-[18px] border border-slate-700 bg-[#222633] py-4 pl-11 pr-4 text-sm outline-none focus:border-purple-500"
                    />
            </div>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-[18px] bg-purple-600 px-5 py-4 text-sm font-bold text-white transition hover:bg-purple-700 disabled:opacity-60"
          >
            {loading ? "Creating..." : "Create Team"}
            {!loading && <ArrowRight size={17} />}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateTeam;
