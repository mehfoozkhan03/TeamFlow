
const { UserModel } = require("../Model/User.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

require("dotenv").config({
  path: ".env.production",
});

// ================= SIGNUP =================

const Signup = async (req, res) => {
  try {
    const { password, ...rest } = req.body;

    if (!password) {
      return res.status(400).json({
        success: false,
        msg: "Password is required",
      });
    }

    const saltRounds = Number(process.env.salt) || 10;

    const salt = await bcrypt.genSalt(saltRounds);
    const hashedPassword = await bcrypt.hash(password, salt);

    const userValue = await UserModel.create({
      ...rest,
      password: hashedPassword,
    });

    return res.status(201).json({
      success: true,
      msg: "Signup successful",
      userValue,
    });

  } catch (error) {
    console.error("Signup error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        msg: "User already exists",
      });
    }

    return res.status(500).json({
      success: false,
      msg: "Something went wrong during signup",
    });
  }
};


// ================= LOGIN =================

const Login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        msg: "Please provide email and password",
      });
    }

    const presentUser = await UserModel.findOne({ email });

    if (!presentUser) {
      return res.status(404).json({
        success: false,
        msg: "Please signup first",
      });
    }

    const result = await bcrypt.compare(
      password,
      presentUser.password
    );

    if (!result) {
      return res.status(401).json({
        success: false,
        msg: "Please enter correct email or password",
      });
    }

    if (!process.env.privateKey) {
      return res.status(500).json({
        success: false,
        msg: "JWT configuration error",
      });
    }

    const token = jwt.sign(
      {
        userId: presentUser._id,
        email: presentUser.email,
      },
      process.env.privateKey,
      { expiresIn: "1d" }
    );

    const isProduction = process.env.NODE_ENV === "production";

    return res
      .cookie("token", token, {
        httpOnly: true,
        secure: isProduction,
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000,
        path: "/",
      })
      .status(200)
      .json({
        success: true,
        msg: "Login successful",
        user: {
          id: presentUser._id,
          email: presentUser.email,
        },
      });

  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      msg: "Something went wrong during login",
    });
  }
};


// ================= GET ME =================

const GetMe = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        msg: "Unauthorized",
      });
    }

    const user = await UserModel.findById(userId).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        msg: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      msg: "User details fetched successfully",
      user,
    });

  } catch (error) {
    console.error("GetMe error:", error);

    return res.status(500).json({
      success: false,
      msg: "Failed to fetch user details",
    });
  }
};

module.exports = {
  Signup,
  Login,
  GetMe,
};
