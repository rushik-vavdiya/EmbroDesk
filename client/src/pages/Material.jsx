import { useState } from "react";
import { Link } from "react-router-dom";
import { History, Minus, Plus, Search, Undo2 } from "lucide-react";
import toast from "react-hot-toast";
import Button from "../components/Button.jsx";
import StockSheet from "../components/StockSheet.jsx";
import { confirm } from "../components/ui/Confirm.jsx";
import Drawer from "../components/ui/Drawer.jsx";
import { FormDrawer } from "../components/ui/Form.jsx";
import { Badge, Load, PageHeader, Panel } from "../components/ui/index.jsx";
import { useErp } from "../context/BusinessProvider.jsx";
import { items } from "../resources/production.jsx";
import { send, useApi } from "../store/index.js";
import { getErrorMessage } from "../utils/errors.js";

const chip = (on) => `min-h-10 rounded-full border px-4 text-sm font-medium ${on ? "border-teal-700 bg-teal-700 text-white" : "border-stone-300 bg-white text-stone-700 hover:border-teal-700"}`;
const round = "flex size-12 shrink-0 items-center justify-center rounded-lg border";

// What happened, in words a person would use
const what = (m, t) => {
  if (m.type === "reversal") return t("Undone");
  if (m.type === "receipt") return t("Bought");
  if (m.type === "issue") return m.orderId?.number ? `${t("Used for an order")} ${m.orderId.number}` : t("Used on a machine");
  return t({ opening: "Already had it", adjustment: "Count correction", return: "Returned from job", transfer_in: "Moved in", transfer_out: "Moved out" }[m.type] || m.type);
};

function ItemHistory({ item, onClose }) {
  const { t, num, date, can } = useErp(), q = useApi("/inventory/movements", { itemId: item._id, limit: 50 }), [busy, setBusy] = useState(false);
  const undo = async (m) => {
    const reason = await confirm({ title: "Undo this entry?", text: "The stock and the money go back. Both entries stay in the history.", action: "Undo", reason: true });
    if (!reason) return;
    setBusy(true);
    try { const r = await send("post", `/inventory/movements/${m._id}/reverse`, { reason }); toast.success(r.message); } catch (e) { toast.error(getErrorMessage(e)); }
    setBusy(false);
  };
  return (
    <Drawer title={item.name} subtitle={`${t("In stock")}: ${num(item.qty)} ${item.unit}`} onClose={onClose}>
      <Load q={q} rows={5}>{(d) => (d.items.length ? (
        <ul className="divide-y divide-stone-100">
          {d.items.map((m) => (
            <li key={m._id} className="flex items-start justify-between gap-3 px-5 py-3">
              <div className="min-w-0">
                <p className={`text-sm font-medium ${m.reversedBy ? "text-stone-400 line-through" : ""}`}>{what(m, t)}</p>
                <p className="text-xs break-words text-stone-500">{[date(m.day), m.machineId?.name, m.reason, m.createdBy?.name].filter(Boolean).join(" · ")}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <span className={`text-sm font-semibold tabular-nums ${m.qty > 0 ? "text-emerald-800" : "text-red-700"}`}>{m.qty > 0 ? "+" : "−"}{num(Math.abs(m.qty))} {item.unit}</span>
                {can("inventory", "approve") && m.refType === "Stock" && !m.reversedBy && !m.reversalOf && <Button size="sm" variant="secondary" disabled={busy} onClick={() => undo(m)}><Undo2 aria-hidden className="size-3.5" />{t("Undo")}</Button>}
              </div>
            </li>
          ))}
        </ul>
      ) : <p className="px-5 py-8 text-center text-sm text-stone-500">{t("No stock yet")}</p>)}</Load>
    </Drawer>
  );
}

// Material for machine work: what is there, what is running out, and one tap to add or use it
export default function Material() {
  const { t, num, code, can } = useErp(), q = useApi("/inventory/items", { limit: 500 });
  const [text, setText] = useState(""), [category, setCategory] = useState(""), [lowOnly, setLowOnly] = useState(false);
  const [sheet, setSheet] = useState(null), [history, setHistory] = useState(null), [adding, setAdding] = useState(false);
  const change = can("inventory", "create") || can("inventory", "approve") || can("purchases", "create");

  return (
    <>
      <PageHeader title={t("Materials")} subtitle={t("Press + when material comes in, and − when it is used")}>
        {can("inventory", "create") && <Button onClick={() => setAdding(true)}><Plus aria-hidden className="size-4" />{t("Add item")}</Button>}
      </PageHeader>
      <Load q={q} rows={8}>{(d) => {
        const all = d.items, low = all.filter((i) => i.low), used = [...new Set(all.map((i) => i.category))], word = text.trim().toLowerCase();
        const shown = all.filter((i) => (!lowOnly || i.low) && (!category || i.category === category) && (!word || `${i.name} ${i.code} ${i.shade || ""}`.toLowerCase().includes(word)));
        return (
          <div className="space-y-4">
            <div className="relative"><Search aria-hidden className="pointer-events-none absolute top-3 left-3 size-4 text-stone-400" /><input type="search" aria-label={t("Search")} placeholder={t("Search…")} className="control pl-9" value={text} onChange={(e) => setText(e.target.value)} /></div>
            <div className="flex flex-wrap gap-1.5">
              <button type="button" aria-pressed={!category && !lowOnly} className={chip(!category && !lowOnly)} onClick={() => { setCategory(""); setLowOnly(false); }}>{t("All")}</button>
              <button type="button" aria-pressed={lowOnly} className={chip(lowOnly)} onClick={() => setLowOnly(!lowOnly)}>{t("Low stock")} ({num(low.length)})</button>
              {used.length > 1 && used.map((c) => <button key={c} type="button" aria-pressed={category === c} className={chip(category === c)} onClick={() => setCategory(category === c ? "" : c)}>{code(c)}</button>)}
            </div>
            <Panel flush>
              {shown.length ? (
                <ul className="divide-y divide-stone-100">
                  {shown.map((i) => (
                    <li key={i._id} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-3 sm:px-4">
                      <button type="button" onClick={() => setHistory(i)} className="flex min-w-0 flex-1 basis-40 items-center gap-3 text-left">
                        {i.hex ? <span aria-hidden className="size-5 shrink-0 rounded-full ring-1 ring-black/10" style={{ background: i.hex }} /> : <History aria-hidden className="size-5 shrink-0 text-stone-400" />}
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium">{i.name}</span>
                          <span className="flex flex-wrap items-center gap-1.5 text-sm"><b className={`tabular-nums ${i.low ? "text-red-700" : ""}`}>{num(i.qty)} {i.unit}</b>{i.low && <Badge tone="red">{t("Low")}</Badge>}</span>
                        </span>
                      </button>
                      <div className="ml-auto flex gap-2">
                        {i.low && can("purchases", "create") && <Button size="sm" variant="secondary" className="!h-12" onClick={() => setSheet({ item: i, direction: "in", buyAgain: true })}>{t("Buy again")}</Button>}
                        {change && <button type="button" aria-label={`${t("Use stock")}: ${i.name}`} onClick={() => setSheet({ item: i, direction: "out" })} className={`${round} border-stone-300 text-red-700 hover:border-red-400 hover:bg-red-50`}><Minus aria-hidden className="size-6" /></button>}
                        {change && <button type="button" aria-label={`${t("Add stock")}: ${i.name}`} onClick={() => setSheet({ item: i, direction: "in" })} className={`${round} border-teal-700 bg-teal-700 text-white hover:bg-teal-800`}><Plus aria-hidden className="size-6" /></button>}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : <p className="px-4 py-10 text-center text-sm text-stone-500">{t(all.length ? "No matches" : "No materials yet")}</p>}
            </Panel>
            <p className="flex flex-wrap gap-4 text-sm">
              <Link className="link py-1" to="/inventory">{t("Full item list")}</Link>
              <Link className="link py-1" to="/movements">{t("Stock movements")}</Link>
              <Link className="link py-1" to="/warehouses">{t("Warehouses")}</Link>
              {can("purchases") && <Link className="link py-1" to="/purchases">{t("Purchase orders")}</Link>}
            </p>
          </div>
        );
      }}</Load>
      {sheet && <StockSheet {...sheet} onClose={() => setSheet(null)} />}
      {history && <ItemHistory item={q.data?.items.find((i) => i._id === history._id) || history} onClose={() => setHistory(null)} />}
      {adding && <FormDrawer title="Add item" size="lg" url="/inventory/items" initial={items.defaults} fields={items.form} short onClose={() => setAdding(false)} />}
    </>
  );
}
