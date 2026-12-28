# Project 01 – TaskFlow

**JIT ACM | 15 Days Dev Challenge 2026**  
**Domain:** JavaScript  


## Project Overview

TaskFlow is a daily checklist that runs in your browser. Add a task, tick it off when you finish, or untick it if you need to revisit it. Tasks stay in memory while the page is open. Refreshing or closing the page clears the list.

## Problem Statement

Develop a to-do list application that allows users to add, complete and delete daily tasks. Improve the application by introducing useful features that help users organise and manage their daily activities.

## Project Objectives

- Make everyday tasks easy to record and update on phones and computers.
- Represent each task with a unique `id`, a `title` and a Boolean `completed` value.
- Keep the visible list in sync with the task array as users interact with it.

## Technology Stack

| Technology | Role |
| --- | --- |
| HTML5 | Form, checkboxes, buttons and task list |
| CSS3 | Responsive layout, focus styles and completion states |
| Vanilla JavaScript | Arrays, objects, functions and event handling |
| Native browser APIs | DOM manipulation and form validation |

## Currently Implemented Features

- A responsive interface with an application title and short description.
- A text field that accepts tasks through **Add Task** or **Enter**.
- Validation that rejects empty and whitespace-only input.
- A dynamic list with a message when the list is empty.
- A checkbox for each task that applies or removes a strike-through.
- A delete button that removes only the selected task.

## Project Structure

```text
TaskFlow/
├── index.html
├── style.css
├── script.js
├── assets/
│   └── favicon.svg
└── README.md
```

## Getting Started

Open `TaskFlow/index.html` directly in a browser. No installation or configuration is required.

If you use VS Code with Live Server, right-click `index.html` and select **Open with Live Server**.

Try adding two tasks. Check the first, uncheck it, then delete both. The empty message should return after the last deletion.

## Contribution Opportunities

Choose a focused improvement that interests you. The difficulty levels are suggestions. You can also propose other relevant improvements that help people manage daily tasks.



| Area | Suggested contributions |
| --- | --- |
| Task updates | Edit existing tasks, clear all tasks, clear completed tasks |
| Counts | Display total tasks, completed tasks or pending tasks |
| Task details | Add creation timestamps |
| Input and deletion | Validate title length, prevent duplicates, confirm deletion |
| Feedback | Improve empty-state messages, add success and error notifications |
| Interface | Improve mobile responsiveness, add a dark mode toggle, improve accessibility |
| Storage | Save tasks with localStorage, export tasks as JSON, import tasks from JSON |
| Discovery | Search by title, filter by all, completed or pending status |
| Organisation | Add priorities, categories, deadlines or task descriptions |
| Scheduling | Highlight overdue tasks, record completion timestamps |
| Ordering | Sort alphabetically, sort by priority, pin important tasks, reorder tasks manually |
| Progress | Add a completion progress bar |
| Controls | Undo deletion, select all tasks, add keyboard shortcuts |
| Appearance | Add custom colour themes |

## How to Contribute

1. Fork the official [15-days-dev-javascript repository](https://github.com/jitacm/15-days-dev-javascript).
2. Clone your fork. Replace `YOUR-USERNAME` with your GitHub username.

   ```bash
   git clone https://github.com/YOUR-USERNAME/15-days-dev-javascript.git
   cd 15-days-dev-javascript
   ```

3. Create a feature branch with a descriptive name.

   ```bash
   git switch -c feature/taskflow-edit-task
   ```

4. Navigate to the project folder.

   ```bash
   cd TaskFlow
   ```

5. Implement your selected improvement.
6. Test your changes on wide and narrow screens. Check that adding, toggling and deleting tasks still works and that blank input is rejected.
7. Review, commit and push your changes. Adapt the example message to your contribution.

   ```bash
   git status
   git add .
   git diff --cached
   git commit -m "Allow users to edit a TaskFlow task"
   git push -u origin HEAD
   ```

8. Open a Pull Request from your branch to the [original repository](https://github.com/jitacm/15-days-dev-javascript). Describe what changed and how you tested it.

## Contribution Guidelines

- Keep changes inside `TaskFlow/` and avoid unrelated file modifications.
- Maintain the existing technology stack and keep the app runnable directly in a browser.
- Use descriptive names, small functions and clear formatting.
- Preserve existing functionality and check the browser console for errors.
- Give your Pull Request a meaningful title and description.
- Include screenshots for interface changes where applicable.
- Review existing issues and Pull Requests to avoid duplicate or unnecessary contributions.

## Submission Guidelines

**Your GitHub Pull Request is your submission.** No separate Google Form submission is required.

## Learning Outcomes

By working on TaskFlow, you can practise how to:

- Use variables, constants, objects and array methods to manage a collection of tasks.
- Write functions and conditional statements to handle form submissions and validate input.
- Select, create and update DOM elements to render task titles safely.
- Connect event listeners to form, checkbox and button interactions.
- Keep Boolean completion state consistent with the visible checklist.
## Quick Testing Checklist

Before submitting a pull request for TaskFlow, verify these basics:

- **Empty & whitespace input:** Try submitting an empty field and spaces-only text to confirm validation rejects both without adding a blank task.
- **Add & Enter key:** Add two tasks—one using the **Add Task** button and one by pressing **Enter**—and verify both appear in the list.
- **Toggle completion:** Check the first task to confirm the strike-through style applies, then uncheck it to verify it returns to normal.
- **Delete & empty state:** Delete both tasks one at a time and confirm only the selected task is removed and the empty-list message returns after the last deletion.
- **Responsive check:** Resize the browser window (or check on a phone) to verify the form, checkboxes, and delete buttons remain readable and usable.

## Event Information

**JIT ACM Student Chapter**  
15 Days Dev Challenge 2026

**CODE. COMMIT. CONQUER.**
