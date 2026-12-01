/**
 * @openapi
 * components:
 *   schemas:
 *     CreateContactDto:
 *       type: object
 *       required:
 *         - name
 *         - email
 *         - phone
 *       properties:
 *         name:
 *           type: string
 *           default: Ada Lovelace
 *         email:
 *           type: string
 *           default: ada@example.com
 *         phone:
 *           type: string
 *           default: "+60 12-345 6789"
 *     UpdateContactDto:
 *       type: object
 *       description: Send at least one field. Fields you leave out keep their stored value. user_id in the body is ignored.
 *       properties:
 *         name:
 *           type: string
 *           default: Ada King
 *         email:
 *           type: string
 *           default: ada.king@example.com
 *         phone:
 *           type: string
 *           default: "+60 19-876 5432"
 *     ContactDto:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: 665f1c2ab7e4a1d2c3b4a5f6
 *         user_id:
 *           type: string
 *           description: The owner. Taken from the token, never from the request body.
 *           example: 665f1b9eb7e4a1d2c3b4a5f0
 *         name:
 *           type: string
 *           example: Ada Lovelace
 *         email:
 *           type: string
 *           example: ada@example.com
 *         phone:
 *           type: string
 *           example: "+60 12-345 6789"
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *         __v:
 *           type: integer
 *           description: Mongoose version key.
 *           example: 0
 */
const mongoose = require("mongoose");

// One document per address-book entry in the "contacts" collection.
const contactSchema = mongoose.Schema(
  {
    // The user who owns this contact. One user has many contacts.
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
    name: {
      type: String,
      required: [true, "Please add the contact name"],
    },
    email: {
      type: String,
      required: [true, "Please add the contact email address"],
    },
    phone: {
      type: String,
      required: [true, "Please add the contact phone number"],
    },
  },
  {
    // Adds createdAt and updatedAt automatically.
    timestamps: true,
  }
);

module.exports = mongoose.model("Contact", contactSchema);