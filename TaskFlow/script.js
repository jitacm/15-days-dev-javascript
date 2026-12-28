
const form = document.querySelector('#task-form');
const input = document.querySelector('#title');
const list = document.querySelector('#tasks');
const emptyMessage = document.querySelector('#empty');
const deleteTemplate = document.querySelector('#delete-control');

const searchInput = document.querySelector('#search');
const undoMessage = document.querySelector('#undo-message');
const undoButton = document.querySelector('#undo-button');

// Tasks live in memory only.
let tasks = [];
let nextId = 1;

// Stores the most recently deleted task.
let deletedTask = null;
let undoTimer = null;

function showUndoMessage() {
  undoMessage.hidden = false;

  clearTimeout(undoTimer);

  undoTimer = setTimeout(function () {
    deletedTask = null;
    undoMessage.hidden = true;
  }, 5000);
}

function deleteTask(id) {
  const taskIndex = tasks.findIndex(task => task.id === id);

  if (taskIndex === -1) return;

  deletedTask = {
    task: { ...tasks[taskIndex] },
    index: taskIndex
  };

  tasks.splice(taskIndex, 1);

  showUndoMessage();
  renderTasks();
  input.focus();
}

function undoDelete() {
  if (!deletedTask) return;

  clearTimeout(undoTimer);

  const { task, index } = deletedTask;

  tasks.splice(index, 0, task);

  deletedTask = null;
  undoMessage.hidden = true;

  renderTasks();
  input.focus();
}

function createTaskRow(task) {
  const row = document.createElement('li');

  const label = document.createElement('label');

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = task.completed;

  checkbox.addEventListener('change', function () {
    task.completed = checkbox.checked;
  });

  // Display task titles safely as plain text.
  const title = document.createElement('span');
  title.textContent = task.title;

  label.append(checkbox, title);

  const deleteButton = deleteTemplate.content
    .querySelector('button')
    .cloneNode(true);

  deleteButton.setAttribute('aria-label', 'Delete ' + task.title);

  deleteButton.addEventListener('click', function () {
    deleteTask(task.id);
  });

  row.append(label, deleteButton);

  return row;
}

function renderTasks() {
  list.replaceChildren();

  const searchTerm = searchInput.value.trim().toLowerCase();

  const filteredTasks = tasks.filter(function (task) {
    return task.title.toLowerCase().includes(searchTerm);
  });

  filteredTasks.forEach(function (task) {
    list.append(createTaskRow(task));
  });

  // Show the empty state only when there are no tasks at all.
  emptyMessage.hidden = tasks.length > 0;

  // Show a separate message when a search has no matches.
  let noResultsMessage = document.querySelector('#no-results');

  if (filteredTasks.length === 0 && tasks.length > 0) {
    if (!noResultsMessage) {
      noResultsMessage = document.createElement('p');
      noResultsMessage.id = 'no-results';
      noResultsMessage.textContent = 'No matching tasks found.';
      noResultsMessage.setAttribute('role', 'status');
      list.after(noResultsMessage);
    }
  } else if (noResultsMessage) {
    noResultsMessage.remove();
  }
}

// Add a new task.
form.addEventListener('submit', function (event) {
  event.preventDefault();

  const title = input.value.trim();

  if (title === '') {
    input.value = '';
    input.reportValidity();
    return;
  }

  tasks.push({
    id: nextId,
    title: title,
    completed: false
  });

  nextId++;

  renderTasks();

  input.value = '';
  input.focus();
});

// Search tasks while typing.
searchInput.addEventListener('input', function () {
  renderTasks();
});

// Restore the most recently deleted task.
undoButton.addEventListener('click', undoDelete);

// Initial rendering.
renderTasks();
