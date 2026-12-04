
const router = require("express").Router();

const {
  createTeam,
  joinTeam,
  getOrganizationTeams,
  getMyTeams,
  getTeamSettings,
} = require("../Controller/team.controller");

const { protect } = require("../Middleware/AuthMiddleware");

// Get logged-in user's teams
router.get("/my-teams", protect, getMyTeams);

// Create and join teams
router.post("/:orgId/create", protect, createTeam);
router.post("/:orgId/join", protect, joinTeam);

// Get one team's settings
router.get("/:orgId/:teamId", protect, getTeamSettings);

// Get all teams in an organization
router.get("/:orgId", protect, getOrganizationTeams);

module.exports = router;
