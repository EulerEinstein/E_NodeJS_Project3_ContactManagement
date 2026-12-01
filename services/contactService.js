const Contact = require("../models/contactModel");

// The only place that talks to the contacts collection.
// Controllers decide who may do what. These functions only run the query.

// All contacts owned by one user.
const findContactsByUserId = (userId) => {
  return Contact.find({ user_id: userId });
};

const createContact = ({ name, email, phone, user_id }) => {
  return Contact.create({
    name,
    email,
    phone,
    user_id,
  });
};

// Resolves to null when no contact has this id.
const findContactById = (id) => {
  return Contact.findById(id);
};

// returnDocument "after" sends back the saved version, and runValidators
// applies the schema rules to the update as well.
const updateContactById = (id, fields) => {
  return Contact.findByIdAndUpdate(id, fields, {
    returnDocument: "after",
    runValidators: true,
  });
};

const deleteContactById = (id) => {
  return Contact.deleteOne({ _id: id });
};

module.exports = {
  findContactsByUserId,
  createContact,
  findContactById,
  updateContactById,
  deleteContactById,
};
