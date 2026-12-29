# ImageLab – Browser-Based Image Editor

**JIT ACM · 15 Days Dev Challenge 2026 · JavaScript**

## Table of contents

[Overview](#project-overview) · [Features](#existing-features) · [Source files](#project-directory-structure) · [Functions](#core-functions) · [Setup](#how-to-run-locally) · [Usage](#user-instructions) · [Logic](#core-logic-and-calculations) · [Testing](#testing-guidelines) · [Contributing](#contribution-guidelines)

## Project overview

A student preparing a report may need a brighter photograph or a grayscale diagram without sending the file to an online service. ImageLab works directly on decoded pixels in a browser tab. Its canvas preview scales to the available space while the exported PNG retains the source dimensions. A transparent logo can therefore be checked against the tiled workspace before download.

## Problem statement

Users frequently require simple image editing operations such as adjusting brightness, applying filters and changing image appearance.

Many image editing applications require installation, internet connectivity or uploading personal images to external servers.

Develop a lightweight browser-based image editor that allows users to perform basic image editing operations locally using JavaScript and the HTML5 Canvas API.

## Project objectives

- Keep image processing local.
- Validate file types and dimensions.
- Distinguish display size from pixel resolution.
- Apply predictable brightness changes.
- Preserve transparent regions through edits.
- Restore the original without reopening the file.

## Existing features

During decoding the toolbar is inactive. A successful selection creates a fresh source snapshot using getImageData. Adjustments copy that snapshot into a working frame and putImageData paints it. Download uses the backing canvas. The temporary download URL is revoked after a short delay and the decoded bitmap is closed once the pixels have been copied.

The following actions describe what the current interface supports. Ideas under [Future enhancements](#future-enhancements) are proposals.

## Technology stack

| Technology | Responsibility |
| --- | --- |
| HTML5 | Provides semantic controls and the document structure for keyboard and pointer input. |
| CSS3 | Adapts the layout to the viewport using flexible sizes and local styles. |
| Vanilla JavaScript | Handles events, updates variables and coordinates the functions described below. |
| File API and Canvas 2D | Decode local files, inspect dimensions, manipulate RGBA bytes and encode the result as PNG. |

## JavaScript concepts covered

An asynchronous bitmap decode lets the browser read local image data. The canvas context draws the bitmap and returns ImageData. A loop steps through a clamped byte array four entries at a time. Channels are red, green, blue and alpha in that order. Clamping keeps calculated values inside the supported range.

## Project directory structure

```text
ImageLab/
├── index.html
├── style.css
├── script.js
├── transform.js
├── tests/transform.test.js
├── assets/favicon.svg
├── README.md
└── CONTRIBUTING.md
```

## File descriptions

- [`index.html`](index.html) — Defines the page structure, visible instructions, controls and labels. Loads local scripts in order.
- [`style.css`](style.css) — Keep the checkerboard behind transparent pixels. Responsive rules adjust spacing and typography.
- [`script.js`](script.js) — Connects browser events to the application state and renders changes. Start with loadImage to trace the main interaction.
- [`transform.js`](transform.js) — Rotates and flips pixel buffers without page code.
- [`tests/transform.test.js`](tests/transform.test.js) — Automated checks for rotation and flipping.
- [`assets/favicon.svg`](assets/favicon.svg) — Local vector mark used by the browser tab and heading.
- [`README.md`](README.md) — Explains usage, current behavior and test expectations.
- [`CONTRIBUTING.md`](CONTRIBUTING.md) — Lists development ideas, review checks and the Git workflow.

## Application architecture

The browser builds the HTML document and applies the local stylesheet. Deferred scripts attach listeners after the controls exist. To follow an action in the debugger, find its element ID in `index.html`, locate the corresponding listener in `script.js` and step through the function it calls. For example, place a breakpoint inside `loadImage` and inspect the state before the next render.

## Data structures

```js
{ width: 2, height: 1, data: new Uint8ClampedArray([100, 50, 0, 255, 0, 0, 0, 0]) }
```

This simplified pixel buffer describes an opaque brown pixel followed by a transparent one. Width and height refer to the backing canvas. The display size can be smaller because CSS fits the preview to the available space.

## Core functions

| Function | Responsibility | Parameters | Returns |
| --- | --- | --- | --- |
| `loadImage` | Decode a selected file and release its bitmap | None | Promise |
| `validateImage` | Check type and byte size or throw an error | `file` | undefined |
| `displayImage` | Show a decoded source and reset controls | `bitmap,file` | undefined |
| `drawImageToCanvas` | Capture the original pixel buffer | `bitmap` | undefined |
| `adjustBrightness` | Rebuild the frame from the source | None | undefined |
| `applyGrayscale` | Compute rounded luminance | `r,g,b` | Integer intensity |
| `transformPixels` | Rotate or flip a pixel buffer | `image,name` | New buffer with its size |
| `turnImage` | Apply a turn and redraw | `event` | undefined |
| `showFrame` | Match the canvas to a frame and paint it | `frame` | undefined |
| `resetImage` | Restore controls, orientation and pixels | None | undefined |
| `downloadImage` | Request a PNG blob and trigger download | None | undefined |
| `updateImageInfo` | Show the file name, size and current dimensions | None | undefined |

## Prerequisites

Use a current browser and an optional text editor. All application files are local. No packages, credentials or backend setup are required.

## How to run locally

1. Open the `ImageLab` directory in a file browser.
2. Open [index.html](index.html) in your browser. Keep the other files at their relative paths.
3. Alternatively, open the folder in VS Code and launch `index.html` with Live Server. Use the same address when comparing repeated visits.

## User instructions

1. Press Choose Image and select a supported local file. The file picker also works with a keyboard.
2. Check the source panel for its filename, dimensions in pixels and original byte count.
3. Move Brightness left to subtract intensity or right to add it. Enable Grayscale to remove color.
4. Use the rotate and flip buttons to change the orientation. Brightness and Grayscale stay applied.
5. Use Reset Image to restore the starting pixels and orientation. Choose Replace Image to work with a different file.
6. Select Download PNG and check the saved copy at full size. The file on disk that you opened remains unchanged.

## Application workflow

Choose a file → check its type and size → decode → capture pixels → adjust → download. A replacement starts a fresh edit. Reset restores the current source even after several changes.

## Core logic and calculations

Grayscale uses the rounded sum of 0.299 times red, 0.587 times green and 0.114 times blue. For RGB values 100, 50 and 0 the result is 59. Adding 25 makes all three channels 84. Moving from 25 to 10 gives 69 because each change starts from the original. Alpha remains untouched. Values above 255 saturate and negative results become zero.

A quarter turn swaps width and height. Turns move whole pixels, including alpha, so repeating one never loses quality. Colour changes are always applied to the turned pixels.

## Input validation

Supported formats are PNG, JPEG and WebP. Files must be nonempty and at most 10 MiB. After decoding, the image must fit within 12 million pixels and 8,192 pixels per side. An unreadable image produces a warning.

## Current limitations

One frame is edited at a time. Large images require memory for several pixel buffers. PNG output carries the rendered pixels and may omit original metadata.

## Future enhancements

- **Image resizing** — Specify target dimensions. Proportions remain consistent when locked.
- **Image cropping** — Select a bounded rectangle. Export matches the selected source pixels.

## Contribution opportunities

| Experience | Suggested work | How to check it |
| --- | --- | --- |
| Beginner | Apply a sepia filter | Alpha values remain unchanged |
| Intermediate | Specify target dimensions | Proportions remain consistent when locked |
| Advanced | Select a bounded rectangle | Export matches the selected source pixels |

These categories describe the likely complexity of a change. Contributors can propose other ideas, combine improvements and expand the tests or documentation. The [development guide](CONTRIBUTING.md#contribution-opportunities) lists suggested files and observable outcomes.

## Testing guidelines

Start with a clean test session. Exercise each scenario below at desktop width and repeat the interaction on a narrow viewport. Check the browser console for exceptions and verify that keyboard focus remains visible as the page changes.

| Scenario | Expected behavior |
| --- | --- |
| Open a transparent PNG | the checkerboard shows through |
| Move the slider repeatedly to zero | the same colors return |
| Toggle grayscale | red, green and blue match |
| Reset and download | the original resolution is retained |
| Choose a damaged file | the editor displays a warning |
| Rotate a 3 × 2 image right | the panel shows 2 × 3 and the top-left pixel moves to the top right |
| Rotate, change brightness, then reset | the original orientation, size and colors return |

Run `node --test` from this folder to check rotation and flipping. It needs Node.js 18 or newer and no packages.

When reporting a discrepancy, include sample dimensions, format, slider position and expected pixel values. Explain what happened and how it differed from the expected result.

## Contribution guidelines

Read [CONTRIBUTING.md](CONTRIBUTING.md) for local setup, branch examples and the review checklist. Submit your changes through a pull request to the [JavaScript repository](https://github.com/jitacm/15-days-dev-javascript). Include enough test detail for another participant to reproduce your result.

## Browser compatibility

Target current Chrome, Edge, Firefox and Safari releases. The browser must support createImageBitmap, canvas pixel access and PNG encoding. Download prompts vary by device. Record the browser version when reporting a difference between devices.

## Data privacy and responsible usage

Choose images you have permission to edit. The workspace keeps its pixels in memory. Downloaded copies remain on the device after closing the page. Use synthetic color samples when reporting visual issues.
