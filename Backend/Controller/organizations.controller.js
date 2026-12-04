

const crypto = require("crypto");

const mongoose = require("mongoose");
const Organization = require("../Model/organizations.model");
const OrganizationMember = require("../Model/organizationMembers.model");
const Project = require("../Model/projects.model");
const Task = require("../Model/tasks.model");
const Activity = require("../Model/activities.model");
const Team = require("../Model/team.model");


// ==========================================
// HELPERS
// ==========================================

const isValidId = (id) => mongoose.isValidObjectId(id);

const getActiveMembership = async (organizationId, userId) => {
  return OrganizationMember.findOne({
    organization: organizationId,
    user: userId,
    status: "active",
  });
};

const createSlug = (name) => {
  return name
    .toLowerCase()
    .trim()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

const generateOrganizationCode = async () => {
  let code;
  let exists = true;

  while (exists) {
    code = `ORG-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

    exists = await Organization.exists({
      organizationCode: code,
    });
  }

  return code;
};

const generateUniqueSlug = async (name) => {
  const baseSlug = createSlug(name);

  let slug = baseSlug;
  let counter = 1;

  while (await Organization.exists({ slug })) {
    counter++;
    slug = `${baseSlug}-${counter}`;
  }

  return slug;
};


// ==========================================
// CREATE ORGANIZATION
// POST /api/organizations/createOrg
// ==========================================


exports.createOrganization = async (req, res) => {
  let organization;

  try {
    const userId = req.user?._id || req.user?.userId;

    const {
      name,
      orgName,
      description,
      logoUrl,
      timezone,
    } = req.body;

    const organizationName = name || orgName;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    if (
      typeof organizationName !== "string" ||
      !organizationName.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Organization name is required",
      });
    }

    if (organizationName.trim().length > 160) {
      return res.status(400).json({
        success: false,
        message: "Organization name cannot exceed 160 characters",
      });
    }

    if (
      description !== undefined &&
      (typeof description !== "string" ||
        description.length > 500)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid description",
      });
    }

    const slug = await generateUniqueSlug(organizationName);

    if (!slug) {
      return res.status(400).json({
        success: false,
        message: "Invalid organization slug",
      });
    }

    // Generate organization code
    const organizationCode = await generateOrganizationCode();

    console.log("Generated organization code:", organizationCode);

    // Save organization
    organization = await Organization.create({
      name: organizationName.trim(),
      description: description?.trim() || "",
      organizationCode: organizationCode,
      slug,
      logoUrl: logoUrl?.trim() || "",
      timezone: timezone?.trim() || "UTC",
      createdBy: userId,
    });

    // Add creator as owner
    await OrganizationMember.create({
      organization: organization._id,
      user: userId,
      role: "owner",
      status: "active",
      joinedAt: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: "Organization created successfully",
      organization,
    });

  } catch (error) {
    console.error("Create organization error:", error);

    // Rollback organization if owner membership creation failed
    if (organization?._id) {
      await Organization.deleteOne({
        _id: organization._id,
        createdBy: req.user?._id || req.user?.userId,
      }).catch((rollbackError) => {
        console.error("Organization rollback failed:", rollbackError);
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Organization code or slug already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create organization",
    });
  }
};

// ==========================================
// JOIN ORGANIZATION
// POST /api/organizations/joinOrg
// ==========================================

exports.joinOrganization = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.userId;

    const { organizationCode, inviteCode, code } = req.body;

    const joinCode = (
      organizationCode || inviteCode || code || ""
    ).trim().toUpperCase();

    if (!userId || !mongoose.isValidObjectId(userId)) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    if (!joinCode) {
      return res.status(400).json({
        success: false,
        message: "Organization invitation code is required",
      });
    }

    const organization = await Organization.findOne({
      organizationCode: joinCode,
      status: "active",
    });

    if (!organization) {
      return res.status(404).json({
        success: false,
        message: "Invalid organization code",
      });
    }

    // Check existing membership
    const existingMembership = await OrganizationMember.findOne({
      organization: organization._id,
      user: userId,
    });

    if (existingMembership) {
      if (existingMembership.status === "suspended") {
        return res.status(403).json({
          success: false,
          message: "Your organization membership is suspended",
        });
      }

      return res.status(200).json({
        success: true,
        message: "You are already a member of this organization",
        organization,
      });
    }

    // Add user as a member
    await OrganizationMember.create({
      organization: organization._id,
      user: userId,
      role: "member",
      status: "active",
      invitedBy: organization.createdBy,
      joinedAt: new Date(),
    });

    return res.status(200).json({
      success: true,
      message: "Joined organization successfully",
      organization,
    });

  } catch (error) {
    console.error("Join organization error:", error);

    // Handle simultaneous duplicate membership requests
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You are already a member of this organization",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to join organization",
    });
  }
};


// ==========================================
// GET MY ORGANIZATIONS
// GET /api/organizations/getOrg
// ==========================================

exports.getMyOrganizations = async (req, res) => {
  try {
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const memberships = await OrganizationMember.find({
      user: userId,
      status: "active",
    })
      .select("organization role")
      .lean();

    const organizationIds = memberships.map(
      (membership) => membership.organization
    );

    const organizations = await Organization.find({
      _id: { $in: organizationIds },
      status: "active",
    })
      .sort({ createdAt: -1 })
      .lean();

    const roleMap = new Map(
      memberships.map((membership) => [
        String(membership.organization),
        membership.role,
      ])
    );

    const data = organizations.map((organization) => ({
      ...organization,
      role: roleMap.get(String(organization._id)),
    }));

    return res.status(200).json({
      success: true,
      total: data.length,
      organizations: data,
    });

  } catch (error) {
    console.error("Get my organizations error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch organizations",
    });
  }
};


// ==========================================
// GET ORGANIZATION BY ID
// GET /api/organizations/:organizationId
// ==========================================

exports.getOrganizationById = async (req, res) => {
  try {
    const { organizationId } = req.params;
    const userId = req.user?._id;

    if (!isValidId(organizationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid organization ID",
      });
    }

    const membership = await getActiveMembership(
      organizationId,
      userId
    );

    if (!membership) {
      return res.status(403).json({
        success: false,
        message: "Organization access denied",
      });
    }

    const organization = await Organization.findOne({
      _id: organizationId,
      status: "active",
    }).lean();

    if (!organization) {
      return res.status(404).json({
        success: false,
        message: "Organization not found",
      });
    }

    return res.status(200).json({
      success: true,
      organization: {
        ...organization,
        role: membership.role,
      },
    });

  } catch (error) {
    console.error("Get organization error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch organization",
    });
  }
};


// ==========================================
// UPDATE ORGANIZATION
// PATCH /api/organizations/:organizationId
// ==========================================

exports.updateOrganization = async (req, res) => {
  try {
    const { organizationId } = req.params;
    const userId = req.user?._id;

    if (!isValidId(organizationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid organization ID",
      });
    }

    const membership = await getActiveMembership(
      organizationId,
      userId
    );

    if (!membership || membership.role !== "owner") {
      return res.status(403).json({
        success: false,
        message: "Only the organization owner can update it",
      });
    }

    const {
      name,
      description,
      slug,
      logoUrl,
      timezone,
    } = req.body;

    const updates = {};

    if (name !== undefined) {
      if (
        typeof name !== "string" ||
        !name.trim() ||
        name.trim().length > 160
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid organization name",
        });
      }

      updates.name = name.trim();
    }

    if (description !== undefined) {
      if (
        typeof description !== "string" ||
        description.length > 500
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid organization description",
        });
      }

      updates.description = description.trim();
    }

    if (slug !== undefined) {
      if (typeof slug !== "string") {
        return res.status(400).json({
          success: false,
          message: "Invalid organization slug",
        });
      }

      const normalizedSlug = createSlug(slug);

      if (!normalizedSlug) {
        return res.status(400).json({
          success: false,
          message: "Invalid organization slug",
        });
      }

      updates.slug = normalizedSlug;
    }

    if (logoUrl !== undefined) {
      if (
        typeof logoUrl !== "string" ||
        logoUrl.length > 2048
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid logo URL",
        });
      }

      updates.logoUrl = logoUrl.trim();
    }

    if (timezone !== undefined) {
      if (
        typeof timezone !== "string" ||
        !timezone.trim() ||
        timezone.trim().length > 100
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid timezone",
        });
      }

      updates.timezone = timezone.trim();
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    const organization = await Organization.findOneAndUpdate(
      {
        _id: organizationId,
        status: "active",
      },
      {
        $set: updates,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!organization) {
      return res.status(404).json({
        success: false,
        message: "Organization not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Organization updated successfully",
      organization,
    });

  } catch (error) {
    console.error("Update organization error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Organization slug already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update organization",
    });
  }
};


// ==========================================
// DELETE / ARCHIVE ORGANIZATION
// DELETE /api/organizations/:organizationId
// ==========================================

exports.deleteOrganization = async (req, res) => {
  try {
    const { organizationId } = req.params;
    const userId = req.user?._id;

    if (!isValidId(organizationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid organization ID",
      });
    }

    const membership = await getActiveMembership(
      organizationId,
      userId
    );

    if (!membership || membership.role !== "owner") {
      return res.status(403).json({
        success: false,
        message: "Only the organization owner can archive it",
      });
    }

    const organization = await Organization.findOneAndUpdate(
      {
        _id: organizationId,
        status: "active",
      },
      {
        $set: {
          status: "deleted",
        },
      },
      {
        new: true,
      }
    );

    if (!organization) {
      return res.status(404).json({
        success: false,
        message: "Organization not found or already archived",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Organization archived successfully",
    });

  } catch (error) {
    console.error("Delete organization error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to archive organization",
    });
  }
};



// ==========================================
// ORGANIZATION DASHBOARD
// GET /api/organizations/:organizationId/dashboard
// ==========================================

exports.getOrganizationDashboard = async (req, res) => {
  try {
    const { organizationId } = req.params;
    const userId = req.user?._id || req.user?.userId;

    // Validate organization ID
    if (!isValidId(organizationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid organization ID",
      });
    }

    // Verify active organization membership
    const membership = await getActiveMembership(
      organizationId,
      userId
    );

    if (!membership) {
      return res.status(403).json({
        success: false,
        message: "Organization access denied",
      });
    }

    // Verify organization exists and is active
    const organization = await Organization.findOne({
      _id: organizationId,
      status: "active",
    })
      .select("name")
      .lean();

    if (!organization) {
      return res.status(404).json({
        success: false,
        message: "Organization not found",
      });
    }

    // Fetch dashboard data simultaneously
    const [
      totalProjects,
      totalMembers,
      totalTasks,
      completedTasks,
      recentActivities,
    ] = await Promise.all([

      // Count non-archived projects
      Project.countDocuments({
        organization: organizationId,
        status: { $ne: "archived" },
      }),

      // Count active organization members
      OrganizationMember.countDocuments({
        organization: organizationId,
        status: "active",
      }),

      // Count all organization tasks
      Task.countDocuments({
        organization: organizationId,
      }),

      // Count completed tasks
      Task.countDocuments({
        organization: organizationId,
        status: "done",
      }),

      // Latest 5 organization activities
      Activity.find({
        organization: organizationId,
      })
        .populate("actor", "name email")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    // Calculate productivity
    const productivity =
      totalTasks === 0
        ? 0
        : Math.round((completedTasks / totalTasks) * 100);

    return res.status(200).json({
      success: true,
      message: "Organization dashboard fetched successfully",

      data: {
        organization,

        stats: {
          totalProjects,
          totalMembers,
          totalTasks,
          completedTasks,
          productivity,
        },

        activities: recentActivities,
      },
    });

  } catch (error) {
    console.error("Organization dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch organization dashboard",
    });
  }
};


// ==========================================
// LEADER REPORT ANALYTICS
// GET /api/organizations/:organizationId/reports/analytics
// ==========================================

// Leader report analytics
// GET /api/organizations/:organizationId/reports/analytics?range=7d|30d|90d|all
exports.getLeaderReportAnalytics = async (req, res) => {
  try {
    const { organizationId } = req.params;
    const userId = req.user?._id || req.user?.userId;

    if (!mongoose.isValidObjectId(organizationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid organization ID.",
      });
    }

    if (!userId || !mongoose.isValidObjectId(userId)) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please login.",
      });
    }

    const organizationObjectId = new mongoose.Types.ObjectId(organizationId);
    const userObjectId = new mongoose.Types.ObjectId(userId);

    // Use the same active-membership rule as the activities controller.
    const membership = await OrganizationMember.findOne({
      organization: organizationObjectId,
      user: userObjectId,
      status: "active",
    }).lean();

    if (!membership) {
      return res.status(403).json({
        success: false,
        message: "You are not an active member of this organization.",
      });
    }

    // Do not assume the Organization schema has a status field.
    const organization = await Organization.findById(organizationObjectId)
      .select("name")
      .lean();

    if (!organization) {
      return res.status(404).json({
        success: false,
        message: "Organization not found.",
      });
    }

    const allowedRanges = ["7d", "30d", "90d", "all"];
    const range = allowedRanges.includes(req.query.range)
      ? req.query.range
      : "30d";

    const now = new Date();
    let startDate = null;

    if (range !== "all") {
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - Number.parseInt(range, 10));
    }

    // This date range filters tasks created during the selected period.
    const createdDateMatch = startDate
      ? { createdAt: { $gte: startDate, $lte: now } }
      : {};

    // Completion metrics use completedAt, not updatedAt.
    const completedDateMatch = startDate
      ? { completedAt: { $gte: startDate, $lte: now } }
      : {};

    const [
      totalProjects,
      activeProjects,
      totalTasks,
      taskStatus,
      completedTasks,
      overdueTasks,
      projectPerformance,
      completionTrend,
      teams,
      workloadData,
      recentActivities,
    ] = await Promise.all([
      Project.countDocuments({
        organization: organizationObjectId,
        status: { $ne: "archived" },
      }),

      Project.countDocuments({
        organization: organizationObjectId,
        status: "active",
      }),

      Task.countDocuments({
        organization: organizationObjectId,
        ...createdDateMatch,
      }),

      Task.aggregate([
        {
          $match: {
            organization: organizationObjectId,
            ...createdDateMatch,
          },
        },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),

      Task.countDocuments({
        organization: organizationObjectId,
        status: "done",
        ...completedDateMatch,
      }),

      Task.countDocuments({
        organization: organizationObjectId,
        ...createdDateMatch,
        status: { $ne: "done" },
        dueDate: { $lt: now },
      }),

      Project.aggregate([
        {
          $match: {
            organization: organizationObjectId,
            status: { $ne: "archived" },
          },
        },
        {
          $lookup: {
            from: Task.collection.name,
            let: { projectId: "$_id" },
            pipeline: [
              {
                $match: {
                  $expr: { $eq: ["$project", "$$projectId"] },
                  organization: organizationObjectId,
                  ...createdDateMatch,
                },
              },
              {
                $group: {
                  _id: null,
                  totalTasks: { $sum: 1 },
                  completedTasks: {
                    $sum: {
                      $cond: [{ $eq: ["$status", "done"] }, 1, 0],
                    },
                  },
                },
              },
            ],
            as: "taskStats",
          },
        },
        {
          $project: {
            _id: 1,
            name: 1,
            key: 1,
            status: 1,
            totalTasks: {
              $ifNull: [{ $arrayElemAt: ["$taskStats.totalTasks", 0] }, 0],
            },
            completedTasks: {
              $ifNull: [
                { $arrayElemAt: ["$taskStats.completedTasks", 0] },
                0,
              ],
            },
          },
        },
        {
          $addFields: {
            completionRate: {
              $cond: [
                { $gt: ["$totalTasks", 0] },
                {
                  $round: [
                    {
                      $multiply: [
                        { $divide: ["$completedTasks", "$totalTasks"] },
                        100,
                      ],
                    },
                    0,
                  ],
                },
                0,
              ],
            },
          },
        },
        { $sort: { totalTasks: -1, name: 1 } },
      ]),

      Task.aggregate([
        {
          $match: {
            organization: organizationObjectId,
            status: "done",
            completedAt: { $ne: null, ...completedDateMatch.completedAt },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: range === "all" ? "%Y-%m" : "%Y-%m-%d",
                date: "$completedAt",
              },
            },
            completedTasks: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        {
          $project: {
            _id: 0,
            date: "$_id",
            completedTasks: 1,
          },
        },
      ]),

      Team.find({ organizationId: organizationObjectId })
        .populate("leader", "name email")
        .populate("members.user", "name email")
        .lean(),

      Task.aggregate([
        {
          $match: {
            organization: organizationObjectId,
            ...createdDateMatch,
          },
        },
        { $unwind: "$assignees" },
        {
          $group: {
            _id: "$assignees",
            assignedTasks: { $sum: 1 },
            completedTasks: {
              $sum: {
                $cond: [{ $eq: ["$status", "done"] }, 1, 0],
              },
            },
          },
        },
      ]),

      Activity.find({ organization: organizationObjectId })
        .populate("actor", "name email")
        .populate("project", "name")
        .populate("task", "title")
        .sort({ createdAt: -1, _id: -1 })
        .limit(10)
        .lean(),
    ]);

    const workloadMap = new Map(
      workloadData.map((item) => [String(item._id), item])
    );

    const teamWorkload = teams.map((team) => {
      const users = new Map();

      if (team.leader?._id) {
        users.set(String(team.leader._id), team.leader);
      }

      (team.members || []).forEach((member) => {
        if (member.user?._id) {
          users.set(String(member.user._id), member.user);
        }
      });

      return {
        teamId: team._id,
        teamName: team.teamName,
        members: Array.from(users.values()).map((user) => {
          const workload = workloadMap.get(String(user._id));

          return {
            userId: user._id,
            name: user.name || user.email || "Unknown member",
            email: user.email || "",
            assignedTasks: workload?.assignedTasks || 0,
            completedTasks: workload?.completedTasks || 0,
          };
        }),
      };
    });

    const completedInSelectedTaskSet = taskStatus.reduce(
      (total, item) => total + (item._id === "done" ? item.count : 0),
      0
    );

    const completionRate =
      totalTasks > 0
        ? Math.round((completedInSelectedTaskSet / totalTasks) * 100)
        : 0;

    return res.status(200).json({
      success: true,
      message: "Leader report analytics fetched successfully.",
      data: {
        organization,
        range,
        summary: {
          totalProjects,
          activeProjects,
          totalTasks,
          completedTasks,
          overdueTasks,
          completionRate,
          totalTeams: teams.length,
        },
        taskStatus: taskStatus.map((item) => ({
          status: item._id,
          count: item.count,
        })),
        projectPerformance,
        completionTrend,
        teamWorkload,
        recentActivities,
      },
    });
  } catch (error) {
    console.error("========== LEADER ANALYTICS ERROR ==========");
    console.error("Error name:", error.name);
    console.error("Error message:", error.message);
    console.error("Stack:", error.stack);
    console.error("=============================================");

    return res.status(500).json({
      success: false,
      message: "Failed to fetch leader report analytics.",
      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : undefined,
    });
  }
};
