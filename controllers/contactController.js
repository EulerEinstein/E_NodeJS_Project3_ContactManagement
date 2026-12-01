const asyncHandler = require("express-async-handler");
const contactService = require("../services/contactService");
const { prepareResponse } = require("../middleware/responseInterceptor");

const getContacts = asyncHandler(async (req, res, next) => {
  const contacts = await contactService.findContactsByUserId(req.user.id);
  prepareResponse(res, 200, contacts);
  next();
});

const createContact = asyncHandler(async (req, res, next) => {
  const { name, email, phone } = req.body;

  const contact = await contactService.createContact({
    name,
    email,
    phone,
    user_id: req.user.id,
  });

  prepareResponse(res, 201, contact);
  next();
});

const getContact = asyncHandler(async (req, res, next) => {
  const contact = await contactService.findContactById(req.params.id);

  if (!contact) {
    res.status(404);
    throw new Error("Contact not found");
  }

  if (contact.user_id.toString() !== req.user.id) {
    res.status(403);
    throw new Error("User is not allowed to view another user's contact");
  }

  prepareResponse(res, 200, contact);
  next();
});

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
