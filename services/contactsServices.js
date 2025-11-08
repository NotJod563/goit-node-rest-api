import fs from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

const contactsPath = path.resolve("db", "contacts.json");

const readContacts = async () => {
  const data = await fs.readFile(contactsPath, "utf8");
  return JSON.parse(data);
};

const writeContacts = async (contacts) => {
  await fs.writeFile(contactsPath, JSON.stringify(contacts, null, 2), "utf8");
};

export const listContacts = async () => {
  return await readContacts();
};

export const getContactById = async (id) => {
  const contacts = await readContacts();
  return contacts.find((c) => c.id === id) || null;
};

export const removeContact = async (id) => {
  const contacts = await readContacts();
  const idx = contacts.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  const [removed] = contacts.splice(idx, 1);
  await writeContacts(contacts);
  return removed;
};

export const addContact = async ({ name, email, phone }) => {
  const contacts = await readContacts();
  const newContact = {
    id: randomUUID(),
    name,
    email,
    phone,
  };
  contacts.push(newContact);
  await writeContacts(contacts);
  return newContact;
};

export const updateContact = async (id, data) => {
  const contacts = await readContacts();
  const idx = contacts.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  contacts[idx] = { ...contacts[idx], ...data };
  await writeContacts(contacts);
  return contacts[idx];
};
