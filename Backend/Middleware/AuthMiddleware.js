
const jwt = require("jsonwebtoken");

const protect = (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        msg: "Access denied. Token required",
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.privateKey
    );

    req.user = {
      ...decoded,
      _id: decoded.userId,
    };

    next();

  } catch (error) {
    console.error("Auth error:", error.message);

    return res.status(401).json({
      success: false,
      msg: "Invalid or expired token",
    });
  }
};

module.exports = { protect };
