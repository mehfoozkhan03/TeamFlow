
const crypto = require("crypto");

const generateOrgCode = (organizationName) => {
  const prefix = organizationName
    .trim()
    .split(/\s+/)[0]
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase();

  if (!prefix) {
    throw new Error("Invalid organization name");
  }

  const randomCode = crypto
    .randomBytes(6)
    .toString("hex")
    .toUpperCase();

  return `${prefix}-${randomCode}`;
};

module.exports = generateOrgCode;
