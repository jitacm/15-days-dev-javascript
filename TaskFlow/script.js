const form = document.querySelector('#task-form');
const input = document.querySelector('#title');
const list = document.querySelector('#tasks');
const emptyMessage = document.querySelector('#empty');
const deleteTemplate = document.querySelector('#delete-control');

// Tasks live in memory only. Reloading the page starts a fresh list.
let tasks = [];
let nextId = 1;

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
  checkbox.addEventListener('change', function () {
    task.completed = checkbox.checked;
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
  emptyMessage.hidden = tasks.length > 0;

  tasks.forEach(function (task) {
    list.append(createTaskRow(task));
  });
}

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
  renderTasks();
  input.value = '';
  input.focus();
});

renderTasks();
