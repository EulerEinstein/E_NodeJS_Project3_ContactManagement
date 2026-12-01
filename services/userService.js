const User = require("../models/userModel");

// The only place that talks to the users collection.

// Resolves to null when no user has this email.
const findUserByEmail = (email) => {
  return User.findOne({ email });
};

// The password passed in must already be hashed by the controller.
const createUser = ({ username, email, password }) => {
  return User.create({
    username,
    email,
    password,
  });
};

module.exports = { findUserByEmail, createUser };
