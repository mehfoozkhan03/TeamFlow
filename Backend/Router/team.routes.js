const router = require("express").Router();

const {
  createTeam,
  joinTeam,
  getOrganizationTeams,
  getMyTeams,
} = require("../Controller/team.controller");

const { protect } = require("../Middleware/AuthMiddleware");

// IMPORTANT: Put this route before /:orgId
router.get("/my-teams", protect, getMyTeams);

router.post("/:orgId/create", protect, createTeam);
router.post("/:orgId/join", protect, joinTeam);
router.get("/:orgId", protect, getOrganizationTeams);

module.exports = router;