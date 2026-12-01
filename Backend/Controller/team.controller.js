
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



 // =====================================
 // GET LOGGED-IN USER TEAMS
 // GET /api/teams/my-teams
 // =====================================

exports.getMyTeams = async (req, res) => {
  try {
    const userId = req.user.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const teams = await Team.find({
      "members.user": userId,
    })
      .select("teamName description projectName organizationId leader createdAt")
      .populate("organizationId", "name")
      .populate("leader", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: teams.length,
      teams,
    });

  } catch (error) {
    console.error("Get My Teams Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch your teams.",
    });
  }
};

