import { describe, expect, it } from "vitest";
import { FIELDS } from "../src/site/forms.js";
import { loadPage } from "../src/site/pages.jsx";
import { APP_PAGES, PAGE_FILES } from "../src/site/paths.js";
import * as money from "../src/resources/money.jsx";
import * as people from "../src/resources/people.jsx";
import * as work from "../src/resources/production.jsx";
import * as sales from "../src/resources/sales.jsx";

const REAL = {
  "/orders": sales.orders, "/quotations": sales.quotations, "/parties": sales.parties, "/rate-cards": sales.rateCards,
  "/production": work.production, "/subcontract": work.subcontract, "/machines": work.machines, "/maintenance": work.maintenance,
  "/inventory": work.items, "/movements": work.movements, "/purchases": work.purchaseOrders, "/warehouses": work.warehouses,
  "/payments": money.payments, "/expenses": money.expenses, "/loans": money.loans,
  "/employees": people.employees, "/leave": people.leaves, "/advances": people.advances,
};

describe("website pages", () => {
  it("lists the same fields as the real forms", () => {
    const expected = Object.fromEntries(Object.entries(REAL).map(([path, { form }]) => [path, Array.isArray(form)
      ? form.filter((f) => f.label && !f.show && !f.virtual && f.type !== "note").slice(0, 8).map((f) => f.label + (f.required ? "*" : ""))
      : []]));
    expect(FIELDS).toEqual(expected);
  });
  it("finds the page file of every website address", async () => {
    for (const path of ["/features", "/features/orders", "/how-it-works", "/about/", "/faq", "/contact"]) expect(await loadPage(path), path).toBeTypeOf("function");
    expect(loadPage("/")).toBeUndefined();
    expect(loadPage("/dashboard")).toBeUndefined();
    expect(PAGE_FILES).toHaveLength(6);
  });
  it("tells app addresses from website ones", () => {
    const app = new RegExp(APP_PAGES, "i");
    for (const path of ["/dashboard", "/invoices/1", "/studio/2", "/profile"]) expect(app.test(path), path).toBe(true);
    for (const path of ["/", "/features/orders", "/how-it-works", "/about", "/faq", "/contact", "/approve/x", "/login"]) expect(app.test(path), path).toBe(false);
  });
});
