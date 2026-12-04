
const router = require("express").Router();

const c = require("../Controller/organizations.controller");
const { protect } = require("../Middleware/AuthMiddleware");

// Create organization
router.post("/createOrg", protect, c.createOrganization);

// Join organization
router.post("/joinOrg", protect, c.joinOrganization);

// Get my organizations
router.get("/getOrg", protect, c.getMyOrganizations);

// Organization dashboard
router.get(
  "/:organizationId/dashboard",
  protect,
  c.getOrganizationDashboard
);

// Get organization details
router.get("/:organizationId", protect, c.getOrganizationById);

// Update organization
router.patch("/:organizationId", protect, c.updateOrganization);

// Archive organization
router.delete("/:organizationId", protect, c.deleteOrganization);

// Organization dashboard
router.get(
  "/:organizationId/dashboard",
  protect,
  c.getOrganizationDashboard
);

// Leader report analytics
router.get(
  "/:organizationId/reports/analytics",
  protect,
  c.getLeaderReportAnalytics
);

// Get organization details
router.get(
  "/:organizationId",
  protect,
  c.getOrganizationById
);

module.exports = router;
