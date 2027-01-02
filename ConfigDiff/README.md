![Nested document blocks](assets/images/banner.webp)

# ConfigDiff — JSON Comparison and Validation Tool

**Understand every change in your JSON.**

JavaScript · JIT ACM Student Chapter · 15 Days Dev Challenge 2026

## Contents

[Overview](#overview) · [Behavior](#existing-features) · [Modules](#directory-structure) · [Logic](#algorithms-and-business-logic) · [Setup](#installation-and-local-setup) · [Walkthrough](#worked-example) · [Testing](#testing) · [Contributing](#contributing)

## Overview

When a deployment behaves differently from a local build, two configuration documents can look almost identical. ConfigDiff parses both inputs in the browser and traces the changes to their exact locations. A reviewer can distinguish a removed setting from one whose value became null, or a numeric setting from a string with the same digits.

## Problem statement

Software developers frequently compare JSON configuration files, API responses, application settings and structured data exports. Manually comparing deeply nested JSON documents becomes difficult when objects contain hundreds of properties and multiple levels of nested arrays. Develop a browser-based developer utility that validates two JSON documents and identifies structural and value differences through a custom recursive JavaScript algorithm. Do not use external JSON comparison libraries.

## Objectives

Compare without changing either parsed input. Respect array order while ignoring object key order. Preserve the difference between missing keys and present values. Use recursion and ownership checks to produce a navigable explanation of each change.

## Existing features

**Enter documents**  
Type into independent original and updated editors. Line numbers follow vertical scrolling. Character counts and syntax messages refresh shortly after input. A root can be a single JSON value.

**Import locally**  
Each editor accepts a .json file. Size and syntax are checked before replacing the text. A rejected file leaves the existing editor intact.

**Read examples**  
Load sample fetches two application settings files. Compare their server configuration, interface preferences, channels and nested feature tabs.

**Format and copy**  
Format JSON indents populated inputs by two spaces. Copy formatted places the selected document on the clipboard. A denied write displays an error.

**Swap documents**  
Swap documents reverses the original and updated inputs without losing either value. Compare again to inspect the changes in the opposite direction.

**Export a report**  
After a successful comparison, choose Export report to download `configdiff-report.json`. The report contains the summary counts and the structured change tree. Editing either document clears the previous report so stale results cannot be exported.

**Inspect results**  
Compare displays additions, removals, modified values, type changes and their sum. Expand branches to see paths and old and new values. A matching result still shows the parsed leaves.

**Refresh the comparison**  
Typing immediately discards the previous result. Clear asks before removing both documents. Recompare after an edit to calculate fresh counts.

## Technology stack

| Technology | Purpose | Application use | Browser interface |
| --- | --- | --- | --- |
| HTML and CSS | Present the workspace | Responsive controls and readable values | DOM, media queries |
| JavaScript modules | Separate decisions from display | Nested comparison paths | ES module loader |
| Native APIs | Handle browser operations | Understand every change in your JSON. | JSON, Object.hasOwn, Clipboard |

## Core JavaScript concepts

Recursion means calling the same comparison function on a smaller pair of values. Explicit type checks distinguish arrays and null before ordinary objects. A Set collects the union of property names. Object.hasOwn checks membership without trusting a user-supplied method. Tree traversal visits each reported child to total its classification.

The following example uses the module bindings described below. The final expression shows the expected result.

```js
const left = parse('{"a.b":false}')
const right = parse('{"a.b":0}')
diff(left,right).children[0].path // ["a.b"]
summary(diff(left,right)).type // 1
```

## Application architecture

```mermaid
flowchart TD
  n0["Editor or file"] --> n1
  n1["Parse and validate"] --> n2
  n2["Compare pairs"] --> n3
  n3["Count leaves"] --> n4
  n4["Expandable tree"]
```

The editor factory clones a template for each side and captures its textarea and gutter in a closure. An input listener invalidates old comparisons immediately while a debounce delays syntax feedback. Compare performs fresh synchronous parsing even if that delay is pending. Imported values and errors are written through text nodes.

## Directory structure

```text
ConfigDiff/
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
│   ├── comparison.css
│   ├── editor.css
│   ├── responsive.css
│   ├── style.css
│   └── variables.css
├── js/
│   ├── app.js
│   ├── diffEngine.js
│   ├── editor.js
│   ├── fileHandler.js
│   ├── formatter.js
│   ├── parser.js
│   ├── statistics.js
│   ├── treeRenderer.js
│   ├── utils.js
│   ├── validator.js
│   └── view.js
├── samples/
│   ├── config-original.json
│   └── config-updated.json
├── tests/
│   ├── diff.test.js
│   ├── index.html
│   └── testRunner.js
├── CONTRIBUTING.md
├── README.md
└── index.html
```

The entry page loads `js/app.js`. CSS variables define the palette, style rules handle the base layout and responsive rules adapt it for smaller screens. Local images supply the documentation banner, introductory illustration and empty view. The SVG marks identify the app and controls. The samples directory holds the original and updated Campus Studio documents. The editor and comparison styles distinguish source text from results.

- [`app.js`](js/app.js) — Bind dual editor actions.
- [`diffEngine.js`](js/diffEngine.js) — Build the comparison tree.
- [`editor.js`](js/editor.js) — Manage input and line numbers.
- [`fileHandler.js`](js/fileHandler.js) — Read local files and fetch samples.
- [`formatter.js`](js/formatter.js) — Indent valid documents.
- [`parser.js`](js/parser.js) — Parse and validate text.
- [`statistics.js`](js/statistics.js) — Count differences.
- [`treeRenderer.js`](js/treeRenderer.js) — Render expandable results.
- [`utils.js`](js/utils.js) — Identify kinds, paths and debounce.
- [`validator.js`](js/validator.js) — Limit structure and numerical range.
- [`view.js`](js/view.js) — Construct text-safe DOM elements and surface messages.

## Data structures

```json
{"path":["ui","panels",0,"font.size"],"type":"modified","oldValue":12,"newValue":14}
```

String segments are keys and numeric segments are array indices. The renderer quotes keys in bracket notation, so a literal dot cannot be mistaken for nesting. A branch holds children. An absent side of a change is omitted from the record and displayed as (absent).

## Core functions

| Name | Source | Parameters | Return | Responsibility |
| --- | --- | --- | --- | --- |
| `parse` | [`parser.js`](js/parser.js) | text | JSON value | Parse and bound input |
| `validate` | [`validator.js`](js/validator.js) | root | Value or exception | Limit depth and node count |
| `kind` | [`utils.js`](js/utils.js) | value | String | Distinguish null, arrays and primitives |
| `diff` | [`diffEngine.js`](js/diffEngine.js) | a, b, path | Result tree | Classify values without mutation |
| `summary` | [`statistics.js`](js/statistics.js) | tree | Counts | Total changed entries |
| `renderTree` | [`treeRenderer.js`](js/treeRenderer.js) | node | DOM element | Build nested disclosure controls |

## Algorithms and business logic

Compare kinds first. If the kinds differ, report a type change. For equal primitive kinds compare values directly. For objects compare the union of keys and recurse only on shared entries. Arrays use numeric positions. Reversing [1,2] to [2,1] yields two modified values. Adding an entire new object counts as one addition at its parent key.

```text
if kinds differ return type change
if primitive return equality or modification
for every key in either container
    classify missing sides or recurse on both children
```

For n visited entries and maximum depth d, copying path segments can take O(n × d) time and space. The call stack uses O(d). Rendering text also depends on the size of the displayed keys and values.

## Browser APIs and data storage

Inputs remain in the current tab. No document is saved to browser storage. Each editor accepts 250,000 UTF-16 code units and each parsed input is limited to 5,000 nodes and 50 levels counting the root. Files also have a 1 MB byte limit. Clipboard writes depend on browser permission. Parsing uses native JSON number precision and retains the final instance of a repeated key.

## Interface and design

A graphite workspace holds two equally sized monospace editors. They stack on phones. Green, red, amber and purple indicators have written classifications. Native disclosure elements support keyboard inspection. System fonts keep controls consistent across platforms. Monospace text is used for technical values. Tab through interactive elements to check the visible focus ring.

## System requirements

Use a recent desktop browser, VS Code with Live Server and Git for the fork workflow. Run on localhost or HTTPS for permission-sensitive browser APIs. The application has no external package dependencies.

## Installation and local setup

Fork the [JavaScript repository](https://github.com/jitacm/15-days-dev-javascript) on GitHub. Replace YOUR-USERNAME with the account that owns your fork. Start in the directory where you keep repositories.

```bash
git clone https://github.com/YOUR-USERNAME/15-days-dev-javascript.git
cd 15-days-dev-javascript
cd ConfigDiff
code .
```

Open the folder in VS Code manually if the `code` command is unavailable. Install the Live Server extension from Extensions if needed. Open `index.html`, right-click and choose **Open with Live Server**. Use the localhost or 127.0.0.1 address shown in your browser. HTTP gives imported modules a consistent origin and allows browser requests for relative files. A double-clicked file URL can block both.

## How to use the application

1. Choose Load sample and inspect the two Campus Studio versions.
2. Press Swap documents to reverse the comparison direction when needed.
3. Press Compare, then choose Export report to save the structured result as JSON.
4. Expand server to see the port change from 3000 to 5000, then expand ui and inspect fontSize. The number 14 became the string 14px, so this is a type change.
5. Inspect oldBanner and locale. The former was present with null and was removed. The latter was added.
6. Format both inputs and compare again. Whitespace changes leave the totals unchanged.

## Worked example

A developer changes a server port and adjusts notification channels. Compare the supplied samples. The server.port value changes without changing its number type. Removing desktop from the channel list appears as removal of array index 1.

## Testing

Open [the browser runner](tests/index.html) from Live Server. The test module imports application functions and passes cases to `testRunner.js`. Wait for the summary, compare expected and actual values, then reload to rerun. The runner contains eleven checks. The following manual scenarios cover additional interactions. Use disposable local data for destructive checks.

| ID | Check | Input or action | Expected behavior |
| --- | --- | --- | --- |
| 01 | Sample | Load both JSON files | Two valid documents |
| 02 | Syntax | Enter a trailing comma | Parser explains failure |
| 03 | Empty root | Compare {} and {} | Zero differences |
| 04 | Key order | Reverse two object properties | Zero differences |
| 05 | Index order | Reverse [1,2] | Two modified positions |
| 06 | Missing | Compare {} with {"a":null} | One addition |
| 07 | Removed | Compare {"a":false} with {} | One removal |
| 08 | Type | Compare false with 0 | One type change |
| 09 | Text | Compare "" with "x" | One modification |
| 10 | Path | Compare values under a literal a.b key | One quoted key |
| 11 | Nesting | 51 nested arrays | Depth warning |
| 12 | Import | Choose damaged .json file | Editor text preserved |
| 13 | Format | Compact valid input | Indented text |
| 14 | Clipboard | Copy with permission | Formatted document copied |
| 15 | Clear | Accept clear dialog | Editors and result reset |

## Troubleshooting

A blank editor is different from a document containing null. Check double quotes, commas and closing brackets. If formatting exceeds the character limit, keep the compact input. Use localhost for clipboard access and serve both sample files from the same root.

For a blank workspace open Developer Tools and look for failed module requests. Check the case of each path and make sure the server root contains this project's index file. A response beginning with HTML instead of JavaScript usually indicates the wrong route. Reload after correcting the server root.

## Browser compatibility

The included runner passed in headless Chromium 131 using a local HTTP server. Width checks included 360, 390, 768, 1024, 1280, 1440 and 1920 CSS pixels. Current Edge, Firefox and Safari are expected to support the main module-based interface but were not independently tested. Browser permissions and operating-system dialogs vary.

## Privacy and security

Use synthetic configuration data. Imports and comparisons run locally. A copied document is visible to the system clipboard. Never paste credentials into an issue report. Untrusted property names are displayed as plain text and never evaluated.

## Git and GitHub workflow

From inside `ConfigDiff/` create a branch in the cloned fork. Replace the example branch and message with wording that describes your actual work.

```bash
git switch -c work/configdiff-short-description
```

Make your changes, run the tests and check the staged paths before committing.

```bash
git status --short
git diff
git add -- .
git diff --cached
git commit -m "Describe the verified change in ConfigDiff"
git push -u origin work/configdiff-short-description
```

Open a pull request from the branch on your fork to the default branch of [jitacm/15-days-dev-javascript](https://github.com/jitacm/15-days-dev-javascript). Confirm the base repository and inspect Files changed.

## Contributing

Read the [project guide](CONTRIBUTING.md) before submitting. Include the relevant inputs and observed behavior. Your pull request is your submission.

## References

- [MDN · Object.hasOwn](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/hasOwn)
- [MDN · JavaScript modules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)

## Acknowledgements

JIT ACM Student Chapter · 15 Days Dev Challenge 2026. The original banner and in-app illustrations were generated for ConfigDiff. Its local vector symbols accompany the interface.
