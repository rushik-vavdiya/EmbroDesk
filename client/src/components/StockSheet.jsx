import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import Button from "./Button.jsx";
import Drawer from "./ui/Drawer.jsx";
import { confirm } from "./ui/Confirm.jsx";
import { Fields, NumberInput } from "./ui/Form.jsx";
import { useErp } from "../context/BusinessProvider.jsx";
import { useUnsaved } from "../lib/unsaved.js";
import { newKey, send, useApi } from "../store/index.js";
import { getErrorMessage, getFieldErrors } from "../utils/errors.js";

const chip = (on) => `min-h-11 rounded-lg border px-4 text-sm font-medium ${on ? "border-teal-700 bg-teal-50 text-teal-900 ring-2 ring-teal-700/30" : "border-stone-300 text-stone-700 hover:border-teal-700"}`;
const WHY = ["Damaged", "Lost", "Counting difference"];
const read = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
const keep = (key, value) => { try { localStorage.setItem(key, value); } catch { /* private window: nothing is remembered */ } };

// What the person may do, and what each choice sends
const choices = (direction, can) => (direction === "in" ? [
  { key: "purchase", label: "I bought it", hint: "Adds the stock and records the money", show: can("purchases", "create") },
  { key: "opening", label: "Already had it", hint: "Stock you had before using this system", show: can("inventory", "create") && (can("purchases") || can("costing")) },
  { key: "found", label: "Count correction", hint: "You counted more than the system shows", show: can("inventory", "approve") },
] : [
  { key: "order", label: "Used for an order", hint: "Counted in the cost of that order", show: can("inventory", "create") },
  { key: "machine", label: "Used on a machine", hint: "Needle, oil or spare part", show: can("inventory", "create") && can("machines") },
  { key: "removed", label: "Damaged or count correction", hint: "Gone, but not used for work", show: can("inventory", "approve") },
]).filter((c) => c.show);

// Add stock to one item, or take it out. The quantity that will be left is shown before saving.
export default function StockSheet({ item, direction, buyAgain, onClose }) {
  const ctx = useErp(), { t, num, money, can, today, user } = ctx, memory = `expense-account:${user._id || user.id}`;
  const list = choices(direction, can);
  const paysNow = can("payments", "create") || can("expenses", "create");
  const supplier = item.supplierId?._id ? item.supplierId : null;
  const [choice, setChoice] = useState(buyAgain ? "purchase" : list.length === 1 ? list[0].key : null);
  const [start] = useState(() => ({ day: today, qty: buyAgain ? item.reorderQty || undefined : undefined, rate: item.avg || undefined, partyId: supplier, paid: paysNow && !(buyAgain && supplier) ? "now" : "later" }));
  const [values, setValues] = useState(start), [errors, setErrors] = useState({}), [busy, setBusy] = useState(false);
  const key = useRef(newKey()), form = useRef(null);

  const stores = useApi("/inventory/warehouses"), levels = useApi(`/inventory/items/${item._id}/levels`);
  const accountList = useApi(choice === "purchase" && paysNow ? "/accounts" : null);
  const storeList = stores.data?.items || [], accounts = accountList.data?.items || [];
  const store = values.warehouseId || (storeList.find((s) => s.isDefault) || storeList[0])?._id;
  const have = levels.data?.find((l) => String(l.warehouseId?._id) === store)?.qty || 0;
  const after = Math.round((have + (direction === "in" ? 1 : -1) * (values.qty || 0)) * 1000) / 1000;
  const later = values.paid === "later", account = values.accountId;
  const amount = Math.round((values.qty || 0) * (values.rate || 0)), total = amount + Math.round((amount * (values.taxRate || 0)) / 100);

  const flag = useUnsaved(values.qty !== start.qty);
  const close = async () => { if (!flag.current || (await confirm({ title: "Discard your changes?", text: "What you typed here will be lost.", action: "Discard" }))) { flag.current = false; onClose(); } };
  const setRow = (fn) => { setErrors({}); setValues(fn); };
  const set = (patch) => setRow((r) => ({ ...r, ...patch }));
  useEffect(() => {
    if (values.accountId || !accounts.length) return;
    const found = accounts.find((a) => a._id === read(memory)) || accounts.find((a) => a.type === "cash") || accounts[0];
    setValues((r) => (r.accountId ? r : { ...r, accountId: found._id }));
  }, [accounts, values.accountId]);

  const save = async (e) => {
    e.preventDefault(); e.stopPropagation();
    const found = {}, needsReason = choice === "found" || choice === "removed";
    if (!(values.qty > 0)) found.qty = "Enter a quantity";
    else if (direction === "out" && after < 0) found.qty = "You cannot take out more than is in stock";
    if ((choice === "purchase" || choice === "opening") && !(values.rate > 0)) found.rate = "Enter an amount";
    if (choice === "purchase" && later && !values.partyId) found.partyId = "This field is required";
    if (choice === "purchase" && !later && !account) found.accountId = "This field is required";
    if (choice === "order" && !values.orderId) found.orderId = "This field is required";
    if (choice === "machine" && !values.machineId) found.machineId = "This field is required";
    if (needsReason && !(values.reason?.trim().length >= 3)) found.reason = "Give a reason";
    if (!values.day) found.day = "This field is required";
    if (Object.keys(found).length) { setErrors(found); return setTimeout(() => form.current?.querySelector("[data-error], [aria-invalid=true], .control-error")?.scrollIntoView({ block: "center" }), 0); }

    const id = (v) => v?._id || v || undefined;
    const body = { itemId: item._id, warehouseId: store, day: values.day, qty: values.qty, reason: values.reason?.trim() || undefined, ...({
      purchase: { type: "purchase", rate: values.rate, taxRate: values.taxRate || 0, ...(later ? { partyId: id(values.partyId) } : { accountId: account }) },
      opening: { type: "opening", rate: values.rate },
      found: { type: "adjustment", qty: values.qty },
      order: { type: "issue", orderId: id(values.orderId), machineId: id(values.machineId) },
      machine: { type: "issue", machineId: id(values.machineId) },
      removed: { type: "adjustment", qty: -values.qty },
    })[choice] };
    setBusy(true);
    try {
      await send("post", "/inventory/movements", body, { key: key.current });
    } catch (error) {
      setErrors(getFieldErrors(error));
      toast.error(getErrorMessage(error));
      return setBusy(false);
    }
    if (choice === "purchase" && !later) keep(memory, account);
    toast.success(t("{{name}}: {{qty}} {{unit}} in stock now", { name: item.name, qty: num(Math.round((levels.data?.reduce((s, l) => s + l.qty, 0) || 0) * 1000 + (after - have) * 1000) / 1000), unit: item.unit }));
    flag.current = false;
    onClose();
  };

  const error = (k) => errors[k] && <p data-error className="mt-1.5 text-sm text-red-700">{t(errors[k])}</p>;
  const boxes = (fields) => <Fields fields={fields} row={values} setRow={setRow} errors={errors} />;
  const picked = list.find((c) => c.key === choice);

  return (
    <Drawer title={t(direction === "in" ? "Add stock" : "Use stock")} subtitle={item.name} onClose={close}>
      {!choice ? (
        <div className="space-y-3 p-4 sm:p-5">
          {list.map((c) => <button key={c.key} type="button" onClick={() => setChoice(c.key)} className="block w-full rounded-lg border border-stone-200 p-4 text-left hover:border-teal-700 hover:bg-teal-50"><span className="block font-medium">{t(c.label)}</span><span className="text-sm text-stone-500">{t(c.hint)}</span></button>)}
          {!list.length && <p className="text-sm text-stone-500">{t("You do not have permission to do this")}</p>}
        </div>
      ) : (
        <form ref={form} onSubmit={save} noValidate className="flex min-h-full flex-col">
          <div className="flex-1 space-y-5 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-medium">{t(picked?.label || "")}</p>{list.length > 1 && <button type="button" className="min-h-10 text-sm font-medium text-teal-800 hover:underline" onClick={() => { setErrors({}); setChoice(null); }}>{t("Change")}</button>}</div>

            {storeList.length > 1 && (
              <label className="block text-sm font-semibold">{t("Warehouse")}
                <select className="control mt-1.5" value={store || ""} onChange={(e) => set({ warehouseId: e.target.value })}>{storeList.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}</select>
              </label>
            )}

            <div>
              <label htmlFor="stock-qty" className="mb-1.5 block text-sm font-semibold">{t("Quantity")} ({item.unit})</label>
              <NumberInput id="stock-qty" autoFocus invalid={errors.qty} value={values.qty} onChange={(qty) => set({ qty })} className="!h-16 !text-3xl font-semibold" />
              {error("qty")}
              <p aria-live="polite" className="mt-2 rounded-md bg-stone-100 px-3 py-2 text-sm">{t("In stock")}: {num(have)} → <b className={after < 0 ? "text-red-700" : ""}>{num(after)}</b> {item.unit}</p>
            </div>

            {(choice === "purchase" || choice === "opening") && (
              <div>
                {boxes([{ key: "rate", label: "Cost per unit", unit: "₹", type: "money", required: true, span: 3 }, ...(choice === "purchase" ? [{ key: "taxRate", label: "Tax rate", unit: "%", type: "percent", span: 3 }] : [])])}
                {total > 0 && <p className="mt-2 text-sm text-stone-600">{t("Total")}: <b>{money(total)}</b></p>}
              </div>
            )}

            {choice === "purchase" && (
              <>
                {paysNow && (
                  <fieldset>
                    <legend className="mb-2 text-sm font-semibold">{t("Payment")}</legend>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" aria-pressed={!later} onClick={() => set({ paid: "now" })} className={chip(!later)}>{t("Paid now")}</button>
                      <button type="button" aria-pressed={later} onClick={() => set({ paid: "later" })} className={chip(later)}>{t("To be paid later")}</button>
                    </div>
                  </fieldset>
                )}
                {later ? boxes([{ key: "partyId", label: "Supplier", type: "pick", source: "supplier", required: true, span: 6 }]) : (
                  <fieldset>
                    <legend className="mb-2 text-sm font-semibold">{t("Paid from")}</legend>
                    <div className="flex flex-wrap gap-2">{accounts.map((a) => <button key={a._id} type="button" aria-pressed={account === a._id} onClick={() => set({ accountId: a._id })} className={chip(account === a._id)}>{a.name}</button>)}</div>
                    {error("accountId")}
                  </fieldset>
                )}
              </>
            )}

            {choice === "order" && boxes([{ key: "orderId", label: "Order", type: "pick", source: "openOrder", required: true, span: 6 }, ...(can("machines") ? [{ key: "machineId", label: "Machine", type: "pick", source: "machine", span: 6 }] : [])])}
            {choice === "machine" && boxes([{ key: "machineId", label: "Machine", type: "pick", source: "machine", required: true, span: 6 }])}

            {(choice === "found" || choice === "removed") && (
              <div>
                <div className="mb-2 flex flex-wrap gap-2">{WHY.filter((w) => choice === "removed" || w === "Counting difference").map((w) => <button key={w} type="button" aria-pressed={values.reason === t(w)} onClick={() => set({ reason: t(w) })} className={chip(values.reason === t(w))}>{t(w)}</button>)}</div>
                {boxes([{ key: "reason", label: "Reason", required: true, span: 6 }])}
              </div>
            )}

            {boxes([{ key: "day", label: "Date", type: "date", required: true, span: 3 }])}
          </div>
          <div className="sticky bottom-0 flex gap-2 border-t border-stone-200 bg-white px-4 py-3 sm:justify-end sm:px-5">
            <Button type="submit" size="xl" loading={busy} disabled={!store} className="flex-1 sm:flex-none">{t("Save")}</Button>
          </div>
        </form>
      )}
    </Drawer>
  );
}
