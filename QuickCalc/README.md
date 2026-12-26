# QuickCalc – Basic Calculator Application

**JIT ACM | 15 Days Dev Challenge 2026**  
**Domain:** JavaScript

## Project Overview

QuickCalc is a four-operation calculator that runs in a browser. Each button press updates the calculator's state and display. Follow a calculation from the first digit to the final result to see how JavaScript connects the keypad to the arithmetic.

## Problem Statement

Develop an interactive calculator application that allows users to perform basic arithmetic operations such as addition, subtraction, multiplication and division.

Improve the application by introducing useful mathematical features, better input handling, calculation management and user interface enhancements.

## Project Objectives

- Make common calculations easy to perform on desktop and mobile screens.
- Keep track of the first number, selected operator and current input.
- Handle incomplete input and division by zero predictably.
- Let users continue from a result or start a new calculation.

## Technology Stack

| Technology | Purpose |
| --- | --- |
| HTML5 | Native buttons and a calculator display |
| CSS3 | Responsive keypad grid, colours and interaction states |
| Vanilla JavaScript | Functions, conditional logic, number conversion and arithmetic |
| Browser DOM APIs | Click listeners and display updates |

## Currently Implemented Features

- A responsive keypad with digits 0–9, a decimal point and a live display.
- Addition, subtraction, multiplication, division and equals.
- A single decimal point per number. Pressing the decimal point first starts with `0.`.
- Pressing a second operator before entering a number replaces the selected operator.
- Pressing equals with a missing operand leaves the calculation in place.
- Keyboard input: digits, `.`, `+`, `-`, `*`, `/`, **Enter** or `=`, **Backspace**, and **Escape** for AC.
- **⌫** deletes the last digit of the number being typed.
- **History** keeps the last five calculations, saved in the browser. Select one to reuse its result, or **Clear** the list.
- **AC** resets the calculator, including after a division-by-zero error.
- After a result, press a digit to start fresh or an operator to continue. Chained operations run from left to right.

## Project Structure

```text
QuickCalc/
├── index.html
├── style.css
├── script.js
├── assets/
│   └── favicon.svg
└── README.md
```

## Getting Started

Open `QuickCalc/index.html` directly in a browser. No installation or setup is required.

If you use VS Code with Live Server, right-click `index.html` and select **Open with Live Server**.

Try **6 × 7 =** to get **42**. Then press **÷ 2 =** to get **21**. Press **AC** to return to **0**.

## Contribution Opportunities

Choose a focused change from the table or propose another relevant improvement. Check open issues and Pull Requests first to see what others are working on.

| Area | Suggested Contributions |
| --- | --- |
| Calculator Functionality | Add backspace to correct a digit, a double-zero key for faster entry, a sign toggle or a calculation counter. |
| Mathematical Operations | Add percentages, squares, square roots, cubes, powers, remainders or reciprocals. |
| Memory | Let users clear (MC), recall (MR), add to (M+) or subtract from (M−) a stored value. |
| Unit Conversion | Add a basic mode for converting between common units. |
| Keyboard Interaction | Support keyboard input and provide a guide to available shortcuts. |
| Calculation History | Show the previous calculation or a list of past calculations. Let users reuse a result, search records, delete one entry, clear the history or export it as text. |
| Results | Add a copy button and confirm successful copies. Offer decimal precision settings or automatic number formatting. |
| User Interface | Add dark mode, custom colour themes or optional key sounds with a mute control. Refine button animations and mobile layouts. |
| Error Handling | Improve error messages, offer reset confirmation or make long values easier to read when they exceed the display width. |
| Data Storage | Use localStorage to retain calculation history or restore a selected theme between visits. |
| Accessibility | Improve focus visibility, screen reader feedback or touch target spacing. |
| Code Quality | Simplify repeated logic or document tricky input sequences with reproducible test cases. |

## How to Contribute

1. Fork the official [15-days-dev-javascript repository](https://github.com/jitacm/15-days-dev-javascript).
2. Clone your fork, replacing `YOUR-USERNAME` with your GitHub username.

   ```bash
   git clone https://github.com/YOUR-USERNAME/15-days-dev-javascript.git
   cd 15-days-dev-javascript
   ```

3. Create a branch named for your improvement.

   ```bash
   git switch -c feature/quickcalc-backspace
   ```

4. Navigate to the project folder.

   ```bash
   cd QuickCalc
   ```

5. Implement your selected change.
6. Test your change and the existing calculator. Try the checks below on narrow and wide screens.
7. Review, commit and push your changes. Adapt the example commit message to your work.

   ```bash
   git status
   git add .
   git diff --cached
   git commit -m "Add a backspace button to QuickCalc"
   git push -u origin HEAD
   ```

8. Open a Pull Request from your branch to [jitacm/15-days-dev-javascript](https://github.com/jitacm/15-days-dev-javascript).

### Quick checks

Start each row with **AC**.

| Button sequence | Expected display |
| --- | --- |
| 10 + 5 = | 15 |
| 20 − 8 = | 12 |
| 6 × 7 = | 42 |
| 20 ÷ 4 = | 5 |
| 5 − 10 = | -5 |
| 2.5 + 1.5 = | 4 |
| 10 ÷ 0 = | Cannot divide by zero |
| 10 ÷ 0 = AC | 0 |
| 2 . . 5 | 2.5 |
| 8 + × 3 = | 24 |
| 8 + = 2 = | 10 |
| 2 + 3 = 7 | 7 |
| 2 + 3 = × 4 = | 20 |

## Contribution Guidelines

- Change only files inside `QuickCalc/`. Avoid unrelated edits.
- Keep the existing technology stack and use readable names and small functions.
- Preserve existing behaviour and test arithmetic, decimal input and error recovery before submitting.
- Give your Pull Request a meaningful title. Describe what changed, why it helps and how you tested it.
- Include screenshots for interface changes where applicable.
- Avoid duplicate changes and unnecessary contributions.

## Submission Guidelines

**Your GitHub Pull Request is your submission.** No separate Google Form submission is required.

## Learning Outcomes

By contributing to QuickCalc, you can practise how to:

- Use variables, constants and assignment operators to track application state.
- Build decimal input as a string and convert it to a number for arithmetic.
- Use comparison operators, conditionals and switch statements to select operations and validate input.
- Write functions with clear return values and handle errors without losing control of the application.
- Select DOM elements, register event listeners and update the display with textContent.

## Event Information

**JIT ACM Student Chapter**  
15 Days Dev Challenge 2026

**CODE. COMMIT. CONQUER.**
