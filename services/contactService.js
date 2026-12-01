const Contact = require("../models/contactModel");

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

const findContactById = (id) => {
  return Contact.findById(id);
};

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
