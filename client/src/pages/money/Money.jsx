import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Boxes, CreditCard, Download, ReceiptText, Search, X } from "lucide-react";
import toast from "react-hot-toast";
import Button from "../../components/Button.jsx";
import ExpenseForm from "../../components/ExpenseForm.jsx";
import Drawer from "../../components/ui/Drawer.jsx";
import { FormDrawer } from "../../components/ui/Form.jsx";
import usePeriod, { useBranch } from "../../components/ui/Period.jsx";
import { Badge, Load, Menu, PageHeader, Panel, Stat } from "../../components/ui/index.jsx";
import { useErp } from "../../context/BusinessProvider.jsx";
import { useApi } from "../../store/index.js";
import { download } from "../../lib/download.js";
import { getErrorMessage } from "../../utils/errors.js";

const STEP = 50, MOST = 500;
const OTHER_SCREENS = [["/invoices", "Invoices", "invoices"], ["/payments", "Payments", "payments"], ["/bills", "Bills to pay", "invoices"], ["/dues", "Dues and reminders", "invoices"], ["/loans", "Loans", "accounts"], ["/inventory", "Inventory", "inventory"], ["/machines", "Machines", "machines"], ["/profit", "Profit and income", "accounts"]];

const otherIncome = (today) => ({ title: "Other income", url: "/accounts/entries", initial: { type: "other_income", day: today }, fields: [{ key: "day", label: "Date", type: "date", required: true }, { key: "accountId", label: "Account", type: "pick", source: "account", required: true }, { key: "amount", label: "Amount", unit: "₹", type: "money", required: true }, { key: "notes", label: "Note", span: 6 }] });

// One screen for daily money: add, see what came in and went out, and find any expense
export default function Money() {
  const { t, money, num, date, can, today, language } = useErp(), navigate = useNavigate(), [params, setParams] = useSearchParams();
  const [from, to, period] = usePeriod("month", ["today", "week", "month", "year"]), [branchId, branch] = useBranch();
  const [text, setText] = useState(""), [q, setQ] = useState(""), [category, setCategory] = useState(null), [limit, setLimit] = useState(STEP);
  const [expense, setExpense] = useState(null), [income, setIncome] = useState(false), [form, setForm] = useState(null);
  const seesExpenses = can("expenses"), range = { from, to, branchId };
  const dash = useApi(can("dashboard") ? "/dashboard" : null, range);
  const summary = useApi(seesExpenses ? "/expenses/summary" : null, range);
  const filter = { ...range, status: "posted", categoryId: category?.categoryId || undefined, kind: category && !category.categoryId ? "asset" : undefined, q: q || undefined };
  const list = useApi(seesExpenses ? "/expenses" : null, { ...filter, limit });
  const cats = useApi(seesExpenses ? "/library/pick" : null);

  useEffect(() => { const timer = setTimeout(() => setQ(text.trim()), 300); return () => clearTimeout(timer); }, [text]);
  useEffect(() => { setLimit(STEP); }, [from, to, branchId, q, category]);

  const salesBill = can("invoices", "create"), otherMoney = can("accounts", "create");
  const addOther = () => { setIncome(false); setForm(otherIncome(today)); };
  const addIncome = () => { if (salesBill && otherMoney) setIncome(true); else if (salesBill) navigate("/invoices/new"); else addOther(); };
  // Links from other screens may ask for one of the two forms straight away
  const add = params.get("add");
  useEffect(() => {
    if (!add) return;
    if (add === "expense" && can("expenses", "create")) setExpense({});
    if (add === "income" && (salesBill || otherMoney)) addIncome();
    setParams((old) => { const n = new URLSearchParams(old); n.delete("add"); return n; }, { replace: true });
  }, [add]);

  const name = (row) => {
    const c = cats.data?.expense_category?.find((x) => x._id === row.categoryId);
    return (language === "gu" && c?.nameGu) || (language === "hi" && c?.nameHi) || t(row.category);
  };
  const exportAs = async (format) => { try { await download("/expenses/export", { ...filter, format }); } catch (e) { toast.error(getErrorMessage(e)); } };
  const biggest = summary.data?.byCategory[0]?.total || 1;
  const m = dash.data?.money;

  return (
    <>
      <PageHeader title={t("Income and expenses")} subtitle={t("Add money in and out, and see where it went")}>{branch}</PageHeader>
      <div className="space-y-5">
        <div className="grid gap-2 sm:grid-cols-3">
          {can("expenses", "create") && <Button size="xl" onClick={() => setExpense({})}><CreditCard aria-hidden className="size-5" />{t("Add expense")}</Button>}
          {(salesBill || otherMoney) && <Button size="xl" variant="secondary" onClick={addIncome}><ReceiptText aria-hidden className="size-5" />{t("Add income")}</Button>}
          {can("inventory") && <Button size="xl" variant="secondary" onClick={() => navigate("/materials")}><Boxes aria-hidden className="size-5" />{t("Materials")}</Button>}
        </div>

        {period}

        <div className="grid gap-3 sm:grid-cols-3">
          {m && <Stat label={t("Total income")} value={money(m.revenue + m.otherIncome)} hint={t("Sales and other income")} />}
          {seesExpenses && <Stat label={t("Expenses")} value={summary.data ? money(summary.data.total) : "…"} hint={summary.data ? t("Entries: {{count}}", { count: num(summary.data.count) }) : undefined} />}
          {m && <Stat label={t(m.netProfit < 0 ? "Loss" : "Profit")} value={money(Math.abs(m.netProfit))} tone={m.netProfit < 0 ? "bad" : "good"} to={can("accounts") ? `/profit?from=${from}&to=${to}` : undefined} />}
        </div>
        {m && seesExpenses && <p className="text-xs text-stone-500">{t("Profit is income minus every cost, including salary and material used. Expenses include tax and machines bought, so the three numbers do not subtract directly.")}</p>}
        {!!summary.data?.missingBills && <p className="text-sm"><Link className="link" to={`/expenses?proof=missing&status=posted&from=${from}&to=${to}`}>{t("{{count}} expenses have no bill attached", { count: num(summary.data.missingBills) })}</Link></p>}

        {seesExpenses && (
          <Panel title={t("Spent by category")} note={t("Tap a category to see its entries")}>
            <Load q={summary} rows={3}>{(d) => (d.byCategory.length ? (
              <ul className="space-y-1">
                {d.byCategory.map((c) => {
                  const on = category && category.categoryId === c.categoryId;
                  return (
                    <li key={c.categoryId || "asset"}>
                      <button type="button" aria-pressed={!!on} onClick={() => setCategory(on ? null : c)} className={`block w-full rounded-md px-2 py-2 text-left ${on ? "bg-teal-50 ring-1 ring-teal-700/40" : "hover:bg-stone-50"}`}>
                        <span className="flex items-baseline justify-between gap-3 text-sm"><span className="min-w-0 truncate">{name(c)}</span><span className="font-medium tabular-nums">{money(c.total)}</span></span>
                        <span aria-hidden className="mt-1.5 block h-2 rounded-full bg-stone-100"><span className="block h-2 rounded-full bg-teal-600" style={{ width: `${Math.max(2, (c.total / biggest) * 100)}%` }} /></span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : <p className="text-sm text-stone-500">{t("No expenses in this period")}</p>)}</Load>
          </Panel>
        )}

        {seesExpenses && (
          <Panel flush>
            <div className="flex flex-wrap items-center gap-2 border-b border-stone-200 p-3">
              <div className="relative min-w-0 flex-1 basis-56"><Search aria-hidden className="pointer-events-none absolute top-3 left-3 size-4 text-stone-400" /><input type="search" aria-label={t("Search")} placeholder={t("Search…")} className="control border-transparent bg-stone-100 pl-9 focus:bg-white" value={text} onChange={(e) => setText(e.target.value)} /></div>
              {category && <button type="button" onClick={() => setCategory(null)} className="inline-flex h-10 items-center gap-1.5 rounded-md bg-teal-50 px-3 text-sm font-medium text-teal-900">{name(category)}<X aria-hidden className="size-4" /></button>}
              {can("expenses", "export") && <Menu text={t("Export")} icon={Download} items={[["xlsx", "Excel"], ["pdf", "PDF"]].map(([format, label]) => ({ label, onClick: () => exportAs(format) }))} />}
            </div>
            <Load q={list} rows={5}>{(d) => (d.items.length ? (
              <>
                {Object.entries(Object.groupBy(d.items, (r) => r.day)).map(([day, rows]) => (
                  <section key={day}>
                    <h3 className="bg-stone-50 px-4 py-2 text-xs font-semibold text-stone-500">{date(day)}</h3>
                    <ul className="divide-y divide-stone-100">
                      {rows.map((r) => (
                        <li key={r._id}>
                          <Link to={`/expenses?q=${encodeURIComponent(r.number)}`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-stone-50">
                            <span className="min-w-0">
                              <span className="block text-sm font-medium">{name(r)}</span>
                              <span className="block truncate text-xs text-stone-500">{[r.notes, r.partyId?.name || r.accountId?.name].filter(Boolean).join(" · ")}</span>
                            </span>
                            <span className="flex shrink-0 flex-col items-end gap-1">
                              <span className="text-sm font-semibold tabular-nums">{money(r.total)}</span>
                              {!r.bills?.length && <Badge tone="amber">{t("No bill")}</Badge>}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 px-4 py-3 text-sm text-stone-600">
                  <span>{t("{{from}}–{{to}} of {{total}}", { from: 1, to: num(d.items.length), total: num(d.total) })}</span>
                  {d.total > d.items.length && (limit < MOST ? <Button size="sm" variant="secondary" onClick={() => setLimit(limit + STEP)}>{t("Show more")}</Button> : <Link className="link" to="/expenses">{t("All expenses")}</Link>)}
                </div>
              </>
            ) : <p className="px-4 py-6 text-center text-sm text-stone-500">{t(q || category ? "No matches" : "No expenses in this period")}</p>)}</Load>
          </Panel>
        )}

        <nav aria-label={t("Money")} className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
          {OTHER_SCREENS.filter(([, , module]) => can(module)).map(([path, label]) => <Link key={path} className="link py-1" to={path}>{t(label)}</Link>)}
        </nav>
      </div>

      {expense && <ExpenseForm preset={expense} onClose={() => setExpense(null)} />}
      {form && <FormDrawer {...form} onClose={() => setForm(null)} />}
      {income && (
        <Drawer title={t("Add income")} onClose={() => setIncome(false)}>
          <div className="space-y-3 p-5">
            {[["Sales bill", "Money for work you did for a customer", () => navigate("/invoices/new")], ["Other money received", "Money that is not a sales bill", addOther]].map(([title, hint, go]) => (
              <button key={title} type="button" onClick={go} className="block w-full rounded-lg border border-stone-200 p-4 text-left hover:border-teal-700 hover:bg-teal-50"><span className="block font-medium">{t(title)}</span><span className="text-sm text-stone-500">{t(hint)}</span></button>
            ))}
          </div>
        </Drawer>
      )}
    </>
  );
}
