import { ApiError } from "../../utils/ApiError.js";
import { escapeRegex, listQuery, parse } from "../../core/validation.js";
import { CONTACT_TOPICS, ContactMessage } from "./contact.model.js";

export const createMessage = async ({ trap, ...data }) => {
  if (!trap) await ContactMessage.create(data);
  return null;
};

export const listMessages = async (query) => {
  const { page, limit, q } = parse(listQuery, query);
  const filter = {};
  if (q) { const s = new RegExp(escapeRegex(q), "i"); filter.$or = ["name", "phone", "email", "business", "city", "message"].map((k) => ({ [k]: s })); }
  if (["pending", "done"].includes(query.status)) filter.status = query.status;
  if (CONTACT_TOPICS.includes(query.topic)) filter.topic = query.topic;
  const [items, total] = await Promise.all([ContactMessage.find(filter).sort("-createdAt").skip((page - 1) * limit).limit(limit).lean(), ContactMessage.countDocuments(filter)]);
  return { items, total, page, limit, pages: Math.max(1, Math.ceil(total / limit)) };
};

export const setMessageStatus = async (id, status) => {
  const message = await ContactMessage.findByIdAndUpdate(id, { status }, { returnDocument: "after" }).lean();
  if (!message) throw new ApiError(404, "Record not found");
  return message;
};
