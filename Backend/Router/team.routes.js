const router = require("express").Router();

const {
  createTeam,
  joinTeam,
} = require("../Controller/team.controller");
const { protect } = require("../Middleware/AuthMiddleware");

// CREATE TEAM
router.post("/:orgId/create", protect, createTeam);

// JOIN TEAM
router.post("/:orgId/join", protect, joinTeam);

module.exports = router;