/**
 * @openapi
 * components:
 *   schemas:
 *     CreateUserDto:
 *       type: object
 *       required:
 *         - username
 *         - email
 *         - password
 *       properties:
 *         username:
 *           type: string
 *           default: ada
 *         email:
 *           type: string
 *           default: ada@example.com
 *         password:
 *           type: string
 *           format: password
 *           default: secret123
 *     LoginDto:
 *       type: object
 *       required:
 *         - email
 *         - password
 *       properties:
 *         email:
 *           type: string
 *           default: ada@example.com
 *         password:
 *           type: string
 *           format: password
 *           default: secret123
 *     UserDto:
 *       type: object
 *       description: What register sends back. The password is never included.
 *       properties:
 *         _id:
 *           type: string
 *           example: 665f1b9eb7e4a1d2c3b4a5f0
 *         username:
 *           type: string
 *           example: ada
 *         email:
 *           type: string
 *           example: ada@example.com
 *     CurrentUserDto:
 *       type: object
 *       description: The user stored inside the access token. Note the key is id, not _id.
 *       properties:
 *         id:
 *           type: string
 *           example: 665f1b9eb7e4a1d2c3b4a5f0
 *         username:
 *           type: string
 *           example: ada
 *         email:
 *           type: string
 *           example: ada@example.com
 *     AccessTokenDto:
 *       type: object
 *       properties:
 *         accessToken:
 *           type: string
 *           description: A JWT that expires after 15 minutes. Send it as "Authorization Bearer <token>".
 */
const mongoose = require("mongoose");

const userSchema = mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, "Please add the username"],
    },
    email: {
      type: String,
      required: [true, "Please add the user email address"],
      unique: true,
    },
    password: {
      type: String,
      required: [true, "Please add the user password"],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("User", userSchema);