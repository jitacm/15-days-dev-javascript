const display = document.querySelector('output');
const buttons = document.querySelectorAll('.keypad button');
const historyList = document.querySelector('#history-list');
const historyEmpty = document.querySelector('#history-empty');
const clearHistoryButton = document.querySelector('#clear-history');
const historyKey = 'quickcalc-history';
const historyLimit = 5;
let calculations = loadHistory();

let currentInput = '0';
let previousInput = '';
let operator = '';
let showingResult = false;
let hasError = false;

function loadHistory() {
  // Storage can be blocked or hold bad data, so fall back to an empty list.
  try {
    const saved = JSON.parse(localStorage.getItem(historyKey));
    if (!Array.isArray(saved)) return [];
    return saved
      .filter(item => item && typeof item.text === 'string' && typeof item.result === 'string')
      .slice(0, historyLimit);
  } catch {
    return [];
  }
}

function saveHistory() {
  try {
    localStorage.setItem(historyKey, JSON.stringify(calculations));
  } catch {
    // The history still works until the page is closed.
  }
}

function renderHistory() {
  historyList.replaceChildren();
  historyEmpty.hidden = calculations.length > 0;
  clearHistoryButton.hidden = calculations.length === 0;

  for (const item of calculations) {
    const row = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = item.text;
    button.addEventListener('click', function () {
      reuseResult(item.result);
    });
    row.append(button);
    historyList.append(row);
  }
}

function reuseResult(result) {
  if (hasError || !operator) reset();
  currentInput = result;
  showingResult = !operator;
  updateDisplay();
  // Move to = so that the next Enter calculates.
  document.querySelector('#equals').focus();
}

function reset() {
  currentInput = '0';
  previousInput = '';
  operator = '';
  showingResult = false;
  hasError = false;
}

function updateDisplay() {
  const text = currentInput || previousInput;
  display.textContent = text;
  display.classList.toggle('compact', text.length > 9);

  for (const button of buttons) {
    button.classList.toggle('selected', button.textContent === operator);
  }
}

function enterDigit(key) {
  // A digit starts over after a result. An operator can reuse that result.
  if (showingResult) reset();

  if (key === '.') {
    if (currentInput.includes('.')) return;
    currentInput = (currentInput || '0') + '.';
  } else if (currentInput === '0') {
    currentInput = key;
  } else {
    currentInput += key;
  }
}

function deleteDigit() {
  // Results are final, and there may be no second number to edit yet.
  if (showingResult || currentInput === '') return;

  // With an operator pending, removing every digit waits for a new number.
  const rest = currentInput.slice(0, -1);
  // A reused negative result must not leave just a minus sign behind.
  const usable = rest !== '' && Number.isFinite(Number(rest));
  currentInput = usable ? rest : (operator ? '' : '0');
}

function showError(message) {
  reset();
  currentInput = message;
  hasError = true;
}

function calculate() {
  if (!operator || currentInput === '') return;

  const left = Number(previousInput);
  const right = Number(currentInput);
  if (!Number.isFinite(left) || !Number.isFinite(right)) {
    showError('Number too large');
    return;
  }

  let result;
  switch (operator) {
    case '+':
      result = left + right;
      break;
    case '−':
      result = left - right;
      break;
    case '×':
      result = left * right;
      break;
    case '÷':
      if (right === 0) {
        showError('Cannot divide by zero');
        return;
      }
      result = left / right;
      break;
    default:
      return;
  }

  if (!Number.isFinite(result)) {
    showError('Number too large');
    return;
  }

  // Remove small rounding artefacts from everyday decimal calculations.
  const answer = String(Number.isInteger(result) ? result : Number(result.toPrecision(15)));
  calculations.unshift({ text: `${previousInput} ${operator} ${currentInput} = ${answer}`, result: answer });
  calculations = calculations.slice(0, historyLimit);
  saveHistory();
  renderHistory();
  currentInput = answer;
  previousInput = '';
  operator = '';
  showingResult = true;
}

function selectOperator(key) {
  // Replace a pending operator if the second number hasn't been entered.
  if (currentInput === '') {
    operator = key;
    return;
  }

  if (operator) calculate();
  if (hasError) return;

  previousInput = currentInput;
  currentInput = '';
  operator = key;
  showingResult = false;
}

function handleButton(event) {
  const button = event.currentTarget;
  const key = button.textContent;

  if (key === 'AC') {
    reset();
  } else if (hasError) {
    return;
  } else if (key === '⌫') {
    deleteDigit();
  } else if (key === '=') {
    calculate();
  } else if (button.classList.contains('operator')) {
    selectOperator(key);
  } else {
    enterDigit(key);
  }
  updateDisplay();
}

for (const button of buttons) {
  button.addEventListener('click', handleButton);
}

clearHistoryButton.addEventListener('click', function () {
  calculations = [];
  saveHistory();
  renderHistory();
});

renderHistory();

// Keyboard keys that are written differently from their button labels.
const keyAliases = {
  '-': '−',
  '*': '×',
  '/': '÷',
  Enter: '=',
  Escape: 'AC',
  Backspace: '⌫'
};

document.addEventListener('keydown', function (event) {
  // Leave browser shortcuts such as Ctrl + - (zoom) alone.
  if (event.ctrlKey || event.metaKey || event.altKey) return;

  const key = keyAliases[event.key] || event.key;
  const button = Array.from(buttons).find(item => item.textContent === key);
  if (!button) return;

  // Let Enter activate the history buttons as usual.
  if (event.key === 'Enter' && event.target.closest('.history')) return;

  // Stops Enter from also pressing a focused button, and / from opening search.
  event.preventDefault();
  button.click();
});
