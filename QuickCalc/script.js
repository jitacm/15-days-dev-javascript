
const display = document.querySelector('output');
const buttons = document.querySelectorAll('button');

let currentInput = '0';
let previousInput = '';
let operator = '';
let showingResult = false;
let hasError = false;
let memory = 0;

// Reset calculator (memory remains unchanged)
function reset() {
  currentInput = '0';
  previousInput = '';
  operator = '';
  showingResult = false;
  hasError = false;
}

// Update calculator display
function updateDisplay() {
  const text = currentInput || previousInput;

  display.textContent = text;
  display.classList.toggle('compact', text.length > 9);

  for (const button of buttons) {
    button.classList.toggle(
      'selected',
      button.classList.contains('operator') &&
      button.textContent === operator
    );
  }
}

// Format calculated numbers
function formatNumber(number) {
  return String(
    Number.isInteger(number)
      ? number
      : Number(number.toPrecision(15))
  );
}

// Enter digits and decimal point
function enterDigit(key) {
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

// Display errors
function showError(message) {
  reset();
  currentInput = message;
  hasError = true;
}

// Perform calculations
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

  currentInput = formatNumber(result);
  previousInput = '';
  operator = '';
  showingResult = true;
}

// Select arithmetic operator
function selectOperator(key) {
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

// Handle memory operations
function handleMemory(action) {
  if (action === 'clear') {
    memory = 0;
    return;
  }

  if (hasError) return;

  if (action === 'recall') {
    currentInput = formatNumber(memory);

    if (!operator) {
      previousInput = '';
    }

    showingResult = !operator;
    return;
  }

  const value = Number(currentInput);

  if (!Number.isFinite(value)) return;

  let result;

  if (action === 'add') {
    result = memory + value;
  } else if (action === 'subtract') {
    result = memory - value;
  } else {
    return;
  }

  if (!Number.isFinite(result)) {
    showError('Number too large');
    return;
  }

  memory = Number(formatNumber(result));
}

// Handle all button clicks
function handleButton(event) {
  const button = event.currentTarget;
  const key = button.textContent;

  if (button.classList.contains('memory')) {
    handleMemory(button.dataset.memory);
  } else if (key === 'AC') {
    reset();
  } else if (hasError) {
    return;
  } else if (key === '=') {
    calculate();
  } else if (button.classList.contains('operator')) {
    selectOperator(key);
  } else {
    enterDigit(key);
  }

  updateDisplay();
}

// Attach click events
for (const button of buttons) {
  button.addEventListener('click', handleButton);
}

// Initial display
updateDisplay();
