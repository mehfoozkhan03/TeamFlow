
const mongoose = require("mongoose");
const crypto = require("crypto");

const Team = require("../Model/team.model");
const Membership = require("../Model/organizationMembers.model");

// =====================================
// GENERATE UNIQUE INVITATION CODE
// =====================================

const generateInviteCode = async () => {
  let inviteCode;
  let exists;

  do {
    inviteCode = crypto.randomBytes(4).toString("hex").toUpperCase();

    exists = await Team.exists({ inviteCode });
  } while (exists);

  return inviteCode;
};

// =====================================
// CREATE TEAM
// POST /api/teams/:orgId/create
// =====================================

exports.createTeam = async (req, res) => {
  try {
    const userId = req.user.id;
    const { orgId } = req.params;

    const {
      teamName,
      description,
      projectName,
    } = req.body;

    // Validate user
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    // Validate required fields
    if (!teamName?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Team name is required.",
      });
    }

    if (!projectName?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Project name is required.",
      });
    }

    // Validate organization ID
    if (!mongoose.isValidObjectId(orgId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid organization ID.",
      });
    }

    // Check organization membership
    const membership = await Membership.findOne({
      user: userId,
      organization: orgId,
      status: "active",
    });

    if (!membership) {
      return res.status(403).json({
        success: false,
        message: "You are not an active member of this organization.",
      });
    }

    // Generate invitation code
    const inviteCode = await generateInviteCode();

    // Invitation expires after 7 days
    const inviteExpiresAt = new Date(
      Date.now() + 7 * 24 * 60 * 60 * 1000
    );

    // Create team
    const team = await Team.create({
      organizationId: orgId,

      teamName: teamName.trim(),

      description: description?.trim() || "",

      projectName: projectName.trim(),

      leader: userId,

      members: [
        {
          user: userId,
          role: "leader",
        },
      ],

      inviteCode,

      inviteExpiresAt,
    });

    return res.status(201).json({
      success: true,
      message: "Team created successfully.",
      team,
    });

  } catch (error) {
    console.error("Create Team Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create team.",
      error: error.message,
    });
  }
};


// =====================================
// JOIN TEAM
// POST /api/teams/:orgId/join
// =====================================

exports.joinTeam = async (req, res) => {
  try {
    const userId = req.user.id;
    const { orgId } = req.params;
    const { inviteCode } = req.body;

    // Validate authentication
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    // Validate organization ID
    if (!mongoose.isValidObjectId(orgId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid organization ID.",
      });
    }

    // Validate invitation code
    if (!inviteCode?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Invitation code is required.",
      });
    }

    // Check organization membership
    const membership = await Membership.findOne({
      user: userId,
      organization: orgId,
      status: "active",
    });

    if (!membership) {
      return res.status(403).json({
        success: false,
        message: "You are not an active member of this organization.",
      });
    }

    // Find team
    const team = await Team.findOne({
      organizationId: orgId,
      inviteCode: inviteCode.trim().toUpperCase(),
    });

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Invalid team invitation code.",
      });
    }

    // Check invitation expiry
    if (
      !team.inviteExpiresAt ||
      team.inviteExpiresAt <= new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "This invitation code has expired or is invalid.",
      });
    }

    // Check existing team membership
    const alreadyMember = team.members.some(
      (member) =>
        member.user.toString() === userId.toString()
    );

    if (alreadyMember) {
      return res.status(409).json({
        success: false,
        message: "You are already a member of this team.",
      });
    }

    // Add user to team
    const updatedTeam = await Team.findOneAndUpdate(
      {
        _id: team._id,
        "members.user": { $ne: userId },
      },
      {
        $push: {
          members: {
            user: userId,
            role: "member",
          },
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedTeam) {
      return res.status(409).json({
        success: false,
        message: "You are already a member of this team.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "You joined the team successfully.",
      team: updatedTeam,
    });

  } catch (error) {
    console.error("Join Team Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to join team.",
      error: error.message,
    });
  }
};



 // =====================================
 // GET ORGANIZATION TEAMS
 // GET /api/teams/:orgId
 // =====================================

exports.getOrganizationTeams = async (req, res) => {
  try {
    const userId = req.user.id;
    const { orgId } = req.params;

    // Validate authentication
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    // Validate organization ID
    if (!mongoose.isValidObjectId(orgId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid organization ID.",
      });
    }

    // Check organization membership
    const membership = await Membership.findOne({
      user: userId,
      organization: orgId,
      status: "active",
    });

    if (!membership) {
      return res.status(403).json({
        success: false,
        message: "You are not an active member of this organization.",
      });
    }

    // Fetch organization teams
    const teams = await Team.find({
      organizationId: orgId,
    })
      .populate("leader", "name email")
      .populate("members.user", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: teams.length,
      teams,
    });

  } catch (error) {
    console.error("Get Organization Teams Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch organization teams.",
      error: error.message,
    });
  }
};



exports.getTeamSettings = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id || req.user?.userId;
    const { orgId, teamId } = req.params;

    // Authentication
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    // Validate IDs
    if (
      !mongoose.isValidObjectId(orgId) ||
      !mongoose.isValidObjectId(teamId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid organization or team ID.",
      });
    }

    // Verify active organization membership
    const membership = await Membership.findOne({
      user: userId,
      organization: orgId,
      status: "active",
    });

    if (!membership) {
      return res.status(403).json({
        success: false,
        message: "You are not an active member of this organization.",
      });
    }

    // Fetch team belonging to this organization
    const team = await Team.findOne({
      _id: teamId,
      organizationId: orgId,
    })
      .populate("organizationId", "name")
      .populate("leader", "name email")
      .populate("members.user", "name email avatar")
      .lean();

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Team not found in this organization.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Team settings fetched successfully.",
      team,
    });
  } catch (error) {
    console.error("Get Team Settings Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch team settings.",
    });
  }
};


 // =====================================
 // GET LOGGED-IN USER TEAMS
 // GET /api/teams/my-teams
 // =====================================




exports.getMyTeams = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id || req.user?.userId;

    if (!userId || !mongoose.isValidObjectId(userId)) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    // Find organizations where the logged-in user is active
    const activeMemberships = await Membership.find({
      user: userId,
      status: "active",
    })
      .select("organization")
      .lean();

    const organizationIds = activeMemberships.map(
      (membership) => membership.organization
    );

    if (organizationIds.length === 0) {
      return res.status(200).json({
        success: true,
        total: 0,
        teams: [],
      });
    }

    // Find teams where the logged-in user is still a team member
    const teams = await Team.find({
      organizationId: { $in: organizationIds },
      "members.user": userId,
    })
      .select(
        "teamName description projectName organizationId leader members createdAt"
      )
      .populate("organizationId", "name")
      .populate("leader", "name email")
      .populate("members.user", "name email avatar")
      .sort({ createdAt: -1 })
      .lean();

    // Find all active organization memberships for these organizations
    const activeOrganizationMembers = await Membership.find({
      organization: { $in: organizationIds },
      status: "active",
    })
      .select("organization user")
      .lean();

    // Build active-user lookup by organization
    const activeUsersByOrganization = new Map();

    for (const membership of activeOrganizationMembers) {
      const orgId = membership.organization.toString();
      const memberId = membership.user.toString();

      if (!activeUsersByOrganization.has(orgId)) {
        activeUsersByOrganization.set(orgId, new Set());
      }

      activeUsersByOrganization.get(orgId).add(memberId);
    }

    // Remove stale team members who no longer have active
    // organization membership
    const filteredTeams = teams.map((team) => {
      const orgId = team.organizationId._id.toString();

      const activeUserIds =
        activeUsersByOrganization.get(orgId) || new Set();

      return {
        ...team,
        members: (team.members || []).filter((member) => {
          const memberId =
            member.user?._id?.toString() ||
            member.user?.toString();

          return memberId && activeUserIds.has(memberId);
        }),
      };
    });

    return res.status(200).json({
      success: true,
      total: filteredTeams.length,
      teams: filteredTeams,
    });
  } catch (error) {
    console.error("Get My Teams Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch your teams.",
    });
  }
};



