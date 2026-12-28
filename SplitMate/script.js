"use strict";
const get = (id) => document.getElementById(id);

let members = [],
  expenses = [];
const money = (paise) =>
  (paise / 100).toLocaleString("en-IN", { style: "currency", currency: "INR" });
function addMember(event) {
  event.preventDefault();
  const name = get("name").value.trim().replace(/\s+/g, " ");
  if (
    !name ||
    members.some((member) => member.name.toLowerCase() === name.toLowerCase())
  ) {
    get("memberError").textContent = "Enter a new, non-empty name.";
    return;
  }
  members.push({ id: members.length + 1, name });
  get("group").reset();
  get("memberError").textContent = "";
  renderMembers();
  renderBalances();
}
function renderMembers() {
  const previous = get("payer").value;
  get("members").replaceChildren();
  get("payer").replaceChildren();
  for (const member of members) {
    const chip = document.createElement("span");
    chip.textContent = member.name;
    get("members").append(chip);
    get("payer").add(new Option(member.name, member.id));
  }
  if (previous && members.length) get("payer").value = previous;
  get("save").disabled = members.length < 2;
  get("error").textContent =
    members.length < 2 ? "Add at least two members to split expenses." : "";
}
function calculateTotalExpenses() {
  return expenses.reduce((sum, item) => sum + item.amountPaise, 0);
}
function addExpense(event) {
  event.preventDefault();
  const title = get("title").value.trim();
  const raw = get("amount").value.trim();
  const [whole, fraction = ""] = raw.split(".");
  const amountPaise = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  const paidBy = Number(get("payer").value);
  const date = get("date").value;
  if (
    !title ||
    !date ||
    members.length < 2 ||
    !members.some((m) => m.id === paidBy)
  ) {
    get("error").textContent = "Check the title, payer, group and date.";
    return;
  }
  if (
    !/^\d+(\.\d{1,2})?$/.test(raw) ||
    amountPaise < 1 ||
    amountPaise + calculateTotalExpenses() > 99999999999999
  ) {
    get("error").textContent =
      "Use a positive amount like 50.25. Keep the group total below ₹1 trillion.";
    return;
  }
  expenses.push({
    id: expenses.length + 1,
    title,
    amountPaise,
    paidBy,
    date,
    participantIds: members.map((member) => member.id),
  });
  get("title").value = get("amount").value = get("error").textContent = "";
  renderExpenses();
  renderBalances();
}
function calculateIndividualShares(expense) {
  const count = expense.participantIds.length;
  // Give the first participants one extra paisa until the remainder runs out.
  return expense.participantIds.map((id, index) => ({
    id,
    share:
      Math.floor(expense.amountPaise / count) +
      (index < expense.amountPaise % count ? 1 : 0),
  }));
}
function calculateBalances() {
  const rows = members.map((member) => ({ ...member, paid: 0, share: 0 }));
  for (const item of expenses) {
    rows[item.paidBy - 1].paid += item.amountPaise;
    for (const part of calculateIndividualShares(item))
      rows[part.id - 1].share += part.share;
  }
  return rows.map((row) => ({ ...row, balance: row.paid - row.share }));
}
function calculateSettlements() {
  const creditors = [],
    debtors = [];
  for (const row of calculateBalances()) {
    if (row.balance > 0) creditors.push({ name: row.name, left: row.balance });
    if (row.balance < 0) debtors.push({ name: row.name, left: -row.balance });
  }
  // Pair the largest amounts first. Every transfer clears at least one person.
  creditors.sort((a, b) => b.left - a.left);
  debtors.sort((a, b) => b.left - a.left);
  const transfers = [];
  let c = 0,
    d = 0;
  while (c < creditors.length && d < debtors.length) {
    const amountPaise = Math.min(creditors[c].left, debtors[d].left);
    transfers.push({
      from: debtors[d].name,
      to: creditors[c].name,
      amountPaise,
    });
    creditors[c].left -= amountPaise;
    debtors[d].left -= amountPaise;
    if (!creditors[c].left) c++;
    if (!debtors[d].left) d++;
  }
  return transfers;
}
function line(parent, title, value, detail, tone = "") {
  const row = document.createElement("article");
  const strong = document.createElement("strong");
  strong.textContent = title;
  const amount = document.createElement("span");
  amount.textContent = value;
  amount.className = tone;
  const info = document.createElement("p");
  info.textContent = detail;
  row.append(strong, amount, info);
  get(parent).append(row);
}
function renderExpenses() {
  get("total").textContent = money(calculateTotalExpenses());
  get("history").textContent = expenses.length ? "" : "No shared expenses yet.";
  for (const item of expenses) {
    line(
      "history",
      item.title,
      money(item.amountPaise),
      item.date +
        " · Paid by " +
        members[item.paidBy - 1].name +
        " · " +
        item.participantIds.length +
        " people",
    );
  }
}
function renderBalances() {
  get("balances").replaceChildren();
  for (const row of calculateBalances()) {
    line(
      "balances",
      row.name,
      (row.balance > 0 ? "+" : "") + money(row.balance),
      "Paid " + money(row.paid) + " · Share " + money(row.share),
      row.balance > 0 ? "positive" : row.balance < 0 ? "negative" : "",
    );
  }
  renderSettlements();
}
function renderSettlements() {
  const transfers = calculateSettlements();
  get("settlements").replaceChildren();
  for (const { from, to, amountPaise } of transfers) {
    const item = document.createElement("li");
    item.textContent = from + " pays " + to + " " + money(amountPaise);
    get("settlements").append(item);
  }
  get("settlementNote").textContent = transfers.length
    ? "Suggested payments that clear every balance."
    : expenses.length
      ? "Everyone is settled up."
      : "Add an expense to see who should pay whom.";
}
function resetGroup() {
  if (!confirm("Clear all members and expenses?")) return;
  members = [];
  expenses = [];
  get("expense").reset();
  get("group").reset();
  get("memberError").textContent = "";
  renderMembers();
  renderExpenses();
  renderBalances();
}
get("date").defaultValue = new Date(
  Date.now() - new Date().getTimezoneOffset() * 60000,
)
  .toISOString()
  .slice(0, 10);
get("group").addEventListener("submit", addMember);
get("expense").addEventListener("submit", addExpense);
get("reset").addEventListener("click", resetGroup);
renderMembers();
renderExpenses();
renderBalances();
