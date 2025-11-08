import {
  listContacts,
  getContactById,
  removeContact,
  addContact,
  updateContact as svcUpdateContact,
} from "../services/contactsServices.js";
import HttpError from "../helpers/HttpError.js";


export const getAllContacts = async (req, res, next) => {
  try {
    const data = await listContacts();
    res.status(200).json(data);
  } catch (e) {
    next(e);
  }
};

export const getOneContact = async (req, res, next) => {
  try {
    const { id } = req.params;
    const contact = await getContactById(id);
    if (!contact) {
      return res.status(404).json({ message: "Not found" });
    }
    res.status(200).json(contact);
  } catch (e) {
    next(e);
  }
};

export const deleteContact = async (req, res, next) => {
  try {
    const { id } = req.params;
    const removed = await removeContact(id);
    if (!removed) {
      return res.status(404).json({ message: "Not found" });
    }
    res.status(200).json(removed);
  } catch (e) {
    next(e);
  }
};

export const createContact = async (req, res, next) => {
  try {
    const created = await addContact(req.body);
    res.status(201).json(created);
  } catch (e) {
    next(e);
  }
};

export const updateContact = async (req, res, next) => {
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      return res
        .status(400)
        .json({ message: "Body must have at least one field" });
    }

    const { id } = req.params;
    const updated = await svcUpdateContact(id, req.body);
    if (!updated) {
      return res.status(404).json({ message: "Not found" });
    }
    res.status(200).json(updated);
  } catch (e) {
    next(e);
  }
};
