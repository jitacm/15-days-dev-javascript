![File folders and sorted documents](assets/images/banner.webp)

# FileForge — Bulk File Processing and Organization Tool

**Organize your files without uploading them.**

JavaScript · JIT ACM Student Chapter · 15 Days Dev Challenge 2026

## Contents

[Overview](#overview) · [Behavior](#existing-features) · [Modules](#directory-structure) · [Logic](#algorithms-and-business-logic) · [Setup](#installation-and-local-setup) · [Walkthrough](#worked-example) · [Testing](#testing) · [Contributing](#contributing)

## Overview

A photographer returning from an event may have three cameras using the same naming convention. FileForge reads a chosen collection, shows how the names will change and compares the original bytes locally. A repeated filename and a repeated photograph are separate decisions. The preview lets the operator see both before downloading copies.

## Problem statement

Students, photographers, office employees and event organizers frequently manage large collections of documents with inconsistent filenames and duplicate files. Develop a browser-based file processing application that allows users to inspect selected files, identify duplicate content and prepare consistently renamed copies. All file processing must happen locally inside the browser. Files must never be uploaded to external servers. The application must preserve the user's original files.

## Objectives

Protect original files, constrain concurrent reads and separate the naming policy from content inspection. Learn how asynchronous reads, browser digests and collection indexing support a reviewable copy workflow.

## Existing features

**Collect files**  
Choose Add Files or drop several files onto the page. Each row retains the original name, byte count, last modification date, MIME type and extension category. Files above 32 MiB show an error instead of being read.

**Inspect progress**  
Two workers process the batch. A live progress bar and percentage report completed reads. The final status distinguishes successful hashing from read errors. The footer counts files, aggregate size, matching content groups and repeated proposed names.

**Preview images and switch themes**  
Image files display local thumbnails in the collection without uploading their contents. The theme control switches between light and dark palettes; the choice is remembered in this browser.

**Filter, search and sort**  
Choose a category or Duplicates, search by filename, proposed name, type, category or status, and sort by name, size or modified date. Search and category filters can be combined. The summary and naming rules still cover the entire collection. Escape clears the search field.

**Preview and undo naming rules**  
Find and Replace operate on literal text in the stem. Keep the stem, replace it with a sequence or append a sequence. Prefix and suffix wrap that result. Character case applies to the transformed stem. The final extension keeps its original spelling. Undo rename rules restores the previous submitted settings. Save named presets to browser storage and load or delete them later on the same device.

**Review duplicate groups and collisions**  
Preview refreshes the results. Invalid names and collisions block the affected downloads. Expand each duplicate group to inspect the matching original filenames and statuses before deciding which entries to keep. Matching hashes are informational because copies with different names may be useful.

**Save copies and export a report**  
Download uses a temporary object URL. Where folder access is supported, Save all copies appears for multiple valid processed entries and creates a fresh subfolder. Export CSV report downloads original and proposed names, sizes, file types, categories, processing statuses and SHA-256 values. Clear Selection discards the list after confirmation.

## Technology stack

| Technology | Purpose | Application use | Browser interface |
| --- | --- | --- | --- |
| HTML and CSS | Present the workspace | Responsive controls and readable values | DOM, media queries |
| JavaScript modules | Separate decisions from display | Local filename previews | ES module loader |
| Native APIs | Handle browser operations | Organize your files without uploading them. | FileReader, Web Crypto, Blob, URL |

## Core JavaScript concepts

The File API provides metadata and bytes selected by the user. FileReader reports completion through events wrapped in a Promise. Two workers share a cursor and Promise.allSettled waits for both. A Map counts SHA-256 digests returned by Web Crypto. A Set records repeated names after normalization. Regular expressions reject unsupported characters. A Blob slice supplies the bytes for the download link.

The following example uses the module bindings described below. The final expression shows the expected result.

```js
const rule = {prefix:"ACM_Event_",number:"only"}
rename("IMG_1023.jpg", rule, 0) // "ACM_Event_001.jpg"
```

## Application architecture

```mermaid
flowchart TD
  n0["File picker or drop"] --> n1
  n1["Metadata"] --> n2
  n2["Two read workers"] --> n3
  n3["Digest map"] --> n4
  n4["Rename preview"] --> n5
  n5["Copy"]
```

The file list is captured before the input is cleared. A shared worker cursor gives each read a different record. Individual failures are recorded on the affected row. Rendering recomputes names and conflicts across the collection before applying the active filter. Editing a rule does not reread file contents.

## Directory structure

```text
FileForge/
├── assets/
│   ├── icons/
│   │   ├── Allfiles.svg
│   │   ├── Archives.svg
│   │   ├── Audio.svg
│   │   ├── Documents.svg
│   │   ├── Duplicates.svg
│   │   ├── Images.svg
│   │   ├── Other.svg
│   │   ├── Sourcecode.svg
│   │   ├── Videos.svg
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
│   ├── responsive.css
│   ├── style.css
│   ├── variables.css
│   └── workspace.css
├── js/
│   ├── app.js
│   ├── categorizer.js
│   ├── download.js
│   ├── duplicateDetector.js
│   ├── fileManager.js
│   ├── fileReader.js
│   ├── renameEngine.js
│   ├── report.js
│   ├── ui.js
│   ├── utils.js
│   ├── validator.js
│   └── view.js
├── tests/
│   ├── files.test.js
│   ├── index.html
│   └── testRunner.js
├── CONTRIBUTING.md
├── README.md
└── index.html
```

The entry page loads `js/app.js`. CSS variables define the palette, style rules handle the base layout and responsive rules adapt it for smaller screens. Local images supply the documentation banner, introductory illustration and empty view. The SVG marks identify the app and controls. Category icons in assets/icons use the same labels as the extension groups.

- [`app.js`](js/app.js) — Coordinate the collection and filters.
- [`categorizer.js`](js/categorizer.js) — Match extension groups.
- [`download.js`](js/download.js) — Save approved file copies.
- [`duplicateDetector.js`](js/duplicateDetector.js) — Compute digests and group repeats.
- [`fileManager.js`](js/fileManager.js) — Describe files and coordinate readers.
- [`fileReader.js`](js/fileReader.js) — Convert FileReader events to a promise.
- [`progress.js`](js/progress.js) — Calculate bounded processing percentages.
- [`renameEngine.js`](js/renameEngine.js) — Split and transform names.
- [`report.js`](js/report.js) — Escape and serialize processing metadata as CSV.
- [`ui.js`](js/ui.js) — Render previews and status totals.
- [`utils.js`](js/utils.js) — Format binary sizes.
- [`validator.js`](js/validator.js) — Check names and collisions.
- [`view.js`](js/view.js) — Construct text-safe DOM elements and surface messages.

## Data structures

```json
{"id":1,"original":"IMG_1023.jpg","proposed":"ACM_Event_001.jpg","extension":".jpg","type":"image/jpeg","size":4096,"modified":1700000000000,"category":"Images","hash":null,"status":"Queued"}
```

Each in-memory record also holds a File reference outside this JSON illustration. The ID separates equal names. A successful read replaces null with a hexadecimal digest. The map groups matches by digest rather than by path.

## Core functions

| Name | Source | Parameters | Return | Responsibility |
| --- | --- | --- | --- | --- |
| `describe` | [`fileManager.js`](js/fileManager.js) | file | Record | Capture metadata without reading bytes |
| `processFiles` | [`fileManager.js`](js/fileManager.js) | rows, progress | Promise | Bound parallel work |
| `digest` | [`duplicateDetector.js`](js/duplicateDetector.js) | file | Promise of string | Read and hash file data |
| `rename` | [`renameEngine.js`](js/renameEngine.js) | name, rules, index | String | Apply naming rules |
| `conflicts` | [`validator.js`](js/validator.js) | names | Set | Find repeated destinations |
| `download` | [`download.js`](js/download.js) | row | undefined | Trigger a copy |

## Algorithms and business logic

A final dot separates the suffix of a filename unless it is the leading dot of a hidden file. For IMG_1023.jpg, a replacement sequence begins at 001. Prefix ACM_Event_ yields ACM_Event_001.jpg. Two different names can map to the same digest. Two different digests may still compete for one proposed name.

```text
split final extension
transform stem and attach extension
index normalized names and count digests
enable downloads for readable valid unique targets
```

Hashing is linear in total bytes B. At most two read jobs are active, each limited to 32 MiB plus browser overhead. Maps and the record list scale with file count. A preview traverses the collection and constructs output strings.

## Browser APIs and data storage

The page retains files only in memory. FileReader starts after selection. Web Crypto requires a secure context. Object URLs expire after 15 seconds. Directory access requires an explicit picker grant and may be unavailable. Refresh discards the selection, leaving downloaded copies on disk.

## Interface and design

The charcoal toolbar groups selection controls. Orange emphasizes local file actions. The central table scrolls independently on narrower devices, with category filters above it and the naming form below. System fonts keep controls consistent across platforms. Monospace text is used for technical values. Tab through interactive elements to check the visible focus ring.

## System requirements

Use a recent desktop browser, VS Code with Live Server and Git for the fork workflow. Run on localhost or HTTPS for permission-sensitive browser APIs. The application has no external package dependencies.

## Installation and local setup

Fork the [JavaScript repository](https://github.com/jitacm/15-days-dev-javascript) on GitHub. Replace YOUR-USERNAME with the account that owns your fork. Start in the directory where you keep repositories.

```bash
git clone https://github.com/YOUR-USERNAME/15-days-dev-javascript.git
cd 15-days-dev-javascript
cd FileForge
code .
```

Open the folder in VS Code manually if the `code` command is unavailable. Install the Live Server extension from Extensions if needed. Open `index.html`, right-click and choose **Open with Live Server**. Use the localhost or 127.0.0.1 address shown in your browser. HTTP gives imported modules a consistent origin and allows browser requests for relative files. A double-clicked file URL can block both.

## How to use the application

1. Select IMG_1023.jpg, IMG_1024.jpg and IMG_1025.jpg in that order.
2. Set Prefix to ACM_Event_ and Numbering to Replace name. Leave character case at Original.
3. Review ACM_Event_001.jpg through ACM_Event_003.jpg. The sequence uses collection order.
4. Check Duplicates for repeated bytes and return to All files. Removing an item renumbers the remaining rows.
5. Download the copies and verify that the source directory still has the original names.

## Worked example

At a campus festival, three camera cards contribute IMG_1023.jpg through IMG_1025.jpg. With replacement numbering and ACM_Event_ as the prefix, the preview ends at ACM_Event_003.jpg. A fourth file containing the same bytes as the second is still marked as duplicate content even if every proposed name differs.

## Testing

Open [the browser runner](tests/index.html) from Live Server. The test module imports application functions and passes cases to `testRunner.js`. Wait for the summary, compare expected and actual values, then reload to rerun. The runner contains nineteen checks, including duplicate group counts, CSV field escaping, spreadsheet formula-injection protection, CSV row delimiters and progress percentage boundaries. The following manual scenarios cover additional interactions. Use disposable local data for destructive checks.

| ID | Check | Input or action | Expected behavior |
| --- | --- | --- | --- |
| 01 | Select | Two small text files | Two rows and aggregate size |
| 02 | Drop | Drag a local JPEG | Image category is available |
| 03 | Category | Select Images | Other categories are hidden |
| 04 | Equal bytes | Two copies with different names | One duplicate group |
| 05 | Distinct bytes | Same stem with different content | Name alone does not count as duplicate data |
| 06 | Prefix | Add ACM_ to x.txt | ACM_x.txt |
| 07 | Suffix | Add _v2 to x.txt | x_v2.txt |
| 08 | Replacement | Replace IMG with PHOTO | Matching stem text changes |
| 09 | Number | Replace name on first row | 001 retains original extension |
| 10 | Case | Uppercase my.JPG | MY.JPG |
| 11 | Collision | Two .txt names differing by case | Download blocked for both |
| 12 | Invalid name | Prefix with a question mark | Invalid name displayed |
| 13 | Size guard | Select 33 MiB file | Limit message and no digest |
| 14 | Copy | Download unique renamed text | Original and copy contain identical bytes |
| 15 | Remove | Remove then clear remaining rows | Totals reach zero |
| 16 | Search and sort | Search a partial filename and sort by size | Matching rows appear in selected order |
| 17 | Undo rules | Apply a new prefix and undo | Previous naming settings return |
| 18 | Duplicate review | Expand a duplicate group | All matching original names are listed |
| 19 | CSV report | Export after processing files | CSV contains metadata and escaped fields |
| 20 | Keyboard | Tab through filters, search, rules and actions | Focus is visible and controls work without a pointer |
| 21 | Image preview | Select a local JPEG or PNG | A thumbnail appears in its file row |
| 22 | Theme | Switch to dark mode and reload | Dark theme is applied and remembered |
| 23 | Progress | Select several files | Progress percentage advances to 100% |
| 24 | Presets | Save, load and delete a naming preset | Settings persist across reloads on the same browser |
| 25 | Progress helper | Run the progress percentage cases | Empty batches return 0; values are rounded and capped at 100 |

## Troubleshooting

If hashing fails, check localhost, file readability and the size limit. A conflicting preview can occur across hidden categories. Switch to All files. If the directory picker is unavailable, use the individual Download buttons. A cancelled batch can leave already written copies.

For a blank workspace open Developer Tools and look for failed module requests. Check the case of each path and make sure the server root contains this project's index file. A response beginning with HTML instead of JavaScript usually indicates the wrong route. Reload after correcting the server root.

## Browser compatibility

The browser runner and responsive layouts should be checked on a local HTTP server before merging. Test narrow widths (360px and 390px), tablet width (768px), and desktop widths (1024px and above). Current Edge, Firefox and Safari are expected to support the main module-based interface but have not been independently verified for this update. Browser permissions and operating-system dialogs vary.

## Privacy and security

The app does not send selected files to a remote service. A digest is a practical exact-byte identifier, not a comparison of visual similarity. File extensions describe likely categories and do not verify that a file is safe to open.

## Git and GitHub workflow

From inside `FileForge/` create a branch in the cloned fork. Replace the example branch and message with wording that describes your actual work.

```bash
git switch -c work/fileforge-short-description
```

Make your changes, run the tests and check the staged paths before committing.

```bash
git status --short
git diff
git add -- .
git diff --cached
git commit -m "Describe the verified change in FileForge"
git push -u origin work/fileforge-short-description
```

Open a pull request from the branch on your fork to the default branch of [jitacm/15-days-dev-javascript](https://github.com/jitacm/15-days-dev-javascript). Confirm the base repository and inspect Files changed.

## Contributing

Read the [project guide](CONTRIBUTING.md) before submitting. Include the relevant inputs and observed behavior. Your pull request is your submission.

## References

- [MDN · SubtleCrypto.digest](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/digest)
- [MDN · JavaScript modules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)

## Acknowledgements

JIT ACM Student Chapter · 15 Days Dev Challenge 2026. The original banner and in-app illustrations were generated for FileForge. Its local vector symbols accompany the interface.
