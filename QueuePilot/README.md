![Queue tickets and service desk](assets/images/banner.webp)

# QueuePilot — Digital Token and Queue Management System

**Every customer. An organized queue.**

JavaScript · JIT ACM Student Chapter · 15 Days Dev Challenge 2026

## Contents

[Overview](#overview) · [Behavior](#existing-features) · [Modules](#directory-structure) · [Logic](#algorithms-and-business-logic) · [Setup](#installation-and-local-setup) · [Walkthrough](#worked-example) · [Testing](#testing) · [Contributing](#contributing)

## Overview

An admissions desk may have three staff members but a single line of visitors. QueuePilot gives each arrival a short printable reference. Staff work from the dashboard while visitors follow a public board in a separate tab. Both pages read the same browser state, so a second monitor on the operator computer can show assignments without exposing the controls.

## Problem statement

Hospitals, banks, admission offices and service centers frequently experience overcrowding and confusion because customers do not know when their turn will arrive. Develop a browser-based digital token management system that generates unique tokens, manages waiting customers, assigns service counters and displays current token status. The application should support an operator screen and a public queue display running in separate browser tabs on the same device. The application must operate without a backend server.

## Objectives

Give each arrival a durable identity even when daily numbering restarts. Preserve arrival order across categories, prevent simultaneous assignment and keep the public display current. Trace how private state, event listeners and browser coordination work together.

## Existing features

**Issue a ticket**  
Choose General Enquiry, Document Verification or Fee Assistance. Tick Priority service for an elderly visitor, a visitor with a disability or an expectant parent. Generate token creates a waiting entry and displays the latest slip with its timestamp. The option clears after each ticket. Print ticket opens the system print dialog for that slip.

**Call customers**  
Three independent counters share the same line. A free desk offers Call Next when work is waiting. Priority tickets are called first. After two priority calls in a row, the next call goes to a regular customer if one is waiting. Each active card displays its ticket, category and elapsed service time.

**Handle absence**  
Skip releases the counter. The waiting list retains the arrival timestamp and status. Recall puts a skipped customer behind the current waiting customers of the same group. Elapsed time runs from initial arrival.

**Finish service**  
Complete records the end time. The history lists the most recent finishes first, including desk and duration. Completed tickets cannot be called again.

**Read the dashboard**  
Generated and completed counts use today's local date. Waiting and serving show the current backlog. Mean service and the two wait estimates, one for a new regular ticket and one for a new priority ticket, use completed services since reset. Need history means there is no completed sample.

**Run a public screen**  
Public Display opens display.html. It shows the clock, three assignments and up to six upcoming tickets in call order. A star marks priority tickets. Reset daily queue asks for confirmation before clearing the entire ledger, including unfinished work.

## Technology stack

| Technology | Purpose | Application use | Browser interface |
| --- | --- | --- | --- |
| HTML and CSS | Present the workspace | Responsive controls and readable values | DOM, media queries |
| JavaScript modules | Separate decisions from display | Counter assignments | ES module loader |
| Native APIs | Handle browser operations | Every customer. An organized queue. | Web Locks, BroadcastChannel, storage events |

## Core JavaScript concepts

FIFO means the earliest eligible record is removed first. It applies within the priority group and within the regular group. A class encapsulates the ledger in a private field. Its methods constrain transitions and snapshot returns a deep copy. A closure in a counter button retains the ticket ID it was rendered for. The local CustomEvent updates the writing tab, while a BroadcastChannel message and storage events tell peers to reload committed data.

The following example uses the module bindings described below. The final expression shows the expected result.

```js
const q = new ServiceQueue()
q.enqueue("General Enquiry")
q.enqueue("Fee Assistance")
q.dequeue(2).number // "A001"
```

## Application architecture

```mermaid
flowchart TD
  n0["Operator action"] --> n1
  n1["Web Lock"] --> n2
  n2["Read ledger"] --> n3
  n3["Transition"] --> n4
  n4["Save snapshot"] --> n5
  n5["Local and peer refresh"]
```

The operator acquires a named exclusive lock and reads storage inside it. A failed mutation stops before the write. Successful saves notify both pages. The clock refreshes labels each second. Wait estimates are snapshots calculated when the ledger renders.

## Directory structure

```text
QueuePilot/
├── assets/
│   ├── icons/
│   │   ├── add.svg
│   │   ├── clear.svg
│   │   └── go.svg
│   ├── images/
│   │   ├── banner.webp
│   │   ├── empty.webp
│   │   └── hero.webp
│   ├── favicon.svg
│   └── logo.svg
├── css/
│   ├── display.css
│   ├── responsive.css
│   ├── style.css
│   └── variables.css
├── js/
│   ├── app.js
│   ├── counters.js
│   ├── display.js
│   ├── priority.js
│   ├── queue.js
│   ├── statistics.js
│   ├── storage.js
│   ├── synchronization.js
│   ├── token.js
│   ├── ui.js
│   ├── utils.js
│   └── view.js
├── tests/
│   ├── index.html
│   ├── queue.test.js
│   └── testRunner.js
├── CONTRIBUTING.md
├── README.md
├── display.html
└── index.html
```

The entry page loads `js/app.js`. CSS variables define the palette, style rules handle the base layout and responsive rules adapt it for smaller screens. Local images supply the documentation banner, introductory illustration and empty view. The SVG marks identify the app and controls. [display.html](display.html) runs the dedicated public board separately from the controls.

- [`app.js`](js/app.js) — Coordinate operator actions.
- [`counters.js`](js/counters.js) — Map desks to active tickets.
- [`display.js`](js/display.js) — Refresh public assignments.
- [`priority.js`](js/priority.js) — Decide the call order.
- [`queue.js`](js/queue.js) — Enforce ticket state transitions.
- [`statistics.js`](js/statistics.js) — Estimate wait and service times.
- [`storage.js`](js/storage.js) — Read and write the ledger.
- [`synchronization.js`](js/synchronization.js) — Coordinate locked writes and cross-tab updates.
- [`token.js`](js/token.js) — Create a numbered record.
- [`ui.js`](js/ui.js) — Build the operator panels.
- [`utils.js`](js/utils.js) — Format time labels and elapsed intervals.
- [`view.js`](js/view.js) — Construct text-safe DOM elements and surface messages.

## Data structures

```json
[{"id":"demo-id","number":"A001","category":"General Enquiry","priority":false,"created":1000,"counter":2,"status":"SERVING","start":2000,"end":null,"call":1,"run":0}]
```

An array preserves arrival order. `call` numbers each call in sequence. `run` counts the priority calls in a row up to and including that call. Both stay after a recall, so skipping a ticket does not restart the count. Ledgers saved without `priority`, `call` and `run` still open, and their tickets are regular. IDs are UUIDs in the running app. Numeric times are milliseconds from the Unix epoch. WAITING becomes SERVING when called. SERVING becomes COMPLETED or SKIPPED. Only SKIPPED can return to WAITING.

## Core functions

| Name | Source | Parameters | Return | Responsibility |
| --- | --- | --- | --- | --- |
| `callOrder` | [`priority.js`](js/priority.js) | rows | Tickets | List waiting tickets in call order |
| `ServiceQueue.enqueue` | [`queue.js`](js/queue.js) | category, now, priority | Ticket | Append the next number |
| `ServiceQueue.dequeue` | [`queue.js`](js/queue.js) | counter, now | Ticket | Serve the first eligible visitor |
| `ServiceQueue.peek` | [`queue.js`](js/queue.js) | none | Ticket or undefined | Inspect the head |
| `ServiceQueue.recallToken` | [`queue.js`](js/queue.js) | id | undefined | Move an absent visitor to the tail |
| `metrics` | [`statistics.js`](js/statistics.js) | rows, now | Object | Compute durations and current loads |
| `commit` | [`synchronization.js`](js/synchronization.js) | change | Promise | Serialize writes and notify views |

## Algorithms and business logic

The next ticket is chosen from the heads of two groups. The waiting list and the public board use the same function as Call Next, so they show the real order.

```text
if a regular ticket waits and (no priority ticket waits or run >= 2)
    call the first regular ticket and set run to 0
else
    call the first priority ticket and add 1 to run
```

With A001 and A002 regular and A003 to A005 priority, the order is A003, A004, A001, A005, A002. The limit is `maxPriorityRun` in `js/priority.js`.

Set idle desk loads to zero and busy loads to their remaining estimated time. Allocate each waiting customer to the least loaded desk. The smallest final load estimates the delay for a new regular visitor. The priority estimate counts only the tickets that would be called before a new priority ticket. Later priority arrivals can make a regular visitor wait longer than the estimate. With three idle desks, three waiting customers and a two-minute mean, the next arrival waits about two minutes. A service running beyond the mean contributes zero remaining time, so treat the estimate as approximate.

```text
for each waiting ticket
    add mean duration to the least loaded counter
return the smallest counter load
```

With three fixed counters the estimate scans n tickets in O(n) time. Ledger snapshots require O(n) space. A complete history render also sorts completed tickets, taking O(c log c) comparisons for c completions under a comparison sort.

## Browser APIs and data storage

LocalStorage stores the JSON ledger under queuepilot.v1. Startup parses and checks records before use. Use the same origin, port, browser profile and storage partition for every tab. Web Locks requires a trustworthy context such as localhost. When locks are missing the app refuses writes. A storage error prevents a successful update. Keep the operator tab open while serving.

## Interface and design

A navy operator rail separates navigation from the white cards. Blue marks ticket actions and teal marks service stations. Narrow layouts put the links above the cards. The public page uses large text against navy. System fonts keep controls consistent across platforms. Monospace text is used for technical values. Tab through interactive elements to check the visible focus ring.

## System requirements

Use a recent desktop browser, VS Code with Live Server and Git for the fork workflow. Run on localhost or HTTPS for permission-sensitive browser APIs. The application has no external package dependencies.

## Installation and local setup

Fork the [JavaScript repository](https://github.com/jitacm/15-days-dev-javascript) on GitHub. Replace YOUR-USERNAME with the account that owns your fork. Start in the directory where you keep repositories.

```bash
git clone https://github.com/YOUR-USERNAME/15-days-dev-javascript.git
cd 15-days-dev-javascript
cd QueuePilot
code .
```

Open the folder in VS Code manually if the `code` command is unavailable. Install the Live Server extension from Extensions if needed. Open `index.html`, right-click and choose **Open with Live Server**. Use the localhost or 127.0.0.1 address shown in your browser. HTTP gives imported modules a consistent origin and allows browser requests for relative files. A double-clicked file URL can block both.

## How to use the application

1. Open the dashboard and Public Display on the same machine.
2. Generate General Enquiry, Document Verification and Fee Assistance in order.
3. Call Next at desks 1 and 2. The board shows A001 and A002 while A003 waits.
4. Skip A001 and recall it. The next free counter calls A003 first.
5. Complete A002. Compare its recorded duration with the dashboard mean and review history before resetting.

## Worked example

At an admissions desk, two staff members call A001 and A002. A003 remains waiting. If the first visitor steps away, Skip allows desk 1 to take A003. Recalling A001 returns the ticket to the line without interrupting A002.

## Testing

Open [the browser runner](tests/index.html) from Live Server. The test module imports application functions and passes cases to `testRunner.js`. Wait for the summary, compare expected and actual values, then reload to rerun. The runner contains 23 checks. The following manual scenarios cover additional interactions. Use disposable local data for destructive checks.

| ID | Check | Input or action | Expected behavior |
| --- | --- | --- | --- |
| 01 | Issue | General Enquiry on empty ledger | A001 appears |
| 02 | Advance sequence | Document Verification after A001 | A002 appears |
| 03 | Share line | Call at desk 3 | A001 moves to desk 3 |
| 04 | Double assignment | Observe busiest desk | An active ticket appears at one desk |
| 05 | Serve in parallel | Call A002 at desk 1 | Both desks show distinct tickets |
| 06 | Skip | Skip A001 | Desk 3 frees and skipped status appears |
| 07 | Recall | Issue A003 then recall A001 | A003 stays ahead of A001 |
| 08 | Finish | Complete A002 | One dated entry in history |
| 09 | Estimate | First completion | Need history changes to a duration |
| 10 | Refresh | Reload operator | Remaining ticket order survives |
| 11 | Observe | Open board and call next | Board mirrors assignment |
| 12 | Print | Latest ticket print preview | Slip excludes navigation |
| 13 | Cancel reset | Dismiss confirmation | History remains |
| 14 | Reset | Confirm reset | No waiting or active tickets |
| 15 | New ledger | Generate after reset | A001 starts a fresh sequence |
| 16 | Priority order | Issue two regular tickets, then three with Priority service | List and board show A003, A004, A001, A005, A002 |
| 17 | Option clears | Generate a priority ticket | Priority service is no longer ticked |

## Troubleshooting

The counter must be free and the ticket must still be waiting. If the board lags, compare both address bars including the port. Check site storage permissions. A confirmed reset replaces the ledger permanently.

For a blank workspace open Developer Tools and look for failed module requests. Check the case of each path and make sure the server root contains this project's index file. A response beginning with HTML instead of JavaScript usually indicates the wrong route. Reload after correcting the server root.

## Browser compatibility

The included runner passed in headless Chromium 131 using a local HTTP server. Width checks included 360, 390, 768, 1024, 1280, 1440 and 1920 CSS pixels. Current Edge, Firefox and Safari are expected to support the main module-based interface but were not independently tested. Browser permissions and operating-system dialogs vary.

## Privacy and security

Use fictional service examples in reports. Ticket numbers and timestamps are visible to other people using this browser profile. Public Display is a presentation view without access control. No synchronization occurs between separate devices.

## Git and GitHub workflow

From inside `QueuePilot/` create a branch in the cloned fork. Replace the example branch and message with wording that describes your actual work.

```bash
git switch -c work/queuepilot-short-description
```

Make your changes, run the tests and check the staged paths before committing.

```bash
git status --short
git diff
git add -- .
git diff --cached
git commit -m "Describe the verified change in QueuePilot"
git push -u origin work/queuepilot-short-description
```

Open a pull request from the branch on your fork to the default branch of [jitacm/15-days-dev-javascript](https://github.com/jitacm/15-days-dev-javascript). Confirm the base repository and inspect Files changed.

## Contributing

Read the [project guide](CONTRIBUTING.md) before submitting. Include the relevant inputs and observed behavior. Your pull request is your submission.

## References

- [MDN · BroadcastChannel](https://developer.mozilla.org/en-US/docs/Web/API/BroadcastChannel)
- [MDN · JavaScript modules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)

## Acknowledgements

JIT ACM Student Chapter · 15 Days Dev Challenge 2026. The original banner and in-app illustrations were generated for QueuePilot. Its local vector symbols accompany the interface.
