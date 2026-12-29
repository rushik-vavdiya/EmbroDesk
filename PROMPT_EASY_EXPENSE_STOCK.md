# Task: make expenses, income, profit and material stock very easy

You are working on my existing Surat Embroidery ERP (MongoDB, Express, React, Vite).
Improve what is already there. Do not rebuild the app and do not add a second system beside it.

## Who uses it

The owner and staff of a small embroidery unit. Many are not comfortable with computers or English.
They mostly use a phone. Every daily job must be obvious without training.

Targets:
- Add a normal expense in under 15 seconds: tap category, type amount, save.
- Add or reduce material in under 10 seconds: find item, tap + or −, type quantity, save.
- One screen answers: how much came in, how much was spent, what is the profit.

## Read first

- README.md, PROJECT_STRUCTURE.md, DECISIONS.md
- client/src/pages/money/Money.jsx, pages/Manage.jsx, pages/Profit.jsx (recent, not yet committed)
- client/src/resources/money.jsx (expense form) and production.jsx (items, stock movements)
- server/src/modules/finance and server/src/modules/inventory

## 1. Add expense: one simple form

- Big category buttons with icons. Most used categories first.
- Then a large amount box with the number keypad.
- Show by default only: category, amount, date (today), paid from (last used account).
- Everything else goes under "More details": tax, supplier, machine, order, branch, bill number, note.
- "Paid now" is the default. "Pay later" asks for the supplier.
- Bill photo: one button that opens the camera on a phone.
- Two save buttons: "Save" and "Save and add another".
- After saving, show a short message with the amount and category.
- A wrong entry is corrected with "Reverse", then entered again. Never edit or delete posted entries.
- Errors appear next to the field, in simple words.

## 2. See all money spent

- Make the /money page much shorter. At the top: three buttons (Add expense, Add income, Material)
  and three numbers (Money in, Money spent, Profit or Loss).
- Period buttons: Today, This week, This month, This year, Custom.
- Spent by category, with amounts and a simple bar for each. Tapping one shows its entries.
- Expense list grouped by date, with search and filters.
- Export to Excel and PDF, using the export that already exists.
- Move loans, the EMI calculator, machines and the extra tabs off this page. Keep them reachable
  from their own screens.

Fix this bug: Money.jsx adds up the expense total and the category totals from only the first
100 rows, and the total also changes when the user searches or picks a category. Totals must be
calculated on the server for the whole period, and checked against the profit report.

## 3. Income and profit

- "Add income" offers two clear choices: "Sales bill" and "Other money received".
- Profit screen: Income − Cost = Profit, in large numbers, then the breakdown.
- Compare with the previous period.
- A month-by-month chart of income, cost and profit.
- Show a warning when something is not counted yet (draft bills, unposted salaries).
- Use the existing profit calculation. Do not write a second one.

## 4. Material for machine work: easy + and −

One "Material" screen:
- Cards or rows with name, colour, quantity, unit and a red "Low" mark. Search and category filter.
- A large + and − button on every item.

"+ Add stock" asks what happened:
- "I bought it": quantity, rate, supplier, paid now or later. This must update stock, the supplier
  bill or payment, and the accounts together.
- "Already had it" (opening stock) or "Count correction".

"− Use stock" asks what happened:
- "Used for an order": choose the order, and the machine if known.
- "Used on a machine" (needle, oil, spare part with no order).
- "Damaged or count correction": give a reason from quick choices.

Also:
- Show the new quantity before saving. Never let stock go below zero.
- Main warehouse is chosen automatically. Hide the warehouse field if there is only one.
- History for each item: date, plus or minus, quantity, why, who. Allow undo by a reversing entry.
- A "Low stock" list with "Buy again" that fills in the supplier and reorder quantity.

Today the movement API requires an order for "issue". "Used on a machine" needs a server change.
Propose it in your plan.

## Rules

- All stock changes go through stock.service.js. All accounting goes through the ledger service.
- Money is stored in paise. Use database transactions.
- Buying material adds stock and is not a running expense. Its cost counts when the material is used.
  Never count the same purchase twice.
- Keep role permissions. Staff without money access must not see rates, values or profit.
- Every new text goes in shared/i18n/strings.txt as English|Gujarati|Hindi, in everyday words.
- Phone first: large buttons, no sideways scrolling at 375 px width.
- Reuse the existing components (FormDrawer, Panel, Table, Stat). Add no new library without asking.
- Test on the throwaway database (`npm run temp-db`), never on my real data.
- Do not commit, push or deploy unless I ask.

## How to work

1. First show me a short plan and a simple sketch of the three screens. Wait for my yes.
2. Then build in this order: expense form, money page, material screen, profit screen.
3. After each step run `npm test`, open the screens in the browser at phone and desktop size,
   and tell me what you checked and what you could not.
4. At the end, update docs/USER_GUIDE.md.
