import { Contact } from "../models/contact.js";

export const listContacts = async () => {
  const rows = await Contact.findAll();
  return rows.map(r => r.toJSON());
};

export const getContactById = async id => {
  const row = await Contact.findByPk(id);
  return row ? row.toJSON() : null;
};

export const removeContact = async id => {
  const row = await Contact.findByPk(id);
  if (!row) return null;
  const removed = row.toJSON();
  await row.destroy();
  return removed;
};

export const addContact = async ({ name, email, phone, favorite }) => {
  const row = await Contact.create({ name, email, phone, favorite });
  return row.toJSON();
};

export const updateContact = async (id, data) => {
  const row = await Contact.findByPk(id);
  if (!row) return null;
  await row.update(data);
  return row.toJSON();
};
