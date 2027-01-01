const form = document.querySelector('#task-form');
const input = document.querySelector('#title');
const list = document.querySelector('#tasks');
const emptyMessage = document.querySelector('#empty');
const deleteTemplate = document.querySelector('#delete-control');
const filterButtons = document.querySelectorAll('#filters button');
const emptyTitle = document.querySelector('#empty-title');
const emptyHint = document.querySelector('#empty-hint');

const emptyText = {
  all: ['No tasks yet', 'Add your first task above to get started.'],
  active: ['No active tasks', 'Everything on your list is done.'],
  completed: ['No completed tasks', 'Tick off a task to see it here.']
};

// Tasks live in memory only. Reloading the page starts a fresh list.
let tasks = [];
let nextId = 1;
let currentFilter = 'all';

function matchesFilter(task, filter) {
  if (filter === 'active') return !task.completed;
  if (filter === 'completed') return task.completed;
  return true;
}

function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  renderTasks();
  input.focus();
}

function createTaskRow(task) {
  const row = document.createElement('li');
  const label = document.createElement('label');
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = task.completed;
  checkbox.dataset.id = task.id;
  checkbox.addEventListener('change', function () {
    task.completed = checkbox.checked;
    renderTasks();

    // Rendering replaces the row, so put keyboard focus back.
    const sameBox = list.querySelector('input[data-id="' + task.id + '"]');
    const selected = document.querySelector('#filters [aria-pressed="true"]');
    (sameBox || selected).focus();
  });

  // Treat the title as plain text, even if it contains HTML.
  const title = document.createElement('span');
  title.textContent = task.title;
  label.append(checkbox, title);

  const deleteButton = deleteTemplate.content.querySelector('button').cloneNode(true);
  deleteButton.setAttribute('aria-label', 'Delete ' + task.title);
  deleteButton.addEventListener('click', function () {
    deleteTask(task.id);
  });

  row.append(label, deleteButton);
  return row;
}

function renderTasks() {
  list.replaceChildren();

  const visibleTasks = tasks.filter(task => matchesFilter(task, currentFilter));
  visibleTasks.forEach(function (task) {
    list.append(createTaskRow(task));
  });

  emptyMessage.hidden = visibleTasks.length > 0;
  const message = emptyText[tasks.length === 0 ? 'all' : currentFilter];
  emptyTitle.textContent = message[0];
  emptyHint.textContent = message[1];

  filterButtons.forEach(function (button) {
    const filter = button.dataset.filter;
    button.setAttribute('aria-pressed', String(filter === currentFilter));
    button.querySelector('span').textContent =
      tasks.filter(task => matchesFilter(task, filter)).length;
  });
}

filterButtons.forEach(function (button) {
  button.addEventListener('click', function () {
    currentFilter = button.dataset.filter;
    renderTasks();
  });
});

// Both Enter and the Add Task button submit the same form.
form.addEventListener('submit', function (event) {
  event.preventDefault();
  const title = input.value.trim();
  if (title === '') {
    input.value = '';
    input.reportValidity();
    return;
  }

  tasks.push({ id: nextId, title: title, completed: false });
  nextId++;
  // A new task is active, so leave the Completed view to keep it visible.
  if (currentFilter === 'completed') currentFilter = 'all';
  renderTasks();
  input.value = '';
  input.focus();
});

renderTasks();
