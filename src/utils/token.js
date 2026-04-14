const jwt = require("jsonwebtoken");
const env = require("../config/env");

function generateToken(user) {
  return jwt.sign({ userId: user.id }, env.jwtSecret, { expiresIn: "7d" });
}

module.exports = {
  generateToken
};
