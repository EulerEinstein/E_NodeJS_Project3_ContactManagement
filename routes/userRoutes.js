
const express = require("express");
const {
  registerUser,
  loginUser,
  currentUser,
} = require("../controllers/userController");
const validateToken = require("../middleware/validateTokenHandler");
const { requireFields } = require("../middleware/validateBody");

const router = express.Router();

/**
 * @openapi
 * /api/users/register:
 *   post:
 *     tags:
 *       - Users
 *     summary: Register a user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/CreateUserDto"
 *     responses:
 *       201:
 *         description: User created. The password is not in the body.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/UserDto"
 *       400:
 *         $ref: "#/components/responses/BadRequest"
 *       500:
 *         $ref: "#/components/responses/ServerError"
 * /api/users/login:
 *   post:
 *     tags:
 *       - Users
 *     summary: Log in and get an access token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/LoginDto"
 *     responses:
 *       200:
 *         description: Login succeeded.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/AccessTokenDto"
 *       400:
 *         $ref: "#/components/responses/BadRequest"
 *       401:
 *         $ref: "#/components/responses/Unauthorized"
 *       500:
 *         $ref: "#/components/responses/ServerError"
 * /api/users/current:
 *   get:
 *     tags:
 *       - Users
 *     summary: Get the logged-in user
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: The user stored in the token. This route does not read the database.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/CurrentUserDto"
 *       401:
 *         $ref: "#/components/responses/Unauthorized"
 */


// Register and login are public. Only /current needs a token.
router.post(
  "/register",
  requireFields(["username", "email", "password"]),
  registerUser
);
router.post("/login", requireFields(["email", "password"]), loginUser);
router.get("/current", validateToken, currentUser);

module.exports = router;