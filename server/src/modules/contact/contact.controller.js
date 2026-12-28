import { handle } from "../../core/context.js";
import * as service from "./contact.service.js";

export const createMessage = handle((ctx, req) => service.createMessage(req.body), "Thank you. We received your message.", 201);
export const listMessages = handle((ctx, req) => service.listMessages(req.query));
export const setMessageStatus = handle((ctx, req) => service.setMessageStatus(req.params.id, req.body.status), "Saved");
