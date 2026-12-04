const Team = require("../Model/team.model");
const mongoose = require("mongoose");

const organizationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    organizationCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    logoUrl: {
      type: String,
      trim: true,
      default: "",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    status: {
      type: String,
      enum: ["active", "suspended", "deleted"],
      default: "active",
    },

    timezone: {
      type: String,
      default: "UTC",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Unique organization slug
organizationSchema.index(
  { slug: 1 },
  { unique: true }
);

const Organization = mongoose.model(
  "Organization",
  organizationSchema
);

module.exports = Organization;
