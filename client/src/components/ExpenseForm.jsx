import { useEffect, useRef, useState } from "react";
import { Cog, Droplet, House, IndianRupee, Landmark, Package, Percent, Phone, Plus, Printer, Receipt, Tag, Truck, Users, Wrench, Zap } from "lucide-react";
import toast from "react-hot-toast";
import Button from "./Button.jsx";
import Drawer from "./ui/Drawer.jsx";
import { confirm } from "./ui/Confirm.jsx";
import { Fields, NumberInput, serialize } from "./ui/Form.jsx";
import { useErp } from "../context/BusinessProvider.jsx";
import { useUnsaved } from "../lib/unsaved.js";
import { expenses } from "../resources/money.jsx";
import { newKey, send, useApi } from "../store/index.js";
import { getErrorMessage, getFieldErrors } from "../utils/errors.js";

const COMMON = ["rent", "electricity", "repairs_and_maintenance", "freight_and_transport", "consumables", "office", "staff_welfare"];
const ICONS = { rent: House, electricity: Zap, repairs_and_maintenance: Wrench, freight_and_transport: Truck, consumables: Droplet, office: Printer, telephone_and_internet: Phone, staff_welfare: Users, professional_fees: Receipt, bank_charges: Landmark, interest: Percent, income_tax: IndianRupee, other: Package };
const SHOWN = 7;
// The boxes behind "More details"
const DETAILS = ["taxRate", "machineId", "orderId", "branchId", "reference", "notes"];

const read = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
const keep = (key, value) => { try { localStorage.setItem(key, value); } catch { /* private window: nothing is remembered */ } };

const tile = (on) => `flex min-h-18 flex-col items-center justify-center gap-1.5 rounded-lg border px-1.5 py-2 text-center text-xs font-medium leading-tight ${on ? "border-teal-700 bg-teal-50 text-teal-900 ring-2 ring-teal-700/30" : "border-stone-200 text-stone-700 hover:border-teal-700"}`;
const chip = (on) => `min-h-11 rounded-lg border px-4 text-sm font-medium ${on ? "border-teal-700 bg-teal-50 text-teal-900 ring-2 ring-teal-700/30" : "border-stone-300 text-stone-700 hover:border-teal-700"}`;

// One short screen for an expense: what it was for, how much, and where the money came from.
// The fields and rules are the ones of the Expenses list, so the server receives the same thing.
export default function ExpenseForm({ preset, billFirst, onClose }) {
  const ctx = useErp(), { t, money, today, user, language } = ctx;
  const memory = `expense-account:${user._id || user.id}`;
  const [start] = useState(() => ({ ...expenses.defaults({ today }), ...preset }));
  const [values, setValues] = useState(start), [errors, setErrors] = useState({}), [busy, setBusy] = useState(false);
  const [allCats, setAllCats] = useState(false), [more, setMore] = useState(false);
  const key = useRef(newKey()), again = useRef(false), amountBox = useRef(null), form = useRef(null);
  const cats = useApi("/library/pick"), accountList = useApi("/accounts");
  const accounts = Array.isArray(accountList.data) ? accountList.data : accountList.data?.items || [];

  const dirty = !!(values.amount || values.notes || values.reference || values.bills?.length);
  const flag = useUnsaved(dirty);
  const close = async () => { if (!flag.current || (await confirm({ title: "Discard your changes?", text: "What you typed here will be lost.", action: "Discard" }))) { flag.current = false; onClose(); } };
  const setRow = (fn) => { setErrors({}); setValues(fn); };
  const set = (patch) => setRow((r) => ({ ...r, ...patch }));

  // The account used last time, or else the cash box
  useEffect(() => {
    if (values.accountId || !accounts.length) return;
    const last = read(memory), found = accounts.find((a) => a._id === last) || accounts.find((a) => a.type === "cash") || accounts[0];
    setValues((r) => (r.accountId ? r : { ...r, accountId: found._id }));
  }, [accounts, values.accountId]);
  useEffect(() => { if (preset?.categoryId || preset?.kind === "asset") amountBox.current?.querySelector("input")?.focus(); }, []);

  const rank = (c) => (COMMON.includes(c.code) ? COMMON.indexOf(c.code) : COMMON.length);
  const list = [...(cats.data?.expense_category || [])].sort((a, b) => rank(a) - rank(b));
  const name = (c) => (language === "gu" && c.nameGu) || (language === "hi" && c.nameHi) || t(c.name);
  const shown = allCats ? list : list.filter((c, i) => i < SHOWN || c._id === values.categoryId);
  const asset = values.kind === "asset", later = values._paid === "later";
  const pick = (patch) => { set(patch); setTimeout(() => amountBox.current?.querySelector("input")?.focus(), 0); };

  const field = (k) => expenses.form.find((f) => f.key === k);
  const boxes = (keys) => keys.map(field).filter(Boolean);
  const total = (values.amount || 0) + Math.round(((values.amount || 0) * (values.taxRate || 0)) / 100);

  const show = (found) => {
    if (Object.keys(found).some((k) => DETAILS.includes(k))) setMore(true);
    setErrors(found);
    setTimeout(() => form.current?.querySelector("[aria-invalid=true], .control-error, [data-error]")?.scrollIntoView({ block: "center" }), 0);
  };
  const save = async (e) => {
    e.preventDefault(); e.stopPropagation();
    const found = {};
    if (!asset && !values.categoryId) found.categoryId = "Choose a category";
    if (!(values.amount > 0)) found.amount = "Enter an amount";
    if (later && !values.partyId) found.partyId = "This field is required";
    if (!later && !values.accountId) found.accountId = "This field is required";
    if (!values.day) found.day = "This field is required";
    if (Object.keys(found).length) return show(found);
    setBusy(true);
    try {
      await send("post", "/expenses", serialize(expenses.form, values, ctx), { key: key.current });
    } catch (error) {
      show(getFieldErrors(error));
      toast.error(getErrorMessage(error));
      return setBusy(false);
    }
    setBusy(false);
    if (!later) keep(memory, values.accountId?._id || values.accountId);
    const category = list.find((c) => c._id === values.categoryId);
    toast.success(t("{{name}} {{amount}} saved", { name: asset ? t("Machine or equipment purchase") : category ? name(category) : t("Expense"), amount: money(total) }));
    flag.current = false;
    if (!again.current) return onClose();
    // Next entry keeps the date and the account; the rest starts empty
    key.current = newKey();
    setMore(false);
    setValues({ ...expenses.defaults({ today }), day: values.day, _paid: values._paid, accountId: values.accountId, branchId: values.branchId });
    form.current?.closest(".overflow-y-auto")?.scrollTo({ top: 0 });
  };

  const error = (k) => errors[k] && <p data-error className="mt-1.5 text-sm text-red-700">{t(errors[k])}</p>;
  const bill = <Fields fields={boxes(["bills"])} row={values} setRow={setRow} errors={errors} />;
  const account = values.accountId?._id || values.accountId;

  return (
    <Drawer title={t("Add expense")} onClose={close}>
      <form ref={form} onSubmit={save} noValidate className="flex min-h-full flex-col">
        <div className="flex-1 space-y-5 p-4 sm:p-5">
          {billFirst && bill}
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">{t("What was it for?")}</legend>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {shown.map((c) => { const Icon = ICONS[c.code] || Tag, on = !asset && values.categoryId === c._id; return <button key={c._id} type="button" aria-pressed={on} onClick={() => pick({ kind: "expense", categoryId: c._id })} className={tile(on)}><Icon aria-hidden className="size-5" />{name(c)}</button>; })}
              <button type="button" aria-pressed={asset} onClick={() => pick({ kind: "asset", categoryId: undefined })} className={tile(asset)}><Cog aria-hidden className="size-5" />{t("New machine")}</button>
              {list.length > SHOWN && <button type="button" aria-expanded={allCats} onClick={() => setAllCats(!allCats)} className={`${tile(false)} border-dashed text-teal-800`}><Plus aria-hidden className={`size-5 ${allCats ? "rotate-45" : ""}`} />{t(allCats ? "Show less" : "Show all")}</button>}
            </div>
            {asset && <p className="mt-2 text-xs text-stone-500">{t("Equipment is an asset. It reaches the profit report only through depreciation.")}</p>}
            {error("categoryId")}
          </fieldset>

          <div ref={amountBox}>
            <label htmlFor="expense-amount" className="mb-1.5 block text-sm font-semibold">{t(values.taxRate ? "Amount before tax" : "Amount")}</label>
            <div className="relative">
              <span aria-hidden className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-2xl text-stone-400">₹</span>
              <NumberInput id="expense-amount" factor={100} invalid={errors.amount} value={values.amount} onChange={(amount) => set({ amount })} className="!h-16 pl-10 !text-3xl font-semibold" />
            </div>
            {values.taxRate > 0 && values.amount > 0 && <p className="mt-1.5 text-sm text-stone-600">{t("Total with tax")}: <b>{money(total)}</b></p>}
            {error("amount")}
          </div>

          <Fields fields={boxes(["day"])} row={values} setRow={setRow} errors={errors} />

          <fieldset>
            <legend className="mb-2 text-sm font-semibold">{t("Payment")}</legend>
            <div className="flex flex-wrap gap-2">
              <button type="button" aria-pressed={!later} onClick={() => set({ _paid: "now" })} className={chip(!later)}>{t("Paid now")}</button>
              <button type="button" aria-pressed={later} onClick={() => set({ _paid: "later" })} className={chip(later)}>{t("To be paid later")}</button>
            </div>
          </fieldset>

          {later ? <Fields fields={boxes(["partyId"])} row={values} setRow={setRow} errors={errors} /> : (
            <fieldset>
              <legend className="mb-2 text-sm font-semibold">{t("Paid from")}</legend>
              <div className="flex flex-wrap gap-2">
                {accounts.map((a) => <button key={a._id} type="button" aria-pressed={account === a._id} onClick={() => set({ accountId: a._id })} className={chip(account === a._id)}>{a.name}</button>)}
              </div>
              {accountList.data && !accounts.length && <p className="text-sm text-amber-800">{t("Add a cash or bank account first, on the Accounts screen.")}</p>}
              {error("accountId")}
            </fieldset>
          )}

          {!billFirst && bill}

          <button type="button" aria-expanded={more} onClick={() => setMore(!more)} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-dashed border-stone-300 text-sm font-medium text-teal-800 hover:border-teal-700 hover:bg-teal-50"><Plus aria-hidden className={`size-4 ${more ? "rotate-45" : ""}`} />{t(more ? "Fewer details" : "More details")}</button>
          {more && <Fields fields={boxes(DETAILS)} row={values} setRow={setRow} errors={errors} />}
        </div>
        <div className="sticky bottom-0 flex flex-wrap gap-2 border-t border-stone-200 bg-white px-4 py-3 sm:justify-end sm:px-5">
          {/* "Save" is first in the page, so the Enter key uses it */}
          <Button type="submit" size="xl" loading={busy} className="flex-1 sm:order-2 sm:flex-none" onClick={() => { again.current = false; }}>{t("Save")}</Button>
          <Button type="submit" size="xl" variant="secondary" disabled={busy} className="flex-1 sm:order-1 sm:flex-none" onClick={() => { again.current = true; }}>{t("Save and add another")}</Button>
        </div>
      </form>
    </Drawer>
  );
}
