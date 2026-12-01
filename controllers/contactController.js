const asyncHandler = require("express-async-handler");
const contactService = require("../services/contactService");
const { prepareResponse } = require("../middleware/responseInterceptor");

// Every route here is private. validateToken runs first and sets req.user,
// so each query is limited to the logged-in user's own contacts.

//@desc Get all contacts of the logged-in user
//@route GET /api/contacts
//@access private
const getContacts = asyncHandler(async (req, res, next) => {
  // An empty address book is 200 with [].
  const contacts = await contactService.findContactsByUserId(req.user.id);
  prepareResponse(res, 200, contacts);
  next();
});

//@desc Create a contact
//@route POST /api/contacts
//@access private
const createContact = asyncHandler(async (req, res, next) => {
  const { name, email, phone } = req.body;

  // The owner comes from the token, never from the request body.
  const contact = await contactService.createContact({
    name,
    email,
    phone,
    user_id: req.user.id,
  });

  prepareResponse(res, 201, contact);
  next();
});

//@desc Get one contact
//@route GET /api/contacts/:id
//@access private
const getContact = asyncHandler(async (req, res, next) => {
  const contact = await contactService.findContactById(req.params.id);

  if (!contact) {
    res.status(404);
    throw new Error("Contact not found");
  }

  // user_id is an ObjectId and req.user.id is a string, so compare as strings.
  if (contact.user_id.toString() !== req.user.id) {
    res.status(403);
    throw new Error("User is not allowed to view another user's contact");
  }

  prepareResponse(res, 200, contact);
  next();
});

//@desc Update a contact
//@route PUT /api/contacts/:id
//@access private
const updateContact = asyncHandler(async (req, res, next) => {
  const contact = await contactService.findContactById(req.params.id);

  if (!contact) {
    res.status(404);
    throw new Error("Contact not found");
  }

  if (contact.user_id.toString() !== req.user.id) {
    res.status(403);
    throw new Error("User is not allowed to update another user's contact");
  }

  // Copy only the fields that were sent. Passing req.body straight through
  // would let a client change user_id and take over the contact.
  const { name, email, phone } = req.body;
  const updates = {};
  if (name) updates.name = name;
  if (email) updates.email = email;
  if (phone) updates.phone = phone;

  const updatedContact = await contactService.updateContactById(
    req.params.id,
    updates
  );
  prepareResponse(res, 200, updatedContact);
  next();
});

//@desc Delete a contact
//@route DELETE /api/contacts/:id
//@access private
const deleteContact = asyncHandler(async (req, res, next) => {
  const contact = await contactService.findContactById(req.params.id);

  if (!contact) {
    res.status(404);
    throw new Error("Contact not found");
  }

  if (contact.user_id.toString() !== req.user.id) {
    res.status(403);
    throw new Error("User is not allowed to delete another user's contact");
  }

  await contactService.deleteContactById(req.params.id);

  // Send back the copy loaded before the delete, so the client sees what was removed.
  prepareResponse(res, 200, contact);
  next();
});

module.exports = {
  getContacts,
  createContact,
  getContact,
  updateContact,
  deleteContact,
};
