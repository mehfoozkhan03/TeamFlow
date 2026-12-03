const router = require("express").Router();

// ================= USERS =================
router.use("/users", require("./User.routes").UserRoutes);

// ================= ORGANIZATIONS =================
router.use("/organizations", require("./organization.routes"));

// ================= ORGANIZATION MEMBERS =================
router.use("/", require("./organizationMembers.routes"));

// ================= TEAMS =================
router.use("/teams", require("./team.routes"));

// ================= PROJECTS =================
router.use("/", require("./project.routes"));

// ================= TASKS =================
router.use("/", require("./task.routes"));

// ================= COMMENTS =================
router.use("/", require("./comment.routes"));

// ================= ACTIVITIES =================
router.use("/", require("./activity.routes"));

// ================= NOTIFICATIONS =================
router.use("/notifications", require("./notification.routes"));

// ================= PLANS =================
router.use("/plans", require("./plan.routes"));

// ================= SUBSCRIPTIONS =================
router.use("/", require("./subscription.routes"));

// ================= INVITATIONS =================
router.use("/", require("./invitation.routes"));

// ================= CHATBOT =================
router.use("/chatbot", require("./chatbot.routes"));

module.exports = router;