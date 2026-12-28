import mongoose from "mongoose";

export const CONTACT_TOPICS = ["demo", "setup", "help", "other"];

// A message sent from the website's contact page. Only the super admin reads these.
const contactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, default: "" },
    business: { type: String, default: "" },
    city: { type: String, default: "" },
    topic: { type: String, enum: CONTACT_TOPICS, default: "other" },
    message: { type: String, required: true },
    status: { type: String, enum: ["pending", "done"], default: "pending" },
  },
  { timestamps: true }
);
contactSchema.index({ createdAt: -1 });

export const ContactMessage = mongoose.model("ContactMessage", contactSchema);
