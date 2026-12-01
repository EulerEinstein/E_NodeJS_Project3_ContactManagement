const asyncHandler = require("express-async-handler");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const userService = require("../services/userService");
const { prepareResponse } = require("../middleware/responseInterceptor");

const registerUser = asyncHandler(async (req, res, next) => {
  const { username, email, password } = req.body;

  const userAvailable = await userService.findUserByEmail(email);
  if (userAvailable) {
    res.status(400);
    throw new Error("User already registered!");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await userService.createUser({
    username,
    email,
    password: hashedPassword,
  });

  if (!user) {
    res.status(400);
    throw new Error("User data is not valid");
  }

  prepareResponse(res, 201, {
    _id: user.id,
    email: user.email,
    username: user.username,
  });
  next();
});

const loginUser = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;
  const user = await userService.findUserByEmail(email);

  if (user && (await bcrypt.compare(password, user.password))) {
    const accessToken = jwt.sign(
      {
        user: {
          username: user.username,
          email: user.email,
          id: user.id,
        },
      },
      process.env.ACCESS_TOKEN_SECERT,
      { expiresIn: "15m" }
    );
    prepareResponse(res, 200, { accessToken });
    next();
  } else {
    res.status(401);
    throw new Error("email or password is not valid");
  }
});

const currentUser = asyncHandler(async (req, res, next) => {
  prepareResponse(res, 200, req.user);
  next();
});

module.exports = {
  registerUser,
  loginUser,
  currentUser,
};
