/**
 * Scientific calculator — a SAFE expression evaluator, pure
 * functions, no DOM, no React. Never uses eval() or Function():
 * the expression is tokenised and run through the shunting-yard
 * algorithm, so only the operators and functions below can ever
 * run — arbitrary code cannot be injected through the input.
 *
 * Supported:
 * - numbers (decimals), + − × ÷ (and * /), parentheses, ^ (power)
 * - unary minus (e.g. −5, 3 × −2)
 * - sin, cos, tan, asin, acos, atan (angle mode: degrees or radians)
 * - ln (natural log), log (base 10), sqrt, cbrt
 * - π, e
 * - postfix % (percent: x% = x / 100) and ! (factorial, whole numbers 0–170)
 * - 1/x is entered as a function call: inv(x)
 *
 * Errors are returned as keys, never thrown, and the result is
 * never NaN or Infinity: division by zero, log/sqrt of an invalid
 * number, tan at 90° (degrees) and overflow are all errors.
 */

export type AngleMode = "deg" | "rad";

export type ScientificError =
  | "empty"
  | "invalidNumber"
  | "invalidToken"
  | "mismatchedParentheses"
  | "divideByZero"
  | "invalidSqrt"
  | "invalidLog"
  | "invalidFactorial"
  | "invalidTan"
  | "overflow"
  | "invalidExpression";

export type ScientificResult =
  | { ok: true; value: number }
  | { ok: false; error: ScientificError };

type Token =
  | { kind: "number"; value: number }
  | { kind: "operator"; value: string }
  | { kind: "function"; value: string }
  | { kind: "leftParen" }
  | { kind: "rightParen" }
  | { kind: "postfix"; value: string };

const FUNCTIONS = new Set(["sin", "cos", "tan", "asin", "acos", "atan", "ln", "log", "sqrt", "cbrt", "inv"]);
const CONSTANTS: Record<string, number> = { "π": Math.PI, pi: Math.PI, e: Math.E };

const PRECEDENCE: Record<string, number> = {
  "+": 1,
  "-": 1,
  "×": 2,
  "*": 2,
  "÷": 2,
  "/": 2,
  "^": 3,
};

function isRightAssociative(op: string): boolean {
  return op === "^";
}

/** Split an expression string into tokens. Returns an error key, or the tokens. */
function tokenize(expr: string): { ok: true; tokens: Token[] } | { ok: false; error: ScientificError } {
  const tokens: Token[] = [];
  let i = 0;
  const s = expr.replace(/\s+/g, "");
  if (s === "") return { ok: false, error: "empty" };
  let prev: Token | null = null;

  while (i < s.length) {
    const ch = s[i];
    // Number (with optional decimal point).
    if ((ch >= "0" && ch <= "9") || ch === ".") {
      let num = "";
      let dots = 0;
      while (i < s.length && ((s[i] >= "0" && s[i] <= "9") || s[i] === ".")) {
        if (s[i] === ".") dots += 1;
        num += s[i];
        i += 1;
      }
      if (dots > 1 || num === "." || num === "") return { ok: false, error: "invalidNumber" };
      const value = Number(num);
      if (!Number.isFinite(value)) return { ok: false, error: "invalidNumber" };
      tokens.push({ kind: "number", value });
      prev = tokens[tokens.length - 1];
      continue;
    }
    // Constants and functions (letters and π).
    if ((ch >= "a" && ch <= "z") || (ch >= "A" && ch <= "Z") || ch === "π") {
      let name = "";
      while (i < s.length && ((s[i] >= "a" && s[i] <= "z") || (s[i] >= "A" && s[i] <= "Z") || s[i] === "π")) {
        name += s[i];
        i += 1;
      }
      const lower = name.toLowerCase();
      if (lower in CONSTANTS || name in CONSTANTS) {
        tokens.push({ kind: "number", value: CONSTANTS[lower] ?? CONSTANTS[name] });
        prev = tokens[tokens.length - 1];
        continue;
      }
      if (FUNCTIONS.has(lower)) {
        tokens.push({ kind: "function", value: lower });
        prev = tokens[tokens.length - 1];
        continue;
      }
      return { ok: false, error: "invalidToken" };
    }
    if (ch === "(") {
      tokens.push({ kind: "leftParen" });
      prev = tokens[tokens.length - 1];
      i += 1;
      continue;
    }
    if (ch === ")") {
      tokens.push({ kind: "rightParen" });
      prev = tokens[tokens.length - 1];
      i += 1;
      continue;
    }
    if (ch === "%" || ch === "!") {
      tokens.push({ kind: "postfix", value: ch });
      prev = tokens[tokens.length - 1];
      i += 1;
      continue;
    }
    if (ch in PRECEDENCE) {
      // Unary minus: at the start, after an operator, after "(" or
      // after a function — emit a negate function (higher precedence
      // than any operator), so "3 × −2" is 3 × (−2), not 3 × 0 − 2.
      if (
        ch === "-" &&
        (prev === null || prev.kind === "operator" || prev.kind === "leftParen" || prev.kind === "function")
      ) {
        tokens.push({ kind: "function", value: "neg" });
        prev = tokens[tokens.length - 1];
        i += 1;
        continue;
      }
      tokens.push({ kind: "operator", value: ch });
      prev = tokens[tokens.length - 1];
      i += 1;
      continue;
    }
    return { ok: false, error: "invalidToken" };
  }
  return { ok: true, tokens };
}

/** Shunting-yard: infix tokens → RPN tokens. */
function toRpn(tokens: Token[]): { ok: true; rpn: Token[] } | { ok: false; error: ScientificError } {
  const output: Token[] = [];
  const stack: Token[] = [];
  for (const token of tokens) {
    if (token.kind === "number") {
      output.push(token);
    } else if (token.kind === "function") {
      stack.push(token);
    } else if (token.kind === "postfix") {
      output.push(token);
    } else if (token.kind === "operator") {
      while (stack.length > 0) {
        const top = stack[stack.length - 1];
        if (top.kind === "operator") {
          const topPrec = PRECEDENCE[top.value];
          const curPrec = PRECEDENCE[token.value];
          if (topPrec > curPrec || (topPrec === curPrec && !isRightAssociative(token.value))) {
            output.push(stack.pop()!);
            continue;
          }
        } else if (top.kind === "function") {
          output.push(stack.pop()!);
          continue;
        }
        break;
      }
      stack.push(token);
    } else if (token.kind === "leftParen") {
      stack.push(token);
    } else if (token.kind === "rightParen") {
      let found = false;
      while (stack.length > 0) {
        const top = stack.pop()!;
        if (top.kind === "leftParen") {
          found = true;
          break;
        }
        output.push(top);
      }
      if (!found) return { ok: false, error: "mismatchedParentheses" };
      if (stack.length > 0 && stack[stack.length - 1].kind === "function") {
        output.push(stack.pop()!);
      }
    }
  }
  while (stack.length > 0) {
    const top = stack.pop()!;
    if (top.kind === "leftParen") return { ok: false, error: "mismatchedParentheses" };
    output.push(top);
  }
  return { ok: true, rpn: output };
}

function factorial(n: number): number | null {
  if (!Number.isInteger(n) || n < 0 || n > 170) return null;
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
}

/** Evaluate RPN tokens. */
function evaluateRpn(rpn: Token[], angleMode: AngleMode): ScientificResult {
  const stack: number[] = [];
  const toRadians = (x: number): number => (angleMode === "deg" ? (x * Math.PI) / 180 : x);
  const fromRadians = (x: number): number => (angleMode === "deg" ? (x * 180) / Math.PI : x);

  for (const token of rpn) {
    if (token.kind === "number") {
      stack.push(token.value);
      continue;
    }
    if (token.kind === "postfix") {
      const a = stack.pop();
      if (a === undefined) return { ok: false, error: "invalidExpression" };
      if (token.value === "%") {
        stack.push(a / 100);
      } else {
        const f = factorial(a);
        if (f === null) return { ok: false, error: "invalidFactorial" };
        stack.push(f);
      }
      continue;
    }
    if (token.kind === "function") {
      const a = stack.pop();
      if (a === undefined) return { ok: false, error: "invalidExpression" };
      let value: number;
      switch (token.value) {
        case "neg":
          value = -a;
          break;
        case "sin":
          value = Math.sin(toRadians(a));
          break;
        case "cos":
          value = Math.cos(toRadians(a));
          break;
        case "tan": {
          const cos = Math.cos(toRadians(a));
          if (Math.abs(cos) < 1e-12) return { ok: false, error: "invalidTan" };
          value = Math.tan(toRadians(a));
          break;
        }
        case "asin":
          if (a < -1 || a > 1) return { ok: false, error: "invalidExpression" };
          value = fromRadians(Math.asin(a));
          break;
        case "acos":
          if (a < -1 || a > 1) return { ok: false, error: "invalidExpression" };
          value = fromRadians(Math.acos(a));
          break;
        case "atan":
          value = fromRadians(Math.atan(a));
          break;
        case "ln":
          if (a <= 0) return { ok: false, error: "invalidLog" };
          value = Math.log(a);
          break;
        case "log":
          if (a <= 0) return { ok: false, error: "invalidLog" };
          value = Math.log10(a);
          break;
        case "sqrt":
          if (a < 0) return { ok: false, error: "invalidSqrt" };
          value = Math.sqrt(a);
          break;
        case "cbrt":
          value = Math.cbrt(a);
          break;
        case "inv":
          if (a === 0) return { ok: false, error: "divideByZero" };
          value = 1 / a;
          break;
        default:
          return { ok: false, error: "invalidToken" };
      }
      if (!Number.isFinite(value)) return { ok: false, error: "overflow" };
      stack.push(value);
      continue;
    }
    if (token.kind === "operator") {
      const b = stack.pop();
      const a = stack.pop();
      if (a === undefined || b === undefined) return { ok: false, error: "invalidExpression" };
      let value: number;
      switch (token.value) {
        case "+":
          value = a + b;
          break;
        case "-":
          value = a - b;
          break;
        case "×":
        case "*":
          value = a * b;
          break;
        case "÷":
        case "/":
          if (b === 0) return { ok: false, error: "divideByZero" };
          value = a / b;
          break;
        case "^":
          value = Math.pow(a, b);
          break;
        default:
          return { ok: false, error: "invalidToken" };
      }
      if (!Number.isFinite(value)) return { ok: false, error: "overflow" };
      stack.push(value);
      continue;
    }
  }
  if (stack.length !== 1) return { ok: false, error: "invalidExpression" };
  const value = stack[0];
  if (!Number.isFinite(value)) return { ok: false, error: "overflow" };
  return { ok: true, value };
}

/**
 * Evaluate an expression string (e.g. "sin(30)", "7 × 8", "2^10").
 * The result is rounded to 10 decimal places to hide floating-point
 * noise (sin(30°) = 0.49999999999999994 becomes exactly 0.5).
 */
export function evaluateExpression(expr: string, angleMode: AngleMode = "deg"): ScientificResult {
  const tokenized = tokenize(expr);
  if (!tokenized.ok) return { ok: false, error: tokenized.error };
  const rpn = toRpn(tokenized.tokens);
  if (!rpn.ok) return { ok: false, error: rpn.error };
  const result = evaluateRpn(rpn.rpn, angleMode);
  if (!result.ok) return result;
  return { ok: true, value: Math.round(result.value * 1e10) / 1e10 };
}

/** Format a result for display: up to 10 significant decimals, no trailing zeros. */
export function formatScientificResult(value: number): string {
  if (!Number.isFinite(value)) return "Error";
  if (value === 0) return "0";
  const abs = Math.abs(value);
  if (abs >= 1e12 || abs < 1e-9) return value.toExponential(6);
  return String(Math.round(value * 1e10) / 1e10);
}
