const User = require("../models/userModel");

const findUserByEmail = (email) => {
  return User.findOne({ email });
};

const createUser = ({ username, email, password }) => {
  return User.create({
    username,
    email,
    password,
  });
};

module.exports = { findUserByEmail, createUser };
