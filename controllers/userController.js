const asyncHandler = require("express-async-handler");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const userService = require("../services/userService");
const { prepareResponse } = require("../middleware/responseInterceptor");

//@desc Register a user
//@route POST /api/users/register
//@access public
const registerUser = asyncHandler(async (req, res, next) => {
  const { username, email, password } = req.body;

  // One account per email.
  const userAvailable = await userService.findUserByEmail(email);
  if (userAvailable) {
    res.status(400);
    throw new Error("User already registered!");
  }

  // Store a bcrypt hash, never the raw password. 10 is the cost factor.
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

  // The password is left out of the response on purpose.
  prepareResponse(res, 201, {
    _id: user.id,
    email: user.email,
    username: user.username,
  });
  next();
});

//@desc Login a user
//@route POST /api/users/login
//@access public
const loginUser = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;
  const user = await userService.findUserByEmail(email);

  // bcrypt.compare hashes the typed password and checks it against the stored hash.
  if (user && (await bcrypt.compare(password, user.password))) {
    // Sign a token that carries who the user is. It expires in 15 minutes.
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
    // Same message for an unknown email and a wrong password, so a caller
    // cannot find out which emails are registered.
    res.status(401);
    throw new Error("email or password is not valid");
  }
});

//@desc Current user information
//@route GET /api/users/current
//@access private
const currentUser = asyncHandler(async (req, res, next) => {
  // validateToken already put { username, email, id } from the token on req.user.
  prepareResponse(res, 200, req.user);
  next();
});

module.exports = {
  registerUser,
  loginUser,
  currentUser,
};
