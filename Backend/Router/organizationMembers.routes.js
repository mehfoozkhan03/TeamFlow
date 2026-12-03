
const express = require("express");
const router = express.Router();

const {
  listMembers,
  getMember,
  updateMemberRole,
  removeMember,
  leaveOrganization,
} = require("../Controller/organizationMembers.controller");

const { protect } = require("../Middleware/AuthMiddleware");

// Validate imported controllers and middleware
if (
  typeof protect !== "function" ||
  typeof listMembers !== "function" ||
  typeof getMember !== "function" ||
  typeof updateMemberRole !== "function" ||
  typeof removeMember !== "function" ||
  typeof leaveOrganization !== "function"
) {
  throw new Error(
    "Invalid organizationMembers controller export or authentication middleware"
  );
}

// ================= ORGANIZATION MEMBERS =================

// GET: List organization members
router.get(
  "/organizations/:organizationId/members",
  protect,
  listMembers
);

// GET: Get specific member
router.get(
  "/organizations/:organizationId/members/:memberId",
  protect,
  getMember
);

// PATCH: Update member role
router.patch(
  "/organizations/:organizationId/members/:memberId/role",
  protect,
  updateMemberRole
);

// DELETE: Remove organization member
router.delete(
  "/organizations/:organizationId/members/:memberId",
  protect,
  removeMember
);

// DELETE: Leave organization
router.delete(
  "/organizations/:organizationId/leave",
  protect,
  leaveOrganization
);

module.exports = router;
