const express = require("express");

const {
  Signup,
  Login,
  GetMe,
} = require("../Controller/Users.Controller");

const { protect } = require("../Middleware/AuthMiddleware");

const UserRoutes = express.Router();

// Test route
UserRoutes.get("/", (req, res) => {
  res.send("This is user page data");
});

// Signup
UserRoutes.post("/signup", Signup);

// Login
UserRoutes.post("/login", Login);

// Get logged-in user
UserRoutes.get("/me", protect, GetMe);

module.exports = { UserRoutes };