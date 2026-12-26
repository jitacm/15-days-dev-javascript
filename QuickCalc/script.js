const display = document.querySelector('output');
const buttons = document.querySelectorAll('button');

let currentInput = '0';
let previousInput = '';
let operator = '';
let showingResult = false;
let hasError = false;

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
  currentInput = currentInput.slice(0, -1) || (operator ? '' : '0');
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
  currentInput = String(Number.isInteger(result) ? result : Number(result.toPrecision(15)));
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

  // Stops Enter from also pressing a focused button, and / from opening search.
  event.preventDefault();
  button.click();
});
