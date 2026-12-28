import request from "supertest";
import { expect, it } from "vitest";
import { ContactMessage } from "../src/modules/contact/contact.model.js";
import { signAccessToken } from "../src/modules/auth/token.service.js";
import { PASSWORD, app, as, mongoose, newBusiness, useDatabase } from "./setup/app.js";

useDatabase();
const body = { name: "Ravi Patel", phone: "98765 43210", email: "", business: "Ravi Embroidery", topic: "demo", message: "Please show me a demo." };

it("stores a contact message that only the super admin can read", async () => {
  await request(app).post("/api/v1/public/contact").send({ ...body, status: "done" }).expect(201);
  await request(app).post("/api/v1/public/contact").send({ ...body, trap: "spam" }).expect(201);
  expect(await ContactMessage.countDocuments()).toBe(1);

  const biz = await newBusiness();
  await biz.api.get("/admin/messages", 403);
  const admin = await mongoose.model("User").create({ name: "Admin", email: "root@example.com", phone: "9822222222", password: PASSWORD, role: "super_admin", isEmailVerified: true }), api = as(signAccessToken(admin));
  const { items } = await api.get("/admin/messages?status=pending&topic=demo&q=ravi");
  expect(items).toHaveLength(1);
  expect(items[0].phone).toBe("9876543210");
  await api.patch(`/admin/messages/${items[0]._id}/status`, { status: "done" });
  expect((await api.get("/admin/messages?status=pending")).items).toHaveLength(0);
});

it("rejects a bad contact message", async () => {
  for (const bad of [{ name: "" }, { phone: "12" }, { email: "nope" }, { message: "" }, { topic: "x" }, { name: { $gt: "" } }])
    await request(app).post("/api/v1/public/contact").send({ ...body, ...bad }).expect(400);
});
