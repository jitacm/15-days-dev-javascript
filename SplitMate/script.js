
"use strict";

const get = (id) => document.getElementById(id);

let members = [];
let expenses = [];

const money = (paise) =>
  (paise / 100).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });

function addMember(event) {
  event.preventDefault();

  const name = get("name").value.trim().replace(/\s+/g, " ");

  if (
    !name ||
    members.some(
      (member) => member.name.toLowerCase() === name.toLowerCase()
    )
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
    const chip = document.createElement("div");
    chip.className = "member-chip";

    const name = document.createElement("span");
    name.textContent = member.name;

    const renameButton = document.createElement("button");
    renameButton.type = "button";
    renameButton.className = "rename-button";
    renameButton.textContent = "Rename";
    renameButton.setAttribute("aria-label", `Rename ${member.name}`);

    renameButton.addEventListener("click", () => {
      startRenameMember(member.id, chip);
    });

    chip.append(name, renameButton);
    get("members").append(chip);

    get("payer").add(new Option(member.name, member.id));
  }

  if (previous && members.length) {
    get("payer").value = previous;
  }

  get("save").disabled = members.length < 2;

  get("error").textContent =
    members.length < 2
      ? "Add at least two members to split expenses."
      : "";
}

function startRenameMember(memberId, chip) {
  const member = members.find((item) => item.id === memberId);

  if (!member) return;

  get("memberError").textContent = "";
  chip.replaceChildren();

  const input = document.createElement("input");
  input.type = "text";
  input.value = member.name;
  input.maxLength = 50;
  input.setAttribute("aria-label", `New name for ${member.name}`);

  const saveButton = document.createElement("button");
  saveButton.type = "button";
  saveButton.textContent = "Save";
  saveButton.className = "rename-button";

  const cancelButton = document.createElement("button");
  cancelButton.type = "button";
  cancelButton.textContent = "Cancel";
  cancelButton.className = "cancel-button";

  function saveRename() {
    const newName = input.value.trim().replace(/\s+/g, " ");

    if (!newName) {
      get("memberError").textContent = "Member name cannot be empty.";
      input.focus();
      return;
    }

    const duplicate = members.some(
      (item) =>
        item.id !== memberId &&
        item.name.toLowerCase() === newName.toLowerCase()
    );

    if (duplicate) {
      get("memberError").textContent =
        "A member with this name already exists.";
      input.focus();
      return;
    }

    member.name = newName;

    get("memberError").textContent = "";

    renderMembers();
    renderExpenses();
    renderBalances();
  }

  function cancelRename() {
    get("memberError").textContent = "";
    renderMembers();
  }

  saveButton.addEventListener("click", saveRename);
  cancelButton.addEventListener("click", cancelRename);

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      saveRename();
    }

    if (event.key === "Escape") {
      cancelRename();
    }
  });

  chip.append(input, saveButton, cancelButton);
  input.focus();
  input.select();
}

function calculateTotalExpenses() {
  return expenses.reduce((sum, item) => sum + item.amountPaise, 0);
}

function addExpense(event) {
  event.preventDefault();

  const title = get("title").value.trim();
  const raw = get("amount").value.trim();

  const [whole, fraction = ""] = raw.split(".");
  const amountPaise =
    Number(whole) * 100 + Number(fraction.padEnd(2, "0"));

  const paidBy = Number(get("payer").value);
  const date = get("date").value;

  if (
    !title ||
    !date ||
    members.length < 2 ||
    !members.some((member) => member.id === paidBy)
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

  get("title").value = "";
  get("amount").value = "";
  get("error").textContent = "";

  renderExpenses();
  renderBalances();
}

function calculateIndividualShares(expense) {
  const count = expense.participantIds.length;

  return expense.participantIds.map((id, index) => ({
    id,
    share:
      Math.floor(expense.amountPaise / count) +
      (index < expense.amountPaise % count ? 1 : 0),
  }));
}

function calculateBalances() {
  const rows = members.map((member) => ({
    ...member,
    paid: 0,
    share: 0,
  }));

  for (const item of expenses) {
    rows[item.paidBy - 1].paid += item.amountPaise;

    for (const part of calculateIndividualShares(item)) {
      rows[part.id - 1].share += part.share;
    }
  }

  return rows.map((row) => ({
    ...row,
    balance: row.paid - row.share,
  }));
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

  get("history").textContent = expenses.length
    ? ""
    : "No shared expenses yet.";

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
        " people"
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
      row.balance > 0
        ? "positive"
        : row.balance < 0
          ? "negative"
          : ""
    );
  }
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
  Date.now() - new Date().getTimezoneOffset() * 60000
)
  .toISOString()
  .slice(0, 10);

get("group").addEventListener("submit", addMember);
get("expense").addEventListener("submit", addExpense);
get("reset").addEventListener("click", resetGroup);

renderMembers();
renderExpenses();
