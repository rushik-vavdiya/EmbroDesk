// The first fields of each screen's add form, for its website page; * = required.
// Plain text on purpose: importing the real forms would send the whole app to every visitor.
// test/website.test.js checks that this list matches the real forms in resources/.
export const FIELDS = {
  "/orders": ["Customer*", "Order type*", "Date*", "Due date", "Priority*", "Customer's reference", "Notes"],
  "/quotations": [],
  "/parties": ["Name*", "Code", "Type*", "Contact person", "Phone", "Email", "GSTIN", "Address"],
  "/rate-cards": ["Name*", "Party", "Direction*", "Charged by*", "Rate*", "Product type", "Work type", "Valid from"],
  "/production": ["Entry type*", "Date*", "Shift", "Order*", "Machine*", "Operator", "Pieces made*", "Rejects"],
  "/subcontract": ["Subcontractor*", "Process*", "Order*", "Date*", "Due date", "Vehicle", "Quantity*", "Rate per piece*"],
  "/machines": ["Name*", "Code", "Machine type", "Manufacturer", "Model", "Serial number", "Heads*", "Needles per head*"],
  "/maintenance": [],
  "/inventory": ["Name*", "Code", "Category*", "Unit*", "Shade code", "Colour", "Supplier", "Minimum stock"],
  "/movements": ["Movement*", "Date*", "Item*", "Warehouse*", "Quantity*"],
  "/purchases": ["Supplier*", "Deliver to*", "Date*", "Expected", "Items*", "Notes"],
  "/warehouses": ["Name*", "Address"],
  "/payments": ["Direction*", "Party*", "Amount*", "Date*", "Mode*", "Account*", "Reference", "Notes"],
  "/expenses": ["Type*", "Date*", "Amount before tax*", "Tax rate", "Machine", "Order", "Bill number", "Notes"],
  "/loans": ["Name*", "Lender", "Loan amount*", "Received in*", "Interest rate*", "Months*", "Start date*", "Notes"],
  "/employees": ["Name*", "Code", "Phone", "Designation", "Joining date", "Leaving date", "Shift", "Usual machine"],
  "/leave": ["Employee*", "Type*", "From*", "To*", "Reason"],
  "/advances": ["Employee*", "Amount*", "Date*", "Paid from*", "Note"],
};

// What to have ready before a screen, and where to go after it
export const LINKS = {
  "/money": [["/parties"], ["/profit"]], "/profit": [["/invoices", "/expenses"], ["/accounts"]],
  "/orders": [["/parties", "/designs"], ["/planning"]], "/quotations": [["/parties"], ["/orders"]], "/parties": [[], ["/orders"]], "/rate-cards": [["/parties"], ["/quotations"]],
  "/designs": [["/parties"], ["/orders"]], "/costing": [["/designs"], ["/quotations"]], "/planning": [["/orders", "/machines"], ["/production"]], "/production": [["/orders", "/machines", "/employees"], ["/quality"]],
  "/quality": [["/production"], ["/challans"]], "/subcontract": [["/parties", "/orders"], ["/bills"]], "/challans": [["/quality"], ["/invoices"]], "/fabric": [["/parties"], ["/orders"]],
  "/machines": [[], ["/planning", "/maintenance"]], "/maintenance": [["/machines"], ["/expenses"]], "/inventory": [["/warehouses"], ["/movements", "/purchases"]], "/movements": [["/inventory"], ["/reports"]],
  "/purchases": [["/parties", "/inventory"], ["/bills"]], "/warehouses": [[], ["/inventory"]], "/invoices": [["/challans"], ["/payments"]], "/bills": [["/purchases"], ["/payments"]],
  "/payments": [["/invoices", "/bills"], ["/accounts"]], "/dues": [["/invoices"], ["/payments"]], "/expenses": [[], ["/accounts"]], "/loans": [[], ["/accounts"]], "/accounts": [["/payments", "/expenses"], ["/reports"]],
  "/employees": [[], ["/attendance"]], "/attendance": [["/employees"], ["/payroll"]], "/leave": [["/employees"], ["/attendance"]], "/advances": [["/employees"], ["/payroll"]], "/payroll": [["/attendance"], ["/payments"]],
};
