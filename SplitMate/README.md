# SplitMate – Group Expense Splitter

**JIT ACM · 15 Days Dev Challenge 2026 · JavaScript**

## Table of contents

[Overview](#project-overview) · [Features](#existing-features) · [Source files](#project-directory-structure) · [Functions](#core-functions) · [Setup](#how-to-run-locally) · [Usage](#user-instructions) · [Logic](#core-logic-and-calculations) · [Testing](#testing-guidelines) · [Contributing](#contribution-guidelines)

## Project overview

Three roommates can pay very different amounts for a shared weekend. Reading the transaction list alone does not show who covered more than their share. SplitMate combines the record of payments with an equal share for every person present at each purchase. The same ledger works for a short trip, lunch with classmates or a shared project supply run.

## Problem statement

Friends, roommates and travel groups frequently share expenses for accommodation, food, transportation and other activities.

Manually calculating individual contributions and outstanding balances can become confusing when multiple people pay for different expenses.

Develop a JavaScript-based expense splitting application that calculates shared expenses and displays individual member balances.

## Project objectives

- Keep a distinct identity for each member.
- Record the payer and date of every expense.
- Use integer paise for exact addition.
- Preserve earlier membership when people join.
- Distinguish money paid from money owed.
- Make the group ledger easy to clear.

## Existing features

Forms update two in-memory arrays. Adding a member rebuilds the payer options and balance rows. A submitted expense updates both the history and the balance panel. Every calculation reads the original participant IDs. The displayed summary is derived from transactions and is never used as input to later calculations.

The following actions describe what the current interface supports. Ideas under [Future enhancements](#future-enhancements) are proposals.

## Technology stack

| Technology | Responsibility |
| --- | --- |
| HTML5 | Provides semantic controls and the document structure for keyboard and pointer input. |
| CSS3 | Adapts the layout to the viewport using flexible sizes and local styles. |
| Vanilla JavaScript | Handles events, updates variables and coordinates the functions described below. |
| Number formatting and native forms | Present rupees with Indian grouping and capture dates and payer selections. |

## JavaScript concepts covered

Array mapping captures the membership list at purchase time. A reduction adds expense amounts. Each calculation builds fresh member rows so rendering twice cannot charge anyone twice. Conditional expressions distinguish positive, negative and settled values. The formatter converts internal paise to rupees for display.

## Project directory structure

```text
SplitMate/
├── index.html
├── style.css
├── script.js
├── assets/favicon.svg
├── README.md
└── CONTRIBUTING.md
```

## File descriptions

- [`index.html`](index.html) — Defines the page structure, visible instructions, controls and labels. Loads local scripts in order.
- [`style.css`](style.css) — Align currency values and retain explicit signs. Responsive rules adjust spacing and typography.
- [`script.js`](script.js) — Connects browser events to the application state and renders changes. Start with addMember to trace the main interaction.
- [`assets/favicon.svg`](assets/favicon.svg) — Local vector mark used by the browser tab and heading.
- [`README.md`](README.md) — Explains usage, current behavior and test expectations.
- [`CONTRIBUTING.md`](CONTRIBUTING.md) — Lists development ideas, review checks and the Git workflow.

## Application architecture

The browser builds the HTML document and applies the local stylesheet. Deferred scripts attach listeners after the controls exist. To follow an action in the debugger, find its element ID in `index.html`, locate the corresponding listener in `script.js` and step through the function it calls. For example, place a breakpoint inside `addMember` and inspect the state before the next render.

## Data structures

```js
{ id: 1, title: "Dinner", amountPaise: 120000, paidBy: 1, participantIds: [1, 2, 3], date: "2026-12-26" }
```

A member has an integer ID and a name. The payer references that ID. The participant array is a snapshot. Member IDs start at one and follow insertion order, so subtracting one locates a row. Any future member removal needs to preserve historical references.

## Core functions

| Function | Responsibility | Parameters | Returns |
| --- | --- | --- | --- |
| `addMember` | Validate and append a member | `event` | undefined |
| `renderMembers` | Populate chips and payer options | None | undefined |
| `addExpense` | Validate a purchase and capture participants | `event` | undefined |
| `calculateTotalExpenses` | Sum the ledger in paise | None | Integer paise |
| `calculateIndividualShares` | Allocate integer shares in membership order | `expense` | Array of shares |
| `calculateBalances` | Combine payments and obligations | None | Array of member summaries |
| `calculateSettlements` | Pair debtors with creditors to clear balances | None | Array of transfers in paise |
| `renderExpenses` | Refresh history and the total | None | undefined |
| `renderBalances` | Show signed amounts and shares | None | undefined |
| `renderSettlements` | List suggested payments | None | undefined |
| `resetGroup` | Clear forms and arrays after confirmation | None | undefined |

## Prerequisites

Use a current browser and an optional text editor. All application files are local. No packages, credentials or backend setup are required.

## How to run locally

1. Open the `SplitMate` directory in a file browser.
2. Open [index.html](index.html) in your browser. Keep the other files at their relative paths.
3. Alternatively, open the folder in VS Code and launch `index.html` with Live Server. Use the same address when comparing repeated visits.

## User instructions

1. Add at least two people. Check the member chips for spelling before recording purchases.
2. Enter an expense title and amount in rupees with up to two decimal places.
3. Choose the person who paid the full amount and confirm the expense date. Press Add Expense.
4. Read the transaction and compare the paid amount, share and signed balance for each person.
5. Read Settle up to see who should pay whom.
6. Add later participants before their first shared purchase. Use Reset Group and confirm when the session is complete.

## Application workflow

Add names → enter a purchase → capture the current group → distribute paise → display balances. A new purchase contributes to the amount paid by its payer and the share of every included member.

## Core logic and calculations

Divide 101 paise among three people and each receives 33 paise of cost with two left over. The first two participants take an extra paisa each, giving 34, 34 and 33. For Rahul paying ₹1,200 and Aman paying ₹600 among three people, the equal share is ₹600. Subtract share from paid to obtain +₹600, zero and −₹600 for Rahul, Aman and Priya. The signed total must be zero.

Settle up sorts the people who owe money and the people who are owed by amount, then pairs the largest of each. Each suggested payment clears at least one person, so a group of n people never needs more than n − 1 payments. In the example above Priya pays Rahul ₹600. The list is a suggestion and does not record a payment.

## Input validation

Names ignore case and repeated spaces for duplicate checks. Amounts must be positive decimal numbers with at most two fractional digits. A group total cannot reach ₹1 trillion. The payer must belong to the group.

## Current limitations

All current members participate equally. The extra paise consistently go to earlier participants. Refresh clears the session. The dashboard records expenses without transferring money.

## Future enhancements

- **Percentage-based splitting** — Accept participant percentages. Invalid totals cannot be submitted.
- **Custom amount splitting** — Enter individual rupee shares. The paise sum must equal the receipt.
- **Selective member participation** — Include a subset of the group. Excluded people have no new share.
- **Multiple group management** — Keep independent group ledgers. Switching groups preserves separate totals.

## Contribution opportunities

| Experience | Suggested work | How to check it |
| --- | --- | --- |
| Beginner | Rename members without changing IDs | History reflects the corrected name |
| Intermediate | Allow weighted shares | Weights of two and one divide ₹90 into ₹60 and ₹30 |
| Advanced | Keep independent group ledgers | Switching groups preserves separate totals |

These categories describe the likely complexity of a change. Contributors can propose other ideas, combine improvements and expand the tests or documentation. The [development guide](CONTRIBUTING.md#contribution-opportunities) lists suggested files and observable outcomes.

## Testing guidelines

Start with a clean test session. Exercise each scenario below at desktop width and repeat the interaction on a narrow viewport. Check the browser console for exceptions and verify that keyboard focus remains visible as the page changes.

| Scenario | Expected behavior |
| --- | --- |
| Add Aman and then AMAN | the second entry is rejected |
| Enter 12.345 | no transaction appears |
| Split ₹1.01 three ways | shares total exactly 101 paise |
| Add a fourth member | earlier shares stay unchanged |
| Cancel group reset | all transactions remain |
| Rahul pays ₹1,200 and Aman pays ₹600 with Priya in the group | Settle up shows only Priya pays Rahul ₹600.00 |

When reporting a discrepancy, include member order, exact paise amounts and expected balances. Explain what happened and how it differed from the expected result.

## Contribution guidelines

Read [CONTRIBUTING.md](CONTRIBUTING.md) for local setup, branch examples and the review checklist. Submit your changes through a pull request to the [JavaScript repository](https://github.com/jitacm/15-days-dev-javascript). Include enough test detail for another participant to reproduce your result.

## Browser compatibility

Target current Chrome, Edge, Firefox and Safari releases. Native date controls and currency spacing depend on browser and regional settings. Record the browser version when reporting a difference between devices.

## Data privacy and responsible usage

Use sample names and expenses in shared demonstrations. Financial details stay in memory until the page closes or resets. Never include banking credentials or real receipts in public reports.
