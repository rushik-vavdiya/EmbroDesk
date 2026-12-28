import { Link } from "react-router-dom";
import { Calculator, Landmark } from "lucide-react";
import usePeriod, { useBranch } from "../components/ui/Period.jsx";
import { Load, PageHeader, Panel, Stat, Table } from "../components/ui/index.jsx";
import { useErp } from "../context/BusinessProvider.jsx";
import { useApi } from "../store/index.js";
import Chart from "../components/ui/Chart.jsx";
import { previousRange } from "../lib/period.js";

const CASH = {
  from_customers: "Received from customers", to_suppliers: "Paid to suppliers", expenses_paid: "Expenses paid", machines_bought: "Machines and equipment bought",
  salaries_paid: "Salaries paid", staff_advances: "Staff advances", loans_received: "Loan received", loan_emi: "Loan EMI", owner_put_in: "Owner put money in",
  owner_took_out: "Owner took money out", other_income: "Other income", other: "Other",
};
// How much a figure moved since the period before. A rise in cost is bad; a rise in income or profit is good.
function Change({ now, before, cost }) {
  const { t, money, num } = useErp(), diff = now - before;
  if (!diff) return <span className="text-stone-500">{t("No change")}</span>;
  const good = cost ? diff < 0 : diff > 0;
  return <span className={good ? "text-emerald-800" : "text-red-700"}>{diff > 0 ? "▲" : "▼"} {money(Math.abs(diff))}{before > 0 && now >= 0 ? ` (${num((Math.abs(diff) / before) * 100, 0)}%)` : ""}</span>;
}

// Income, cost and profit of the last twelve months, leaving out the empty months before the first entry
function Months({ rows }) {
  const { t, money, today, language } = useErp(), [y, m] = today.split("-").map(Number);
  const found = new Map(rows.map((r) => [r.month, r]));
  let data = Array.from({ length: 12 }, (_, i) => {
    const month = new Date(Date.UTC(y, m - 12 + i, 1)).toISOString().slice(0, 7), r = found.get(month);
    const income = r ? r.revenue + r.otherIncome : 0;
    return { month, income, cost: r ? income - r.net : 0, profit: r?.net || 0 };
  });
  const first = data.findIndex((d) => d.income || d.cost);
  if (first > 0) data = data.slice(Math.min(first, 6));
  const label = (month) => new Intl.DateTimeFormat({ gu: "gu-IN-u-nu-latn", hi: "hi-IN-u-nu-latn" }[language] || "en-IN", { month: "short", year: "2-digit", timeZone: "UTC" }).format(new Date(`${month}-01`));
  return <Chart title={t("Month by month")} note={t("The last 12 months, whatever period is chosen above")} data={data} x="month" labelOf={label} money format={(v) => money(v, 0)} height={280} series={[{ key: "income", name: "Income" }, { key: "cost", name: "All costs" }, { key: "profit", name: "Profit" }]} />;
}

export default function Profit() {
  const { t, num, money, code, can } = useErp(), [from, to, period] = usePeriod("month", ["today", "week", "month", "last", "year"]), [branchId, branch] = useBranch(), q = useApi("/dashboard", { from, to, branchId });
  const { settings, date } = useErp(), [prevFrom, prevTo] = previousRange(from, to, settings?.fyStartMonth || 4), before = useApi(can("accounts") ? "/accounts/profit-and-loss" : null, { from: prevFrom, to: prevTo, branchId });
  return (
    <>
      <PageHeader title={t("Profit and income")} subtitle={t("Choose the period, then read income, cost and profit")}>{branch}</PageHeader>
      <div className="mb-5">{period}</div>
      <Load q={q} rows={10}>{(d) => {
        const m = d.money;
        if (!m) return <Panel><p className="text-sm text-stone-600">{t("Nothing to show for your role")}</p></Panel>;
        const loss = m.netProfit < 0, income = m.revenue + m.otherIncome, p = m.pending;
        const b = before.data, lines = b ? [["Sales", m.revenue, b.revenue], ["Other income", m.otherIncome, b.otherIncome], ["Total income", income, b.revenue + b.otherIncome, false, true], ["Production cost", m.direct, b.direct, true], ["Running expenses", m.operating, b.operating, true], ["Loan interest", m.finance, b.finance, true], ["Tax", m.tax, b.tax, true], ["Total cost", m.totalCost, b.totalCost, true, true], [loss ? "Net loss" : "Net profit", m.netProfit, b.netProfit, false, true]] : [];
        const moved = (now, was, cost) => (b ? <Change now={now} before={was} cost={cost} /> : undefined);
        const missing = [
          p.draftInvoices?.count && { to: "/invoices?status=draft", text: t("{{count}} draft invoices are not counted in sales ({{amount}})", { count: num(p.draftInvoices.count), amount: money(p.draftInvoices.amount) }) },
          p.draftSalaries?.count && { to: "/payroll", text: t("{{count}} salaries are not posted, so they are not in cost ({{amount}})", { count: num(p.draftSalaries.count), amount: money(p.draftSalaries.amount) }) },
          p.noBill?.count && { to: `/expenses?proof=missing&status=posted&from=${from}&to=${to}`, text: t("{{count}} expenses have no bill attached ({{amount}})", { count: num(p.noBill.count), amount: money(p.noBill.amount) }) },
        ].filter(Boolean);
        return (
          <div className="space-y-5">
            <div className="grid gap-3 md:grid-cols-3">
              <Stat label={t("Total income")} value={money(income)} hint={moved(income, b && b.revenue + b.otherIncome)} />
              <Stat label={t("Total cost")} value={money(m.totalCost)} hint={moved(m.totalCost, b?.totalCost, true)} />
              <Stat label={t(loss ? "Loss" : "Profit")} value={money(Math.abs(m.netProfit))} tone={loss ? "bad" : "good"} hint={moved(m.netProfit, b?.netProfit)} />
            </div>
            <p className="text-xs text-stone-500">{t("Compared with {{from}} to {{to}}", { from: date(prevFrom), to: date(prevTo) })}{m.revenue > 0 ? ` · ${t("Profit")} ${num((m.netProfit / m.revenue) * 100, 1)}% ${t("of sales")}` : ""}</p>
            <Panel>
              <p className="text-sm text-stone-600">{t("Income minus cost is the profit")}</p>
              <p className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-2xl font-semibold tracking-tight">
                <span>{money(income)}</span><span className="text-stone-400">−</span><span>{money(m.totalCost)}</span><span className="text-stone-400">=</span>
                <span className={loss ? "text-red-700" : "text-emerald-800"}>{money(m.netProfit)}</span>
              </p>
              <p className="mt-2 text-xs text-stone-500">{t("This figure uses posted invoices and recorded costs")}</p>
            </Panel>
            {!!missing.length && <div role="note" className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"><p className="font-medium">{t("Check these before trusting the profit figure")}</p><ul className="mt-1 list-disc pl-5">{missing.map((x) => <li key={x.to}><Link className="underline" to={x.to}>{x.text}</Link></li>)}</ul></div>}
            <Months rows={m.months} />
            {b && (
              <Panel title={t("This period and the one before")} flush>
                <ul className="divide-y divide-stone-100">
                  {lines.map(([label, now, was, cost, bold]) => (
                    <li key={label} className={`flex items-start justify-between gap-3 px-4 py-2.5 text-sm ${bold ? "bg-stone-50 font-semibold" : ""}`}>
                      <span>{t(label)}</span>
                      <span className="text-right tabular-nums">
                        <span className="block">{money(now)}</span>
                        <span className="block text-xs font-normal text-stone-500">{t("Before")}: {money(was)}</span>
                        <span className="block text-xs font-normal"><Change now={now} before={was} cost={cost} /></span>
                      </span>
                    </li>
                  ))}
                </ul>
              </Panel>
            )}
            <div className="grid gap-5 lg:grid-cols-2">
              <Panel title={t("Where the money was spent")} flush>
                <Table empty="No costs in this period" rows={m.costs.map((c, i) => ({ _id: i, ...c }))} foot={{ name: t("Total cost"), amount: money(m.totalCost) }} columns={[{ key: "name", label: "Cost", render: (c) => t(code(c.name)) }, { key: "share", label: "Share", right: true, render: (c) => (m.totalCost > 0 ? `${num((c.amount / m.totalCost) * 100, 1)}%` : "–") }, { key: "amount", label: "Amount", right: true, render: (c) => money(c.amount) }]} />
              </Panel>
              <Panel title={t("Result")}>
                <dl className="grid gap-3 sm:grid-cols-2">
                  {d.dues && <div><dt className="text-xs text-stone-500">{t("Money still to collect")}</dt><dd className="mt-0.5 text-sm font-medium">{money(d.dues.receivable)}</dd></div>}
                  {d.dues && <div><dt className="text-xs text-stone-500">{t("Money still to pay")}</dt><dd className="mt-0.5 text-sm font-medium">{money(d.dues.payable)}</dd></div>}
                  <div><dt className="text-xs text-stone-500">{t("Cash in all accounts")}</dt><dd className="mt-0.5 text-sm font-medium">{money(m.cash.balance)}</dd></div>
                  <div><dt className="text-xs text-stone-500">{t("Total investment")}</dt><dd className="mt-0.5 text-sm font-medium">{money(m.investment.total)}</dd></div>
                </dl>
                <div className="mt-4 flex flex-wrap gap-2">
                  {can("accounts") && <Link to={`/accounts?tab=profit&from=${from}&to=${to}`} className="inline-flex min-h-10 items-center gap-1.5 rounded-md border border-stone-300 px-3 text-sm font-medium hover:border-teal-700"><Landmark className="size-4" />{t("Full profit report")}</Link>}
                  {can("costing") && <Link to="/costing/new" className="inline-flex min-h-10 items-center gap-1.5 rounded-md bg-teal-700 px-3 text-sm font-medium text-white hover:bg-teal-800"><Calculator className="size-4" />{t("Calculate a job")}</Link>}
                </div>
              </Panel>
            </div>
            <Panel title={t("Money in and out (cash, bank and UPI)")} note={t("Credit is money that came in. Debit is money that went out. Money moved between your own accounts is not counted.")} flush>
              <Table empty="No money moved in this period" rows={m.cash.rows.map((r) => ({ _id: r.key, ...r }))} foot={{ key: t("Total"), in: money(m.cash.in), out: money(m.cash.out) }} columns={[{ key: "key", label: "Particulars", render: (r) => t(CASH[r.key]) }, { key: "in", label: "Money in (credit)", right: true, render: (r) => (r.in ? money(r.in) : "–") }, { key: "out", label: "Money out (debit)", right: true, render: (r) => (r.out ? money(r.out) : "–") }]} />
              <p className="border-t border-stone-200 px-4 py-3 text-sm text-stone-600">{t("Difference in this period")}: <b>{money(m.cash.in - m.cash.out)}</b> · {t("Balance in all accounts now")}: <b>{money(m.cash.balance)}</b></p>
            </Panel>
          </div>
        );
      }}</Load>
    </>
  );
}
