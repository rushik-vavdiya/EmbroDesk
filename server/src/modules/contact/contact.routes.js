import { Router } from "express";
import { contactLimiter } from "../../middlewares/rateLimit.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { createMessage } from "./contact.controller.js";
import { contactSchema } from "./contact.validation.js";

// Public: anyone can send a message. Reading them is under /admin/messages.
const router = Router();
router.post("/", contactLimiter, validate(contactSchema), createMessage);
export default router;
