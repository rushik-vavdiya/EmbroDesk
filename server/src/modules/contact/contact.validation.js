import { str, z } from "../../core/validation.js";
import { emailField, nameField, phoneField } from "../auth/auth.validation.js";
import { CONTACT_TOPICS } from "./contact.model.js";

export const contactSchema = z.object({
  name: nameField,
  phone: phoneField,
  email: z.union([z.literal(""), emailField.pipe(z.string().max(120, "Text is too long"))]).default(""),
  business: str(120).default(""),
  city: str(80).default(""),
  topic: z.enum(CONTACT_TOPICS).default("other"),
  message: z.string("This field is required").trim().min(5, "Write a few words in your message").max(2000, "Text is too long"),
  trap: z.string().max(200).optional(), // left empty by people; filled by spam robots
});

export const contactStatusSchema = z.object({ status: z.enum(["pending", "done"]) });
