const bcrypt = require("bcryptjs");
const User = require("../models/user.model");
const ApiError = require("../utils/api-error");
const { generateToken } = require("../utils/token");

async function register(payload) {
  const existingUser = await User.findOne({ where: { email: payload.email } });

  if (existingUser) {
    throw new ApiError(409, "Email already exists");
  }

  const hashedPassword = await bcrypt.hash(payload.password, 10);

  const user = await User.create({
    name: payload.name,
    email: payload.email,
    password: hashedPassword
  });

  console.log(`User registered in Postgres with id ${user.id} and email ${user.email}`);

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    },
    token: generateToken(user)
  };
}

async function login(payload) {
  const user = await User.findOne({ where: { email: payload.email } });

  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }

  const isPasswordValid = await bcrypt.compare(payload.password, user.password);

  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid email or password");
  }

  console.log(`User login successful for email ${user.email}`);

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    },
    token: generateToken(user)
  };
}

module.exports = {
  register,
  login
};
