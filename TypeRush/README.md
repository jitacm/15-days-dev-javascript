# TypeRush – Typing Speed Test Application

**JIT ACM · 15 Days Dev Challenge 2026 · JavaScript**

## Table of contents

[Overview](#project-overview) · [Features](#existing-features) · [Source files](#project-directory-structure) · [Functions](#core-functions) · [Setup](#how-to-run-locally) · [Usage](#user-instructions) · [Logic](#core-logic-and-calculations) · [Testing](#testing-guidelines) · [Contributing](#contribution-guidelines)

## Project overview

For anyone practicing for a typing assessment, a familiar passage can hide small mistakes. TypeRush draws from thirty short English passages on topics from programming to nature. A learner can repeat the same material to practice accuracy or request unfamiliar text to see how their pace changes. The final screen separates speed from precision so a fast round with many errors is easy to recognize.

## Problem statement

Typing speed and accuracy are important skills for students, programmers and professionals.

Many users struggle to measure their typing performance and identify areas where they can improve.

Develop an interactive typing speed test application that allows users to practice typing, measure their typing speed and evaluate basic performance using JavaScript.

## Project objectives

- Offer fresh English text without a network connection.
- Separate reading time from timed practice.
- Measure gross speed over the actual attempt.
- Compare characters at matching positions.
- Account for corrections made before finishing.
- Provide repeatable rounds with independent clocks.

## Existing features

The deferred data script loads before the event listeners. Starting enables the field. The first nonempty input creates an interval that checks the clock every 100 milliseconds. Repeated input uses that same interval. Both finish paths clear it and disable typing. A delayed tick uses the actual time difference so a busy browser cannot silently add extra seconds.

The following actions describe what the current interface supports. Ideas under [Future enhancements](#future-enhancements) are proposals.

While typing, a line under the input shows live WPM (after the first second) and accuracy. Matching characters in the passage turn green, and mistakes are highlighted in red with an underline. Correcting a mistake removes its mark.

Choose a test length of 30, 60 or 120 seconds before the clock starts. References to one minute below describe the default.

The best WPM for each length is saved in the browser. A round needs at least 90% accuracy and 10 seconds of typing to set it. Pasted rounds do not count.

After a round, **Keys to practise** lists up to three characters that were mistyped most, including mistakes corrected before the end.

## Technology stack

| Technology | Responsibility |
| --- | --- |
| HTML5 | Provides semantic controls and the document structure for keyboard and pointer input. |
| CSS3 | Adapts the layout to the viewport using flexible sizes and local styles. |
| Vanilla JavaScript | Handles events, updates variables and coordinates the functions described below. |
| Performance API and intervals | Measure elapsed milliseconds and refresh the visible countdown. |

## JavaScript concepts covered

A paragraph object pairs a topic with its text. Filtering removes the last passage before random selection. An input listener records the first timestamp. A loop checks positions in the final string, including punctuation, spaces and case. A missing letter can shift every later comparison.

## Project directory structure

```text
TypeRush/
├── index.html
├── style.css
├── script.js
├── paragraphs.js
├── assets/favicon.svg
├── README.md
└── CONTRIBUTING.md
```

## File descriptions

- [`index.html`](index.html) — Defines the page structure, visible instructions, controls and labels. Loads local scripts in order.
- [`style.css`](style.css) — Keep the passage readable above the input. Responsive rules adjust spacing and typography.
- [`script.js`](script.js) — Connects browser events to the application state and renders changes. Start with newParagraph to trace the main interaction.
- [`paragraphs.js`](paragraphs.js) — Supplies thirty original passages as an array of topic and text pairs.
- [`assets/favicon.svg`](assets/favicon.svg) — Local vector mark used by the browser tab and heading.
- [`README.md`](README.md) — Explains usage, current behavior and test expectations.
- [`CONTRIBUTING.md`](CONTRIBUTING.md) — Lists development ideas, review checks and the Git workflow.

## Application architecture

The browser builds the HTML document and applies the local stylesheet. Deferred scripts attach listeners after the controls exist. To follow an action in the debugger, find its element ID in `index.html`, locate the corresponding listener in `script.js` and step through the function it calls. For example, place a breakpoint inside `newParagraph` and inspect the state before the next render.

## Data structures

```js
{ topic: "Science", text: "A glass of cold water..." }
```

The sample above abbreviates a passage. The topic supplies context and the full text sets the maximum input length. A separate accepted string holds the last entry before the deadline. A null start time distinguishes a ready test from an active test.

## Core functions

| Function | Responsibility | Parameters | Returns |
| --- | --- | --- | --- |
| `newParagraph` | Select a different prompt and return to reading mode | None | undefined |
| `reset` | Clear the active interval and prepare the field | `ready` | undefined |
| `tick` | Update elapsed time and check both finish conditions | None | undefined |
| `finish` | Compare the accepted text and build the result panel | `seconds` | undefined |

## Prerequisites

Use a current browser and an optional text editor. All application files are local. No packages, credentials or backend setup are required.

## How to run locally

1. Open the `TypeRush` directory in a file browser.
2. Open [index.html](index.html) in your browser. Keep the other files at their relative paths.
3. Alternatively, open the folder in VS Code and launch `index.html` with Live Server. Use the same address when comparing repeated visits.

## User instructions

1. Read the topic and passage. New Paragraph discards any current round and selects different text.
2. Press Start Test. Spend a moment locating the first line. The counter still reads 60 seconds.
3. Type into the large field and use Backspace to correct mistakes. The clock continues even if you erase the entire entry.
4. Fill the passage length or wait for time to run out. Review speed, accuracy, total characters and incorrect positions.
5. Press Restart Test to practice the same text again. The field receives focus and waits for a fresh first character.

## Application workflow

Reading → ready → timed entry → results. Restart moves directly to ready with the same passage. New Paragraph returns to reading mode. The first keystroke starts the timer again in either case.

## Core logic and calculations

Gross WPM equals characters divided by five divided by elapsed minutes. For 150 characters over 30 seconds, the result is 60 WPM. If six positions differ, 144 correct positions divided by 150 give 96% accuracy. An untyped suffix does not count as mistakes. Whole-number rounding keeps the summary compact. Corrected mistakes disappear from these counts because the comparison uses the current text.

## Input validation

Empty input cannot start a timer. Zero elapsed time yields zero WPM and a blank final answer yields zero accuracy. A completed length closes the round even if some letters differ.

## Current limitations

The timer has a fixed duration. Pasting is allowed, so use this for practice rather than verified assessment. Speed is a gross character measure and cannot distinguish a pasted passage from typing.

## Future enhancements

- **Real-time WPM calculation** — Display a provisional speed during typing. The estimate agrees with the final formula.
- **Multiple time durations** — Offer shorter and longer rounds. Restart honors the selected length.
- **Easy, medium and hard difficulty** — Group passages by vocabulary and punctuation. A new passage respects the chosen level.
- **Custom paragraph creation** — Accept pasted practice text. Blank passages cannot start a test.

## Contribution opportunities

| Experience | Suggested work | How to check it |
| --- | --- | --- |
| Beginner | Display a provisional speed during typing | The estimate agrees with the final formula |
| Intermediate | Mark matched and mismatched positions | Correcting a letter removes its error mark |
| Advanced | Support composed characters and input methods | Composition does not prematurely finish a test |

These categories describe the likely complexity of a change. Contributors can propose other ideas, combine improvements and expand the tests or documentation. The [development guide](CONTRIBUTING.md#contribution-opportunities) lists suggested files and observable outcomes.

## Testing guidelines

Start with a clean test session. Exercise each scenario below at desktop width and repeat the interaction on a narrow viewport. Check the browser console for exceptions and verify that keyboard focus remains visible as the page changes.

| Scenario | Expected behavior |
| --- | --- |
| Submit five wrong characters and wait a minute | 1 WPM and five errors |
| Erase the whole answer after starting | the clock continues |
| Restart twice | the field stays empty with a full minute |
| Request a new prompt while typing | no previous timer changes the new prompt |
| Finish with an exact copy | accuracy reaches 100% |

When reporting a discrepancy, include elapsed seconds, target excerpt and final character count. Explain what happened and how it differed from the expected result.

## Contribution guidelines

Read [CONTRIBUTING.md](CONTRIBUTING.md) for local setup, branch examples and the review checklist. Submit your changes through a pull request to the [JavaScript repository](https://github.com/jitacm/15-days-dev-javascript). Include enough test detail for another participant to reproduce your result.

## Browser compatibility

Target current Chrome, Edge, Firefox and Safari releases. Mobile keyboards may autocorrect text. Check capitalization and spaces if the accuracy seems unexpected. Record the browser version when reporting a difference between devices.

## Data privacy and responsible usage

Typed text stays in page memory. Only the best WPM values are saved in the browser. Practice using the supplied passages. A shared screen may expose whatever is in the input field.
