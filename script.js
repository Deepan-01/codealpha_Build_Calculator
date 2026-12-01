const display = document.getElementById("display");
const expressionLine = document.getElementById("expression");
const keys = document.querySelector(".keys");

let expression = "";
let justCalculated = false;

const operators = ["+", "−", "×", "÷"];

function render() {
  display.textContent = expression || "0";
}

function clearAll() {
  expression = "";
  expressionLine.textContent = "";
  justCalculated = false;
  render();
}

function deleteLast() {
  expression = expression.slice(0, -1);
  justCalculated = false;
  render();
}

function append(value) {
  if (justCalculated && !operators.includes(value) && value !== "%") {
    expression = "";
    expressionLine.textContent = "";
  }
  justCalculated = false;

  const last = expression.slice(-1);

  if (operators.includes(value)) {
    if (!expression && value !== "−") return;
    if (operators.includes(last)) {
      expression = expression.slice(0, -1);
    }
    expression += value;
  } else if (value === ".") {
    const currentNumber = expression.split(/[+−×÷%]/).pop();
    if (currentNumber.includes(".")) return;
    expression += currentNumber === "" ? "0." : ".";
  } else if (value === "%") {
    if (!expression || operators.includes(last) || last === "%") return;
    expression += value;
  } else {
    expression += value;
  }

  render();
}

function toggleSign() {
  if (!expression) {
    expression = "−";
  } else if (expression.startsWith("−")) {
    expression = expression.slice(1);
  } else {
    expression = "−" + expression;
  }
  justCalculated = false;
  render();
}

// A small parser evaluates arithmetic without using eval() or Function().
function evaluate(input) {
  const tokens = input.replaceAll("×", "*").replaceAll("÷", "/").replaceAll("−", "-")
    .match(/(?:\d+\.?\d*|\.\d+|[+\-*/()%])/g);

  if (!tokens || tokens.join("") !== input.replaceAll("×", "*").replaceAll("÷", "/").replaceAll("−", "-").replace(/\s/g, "")) {
    throw new Error("Invalid expression");
  }

  let index = 0;

  function parseExpression() {
    let value = parseTerm();
    while (tokens[index] === "+" || tokens[index] === "-") {
      const op = tokens[index++];
      const right = parseTerm();
      value = op === "+" ? value + right : value - right;
    }
    return value;
  }

  function parseTerm() {
    let value = parseUnary();
    while (["*", "/", "%"].includes(tokens[index])) {
      const op = tokens[index++];
      const right = parseUnary();
      if ((op === "/" || op === "%") && right === 0) throw new Error("Cannot divide by zero");
      if (op === "*") value *= right;
      if (op === "/") value /= right;
      if (op === "%") value %= right;
    }
    return value;
  }

  function parseUnary() {
    if (tokens[index] === "+" || tokens[index] === "-") {
      const sign = tokens[index++] === "-" ? -1 : 1;
      return sign * parseUnary();
    }
    return parsePrimary();
  }

  function parsePrimary() {
    const token = tokens[index++];
    if (token === "(") {
      const value = parseExpression();
      if (tokens[index++] !== ")") throw new Error("Missing closing bracket");
      return value;
    }
    if (!token || !/^(?:\d+\.?\d*|\.\d+)$/.test(token)) throw new Error("Invalid number");
    return Number(token);
  }

  const result = parseExpression();
  if (index !== tokens.length || !Number.isFinite(result)) throw new Error("Invalid result");
  return result;
}

function calculate() {
  if (!expression) return;
  try {
    const result = evaluate(expression);
    expressionLine.textContent = expression + " =";
    expression = String(Number(result.toPrecision(12)));
    justCalculated = true;
    render();
  } catch {
    expressionLine.textContent = "Check your calculation";
    display.textContent = "Error";
    expression = "";
    justCalculated = false;
  }
}

keys.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.action === "clear") clearAll();
  else if (button.dataset.action === "delete") deleteLast();
  else if (button.dataset.action === "calculate") calculate();
  else if (button.dataset.action === "sign") toggleSign();
  else if (button.dataset.value) append(button.dataset.value);
});

document.addEventListener("keydown", (event) => {
  if (/^[0-9.]$/.test(event.key)) append(event.key);
  else if (["+", "-", "*", "/", "%"].includes(event.key)) {
    const symbols = { "*": "×", "/": "÷", "-": "−" };
    append(symbols[event.key] || event.key);
  } else if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    calculate();
  } else if (event.key === "Backspace") {
    deleteLast();
  } else if (event.key === "Escape") {
    clearAll();
  }
});

render();
