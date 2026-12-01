const express = require("express");
const {
  getContacts,
  createContact,
  getContact,
  updateContact,
  deleteContact,
} = require("../controllers/contactController");
const validateToken = require("../middleware/validateTokenHandler");
const { requireFields, requireAnyField } = require("../middleware/validateBody");

const router = express.Router();

/**
 * @openapi
 * /api/contacts:
 *   get:
 *     tags:
 *       - Contacts
 *     summary: List my contacts
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: This user's contacts. An empty address book is an empty array.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: "#/components/schemas/ContactDto"
 *       401:
 *         $ref: "#/components/responses/Unauthorized"
 *       500:
 *         $ref: "#/components/responses/ServerError"
 *   post:
 *     tags:
 *       - Contacts
 *     summary: Create a contact
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/CreateContactDto"
 *     responses:
 *       201:
 *         description: Contact created. user_id comes from the token.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ContactDto"
 *       400:
 *         $ref: "#/components/responses/BadRequest"
 *       401:
 *         $ref: "#/components/responses/Unauthorized"
 *       500:
 *         $ref: "#/components/responses/ServerError"
 * /api/contacts/{id}:
 *   parameters:
 *     - name: id
 *       in: path
 *       required: true
 *       description: The contact's _id.
 *       schema:
 *         type: string
 *   get:
 *     tags:
 *       - Contacts
 *     summary: Get one contact
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: The contact, if the logged-in user owns it.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ContactDto"
 *       401:
 *         $ref: "#/components/responses/Unauthorized"
 *       403:
 *         $ref: "#/components/responses/Forbidden"
 *       404:
 *         $ref: "#/components/responses/NotFound"
 *       500:
 *         $ref: "#/components/responses/ServerError"
 *   put:
 *     tags:
 *       - Contacts
 *     summary: Update a contact
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/UpdateContactDto"
 *     responses:
 *       200:
 *         description: The contact after the update.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ContactDto"
 *       400:
 *         $ref: "#/components/responses/BadRequest"
 *       401:
 *         $ref: "#/components/responses/Unauthorized"
 *       403:
 *         $ref: "#/components/responses/Forbidden"
 *       404:
 *         $ref: "#/components/responses/NotFound"
 *       500:
 *         $ref: "#/components/responses/ServerError"
 *   delete:
 *     tags:
 *       - Contacts
 *     summary: Delete a contact
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Contact deleted. The body is the contact that was removed.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ContactDto"
 *       401:
 *         $ref: "#/components/responses/Unauthorized"
 *       403:
 *         $ref: "#/components/responses/Forbidden"
 *       404:
 *         $ref: "#/components/responses/NotFound"
 *       500:
 *         $ref: "#/components/responses/ServerError"
 */


// Every contact route is private, so the token check covers the whole router.
router.use(validateToken);
// "/" is the list and create. "/:id" is one contact.
router
  .route("/")
  .get(getContacts)
  .post(requireFields(["name", "email", "phone"]), createContact);
router
  .route("/:id")
  .get(getContact)
  .put(requireAnyField(["name", "email", "phone"]), updateContact)
  .delete(deleteContact);

module.exports = router;