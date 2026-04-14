const authService = require("../services/auth.service");

async function register(req, res, next) {
  try {
    const data = await authService.register(req.body);
    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data
    });
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const data = await authService.login(req.body);
    res.json({
      success: true,
      message: "Login successful",
      data
    });
  } catch (error) {
    next(error);
  }
}

function getProfile(req, res) {
  res.json({
    success: true,
    data: req.user
  });
}

module.exports = {
  register,
  login,
  getProfile
};
