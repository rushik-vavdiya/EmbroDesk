import { Link } from "react-router-dom";
import { ArrowRight, ClipboardList, CreditCard, Factory, Plus, ReceiptText, Wallet } from "lucide-react";
import usePeriod, { useBranch } from "../components/ui/Period.jsx";
import { Load, PageHeader, Panel, Stat } from "../components/ui/index.jsx";
import { NAV } from "../config/nav.js";
import { useErp } from "../context/BusinessProvider.jsx";
import { useApi } from "../store/index.js";

const ITEMS = Object.fromEntries(NAV.flatMap((g) => g.items).map((i) => [i.to, i]));
const ACTIONS = [
  { to: "/money?add=expense", label: "Add expense", icon: CreditCard, module: "expenses" },
  { to: "/money?add=income", label: "Add income", icon: ReceiptText, module: "invoices" },
  { to: "/loans", label: "Loans", icon: Wallet, module: "accounts", action: "view" },
  { to: "/materials", label: "Materials", icon: ClipboardList, module: "inventory", action: "view" },
  { to: "/machines", label: "Machines", icon: Factory, module: "machines", action: "view" },
  { to: "/dues", label: "To receive", icon: Wallet, module: "invoices", action: "view" },
  { to: "/dues?type=payable", label: "To pay", icon: Wallet, module: "invoices", action: "view" },
  { to: "/orders?new=1", label: "New order", icon: ClipboardList, module: "orders" },
];
const AREAS = [
  { key: "work", title: "Work", text: "Orders, production and machines", to: "/orders", paths: ["/orders", "/planning", "/production", "/floor", "/quality", "/challans", "/fabric", "/subcontract"] },
  { key: "money", title: "Money", text: "Expenses, loans, stock, machines and profit", to: "/money", paths: ["/money", "/profit", "/expenses", "/loans", "/inventory", "/machines", "/invoices"] },
  { key: "cost", title: "Costing", text: "Know the cost of a job before you quote", to: "/costing", paths: ["/costing", "/quotations", "/rate-cards", "/designs"] },
  { key: "stock", title: "Stock", text: "Thread, fabric and purchases", to: "/inventory", paths: ["/materials", "/inventory", "/movements", "/purchases", "/warehouses"] },
  { key: "people", title: "People", text: "Attendance, salary and staff", to: "/attendance", paths: ["/employees", "/attendance", "/leave", "/advances", "/payroll"] },
  { key: "office", title: "Office", text: "Reports and settings", to: "/reports", paths: ["/reports", "/activity", "/settings", "/dashboard"] },
];

export default function Manage() {
  const { t, num, money, user, can } = useErp(), [from, to, period] = usePeriod("month"), [branchId, branch] = useBranch(), q = useApi("/dashboard", { from, to, branchId });
  const allowed = (path) => { const item = ITEMS[path]; return item && (!item.module || can(item.module, item.action)); };
  const actions = ACTIONS.filter((a) => can(a.module, a.action || "create"));
  const areas = AREAS.map((a) => ({ ...a, links: a.paths.filter(allowed).map((path) => ITEMS[path]) })).filter((a) => a.links.length);
  return (
    <>
      <PageHeader title={t("Manage")} subtitle={t("Simple home for daily work, money and profit")}>{branch}{period}</PageHeader>
      <Load q={q} rows={8}>{(d) => {
        const m = d.money, loss = m && m.netProfit < 0;
        return (
          <div className="space-y-5">
            {m && (
              <section className="space-y-3">
                <div className="grid gap-3 md:grid-cols-3">
                  <Stat label={t("Total income")} value={money(m.revenue + m.otherIncome)} hint={t("Sales and other income")} to={`/profit?from=${from}&to=${to}`} />
                  <Stat label={t("Total cost")} value={money(m.totalCost)} hint={t("Every cost in this period")} to={`/profit?from=${from}&to=${to}`} />
                  <Stat label={t(loss ? "Loss" : "Profit")} value={money(Math.abs(m.netProfit))} tone={loss ? "bad" : "good"} hint={m.revenue > 0 ? `${num((m.netProfit / m.revenue) * 100, 1)}% ${t("of sales")}` : t("No sales in this period")} to={`/profit?from=${from}&to=${to}`} />
                </div>
                <Panel>
                  <p className="text-sm text-stone-600">{t("Income minus cost is the profit")}</p>
                  <p className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-lg font-semibold tracking-tight sm:text-xl">
                    <span>{money(m.revenue + m.otherIncome)}</span>
                    <span className="text-stone-400">−</span>
                    <span>{money(m.totalCost)}</span>
                    <span className="text-stone-400">=</span>
                    <span className={loss ? "text-red-700" : "text-emerald-800"}>{money(m.netProfit)}</span>
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {can("invoices") && <Link to="/money" className="inline-flex min-h-10 items-center gap-1.5 rounded-md bg-teal-700 px-3 text-sm font-medium text-white hover:bg-teal-800">{t("Open money")}<ArrowRight className="size-4" /></Link>}
                    {can("accounts") && <Link to={`/profit?from=${from}&to=${to}`} className="inline-flex min-h-10 items-center rounded-md border border-stone-300 px-3 text-sm font-medium hover:border-teal-700">{t("Open profit calculation")}</Link>}
                    {can("costing") && <Link to="/costing/new" className="inline-flex min-h-10 items-center rounded-md border border-stone-300 px-3 text-sm font-medium hover:border-teal-700">{t("Calculate a job")}</Link>}
                  </div>
                </Panel>
              </section>
            )}
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
              {d.production && <Stat label={t("Pieces today")} value={num(d.production.today.pieces)} to="/production" />}
              {d.machines && <Stat label={t("Machines running")} value={`${num(d.machines.by.running || 0)} / ${num(d.machines.total)}`} to="/floor" />}
              {d.orders && <Stat label={t("Orders in work")} value={num(d.orders.pending)} hint={d.orders.delayed ? `${num(d.orders.delayed)} ${t("late")}` : t("None late")} tone={d.orders.delayed ? "bad" : undefined} to="/orders?group=pending" />}
              {d.staff && <Stat label={t("Staff present")} value={`${num(d.staff.present)} / ${num(d.staff.total)}`} to="/attendance" />}
              {d.dues && <Stat label={t("To receive")} value={money(d.dues.receivable, 0)} hint={d.dues.overdue ? `${money(d.dues.overdue, 0)} ${t("overdue")}` : t("Nothing overdue")} tone={d.dues.overdue ? "bad" : undefined} to="/dues" />}
              {d.dues && <Stat label={t("To pay")} value={money(d.dues.payable, 0)} to="/dues?type=payable" />}
              {m && <Stat label={t("Cash in all accounts")} value={money(m.cash.balance, 0)} to="/accounts" />}
            </div>
            {!!actions.length && (
              <Panel title={t("Quick actions")}>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {actions.map(({ to: href, label, icon: Icon }) => (
                    <Link key={href} to={href} className="flex min-h-12 items-center gap-2.5 rounded-md border border-stone-200 px-3 text-sm font-medium hover:border-teal-700 hover:bg-teal-50">
                      <span className="flex size-8 items-center justify-center rounded-md bg-teal-50 text-teal-700"><Icon className="size-4" /></span>
                      <span className="min-w-0 flex-1">{t(label)}</span>
                      <Plus className="size-4 text-stone-400" />
                    </Link>
                  ))}
                </div>
              </Panel>
            )}
            <section>
              <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold">{t("Manage the business")}</h2>
                  <p className="text-sm text-stone-500">{t("Welcome, {{name}}", { name: user.name.split(" ")[0] })}</p>
                </div>
                <div className="flex flex-wrap gap-3 text-sm">
                  <Link className="link" to="/dashboard">{t("See full dashboard")}</Link>
                  <Link className="link" to="/start">{t("See every screen")}</Link>
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {areas.map((area) => (
                  <div key={area.key} className="panel flex flex-col p-4">
                    <Link to={allowed(area.to) ? area.to : area.links[0].to} className="min-w-0">
                      <p className="font-semibold">{t(area.title)}</p>
                      <p className="mt-1 text-sm text-stone-600">{t(area.text)}</p>
                    </Link>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {area.links.slice(0, 5).map((item) => <Link key={item.to} to={item.to} className="rounded-full border border-stone-200 px-2.5 py-1 text-xs text-stone-700 hover:border-teal-700 hover:text-teal-900">{t(item.label)}</Link>)}
                    </div>
                    <Link to={allowed(area.to) ? area.to : area.links[0].to} className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-teal-800 hover:underline">{t("Open this area")}<ArrowRight className="size-4" /></Link>
                  </div>
                ))}
              </div>
            </section>
            {can("accounts") && m && (
              <Panel title={t("How profit is calculated")} actions={<Link className="link text-sm" to={`/profit?from=${from}&to=${to}`}>{t("Profit and income")}</Link>}>
                <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {[["Sales", m.revenue], ["Other income", m.otherIncome], ["Production cost", m.direct], ["Running expenses", m.operating], ["Loan interest", m.finance], ["Tax", m.tax], [loss ? "Net loss" : "Net profit", m.netProfit]].map(([label, value]) => (
                    <div key={label}><dt className="text-xs text-stone-500">{t(label)}</dt><dd className="mt-0.5 text-sm font-medium tabular-nums">{money(value)}</dd></div>
                  ))}
                </dl>
              </Panel>
            )}
            {!m && !d.production && !d.orders && <Panel><p className="text-sm text-stone-600">{t("Nothing to show for your role")}</p></Panel>}
          </div>
        );
      }}</Load>
    </>
  );
}
