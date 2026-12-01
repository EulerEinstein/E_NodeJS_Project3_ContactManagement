/**
 * @openapi
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *       description: The accessToken from POST /api/users/login. It expires after 15 minutes.
 *   schemas:
 *     ErrorDto:
 *       type: object
 *       description: The JSON that middleware/errorHandler.js sends for every failed call.
 *       properties:
 *         title:
 *           type: string
 *           example: Not Found
 *         message:
 *           type: string
 *           example: Contact not found
 *         stackTrace:
 *           type: string
 *   responses:
 *     BadRequest:
 *       description: A required field is missing, or the data failed validation.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ErrorDto"
 *     Unauthorized:
 *       description: The token is missing, bad, or expired, or the login details are wrong.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ErrorDto"
 *     Forbidden:
 *       description: The contact belongs to another user.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ErrorDto"
 *     NotFound:
 *       description: No contact has this id. A badly formed id is also 404.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ErrorDto"
 *     ServerError:
 *       description: An unexpected error, such as the database being unreachable.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ErrorDto"
 */

// One place to load every model. The comment above holds the API docs
// pieces that are shared by all routes.
module.exports = {
  User: require("./userModel"),
  Contact: require("./contactModel"),
};
