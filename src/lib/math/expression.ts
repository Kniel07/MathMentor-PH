/**
 * Safe evaluator for single-variable expressions used in lesson visuals and
 * the Mathematics Lab, e.g. "2*x^2 - 7*x + 3", "a(x - b)^2 + c" or
 * "3sin(2x)". No `eval`/`Function`: a recursive-descent parser compiles the
 * text to a closure.
 *
 * Grammar (standard precedence, `^` right-associative, unary minus binds
 * looser than `^` so -x^2 = -(x^2); juxtaposition is multiplication, so
 * 2x^2 = 2·x², 1/2x = (1/2)·x):
 *   expr  := term (("+" | "-") term)*
 *   term  := unary (("*" | "/") unary | power)*
 *   unary := ("+" | "-") unary | power
 *   power := atom ("^" unary)?
 *   atom  := number | name | func "(" expr ")" | "(" expr ")"
 *
 * Names are x, the constants pi and e, the functions below, and any
 * parameters the caller allows (e.g. a, b, c). A run of letters is split
 * into known names by longest match, so "ax" is a·x and "2pi" is 2·π;
 * "acos" is always arccos — write "a*cos(x)" for a times cosine.
 */

export type Compiled = (x: number, params?: Readonly<Record<string, number>>) => number;

export interface CompileOptions {
  /** Single-letter parameter names the expression may use, e.g. ["a", "b", "c"]. */
  parameters?: readonly string[];
}

export interface CompiledExpression {
  evaluate: Compiled;
  /** Parameters that actually appear in the expression. */
  usedParameters: string[];
}

export const MAX_EXPRESSION_LENGTH = 200;

const FUNCS: Record<string, (v: number) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  sqrt: Math.sqrt,
  abs: Math.abs,
  exp: Math.exp,
  ln: Math.log,
  log: Math.log10,
};

const CONSTS: Record<string, number> = { pi: Math.PI, e: Math.E };

type Token = { type: "num"; value: number } | { type: "id"; value: string } | { type: "op"; value: string };

const RESERVED = new Set(["x", ...Object.keys(CONSTS), ...Object.keys(FUNCS)]);

/** Splits a run of letters into known names, longest match first. */
function splitName(word: string, known: Set<string>): string[] {
  const out: string[] = [];
  let i = 0;
  while (i < word.length) {
    let match = "";
    for (const name of known) if (name.length > match.length && word.startsWith(name, i)) match = name;
    if (!match) throw new Error(`Unknown name "${word}"`);
    out.push(match);
    i += match.length;
  }
  return out;
}

function tokenize(src: string, known: Set<string>): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      i++;
    } else if (/[0-9.]/.test(ch)) {
      const m = /^\d*\.?\d+(?:e[+-]?\d+)?/i.exec(src.slice(i));
      if (!m) throw new Error(`Invalid number at position ${i}`);
      tokens.push({ type: "num", value: Number(m[0]) });
      i += m[0].length;
    } else if (/[a-z]/i.test(ch)) {
      const m = /^[a-z]+/i.exec(src.slice(i))!;
      for (const name of splitName(m[0].toLowerCase(), known)) tokens.push({ type: "id", value: name });
      i += m[0].length;
    } else if ("+-*/^()".includes(ch)) {
      tokens.push({ type: "op", value: ch });
      i++;
    } else {
      throw new Error(`Unexpected character "${ch}" at position ${i}`);
    }
  }
  return tokens;
}

/** Compiles an expression in x (and optional parameters). Throws a readable Error on invalid input. */
export function compileExpression(src: string, options: CompileOptions = {}): Compiled {
  return compileExpressionDetailed(src, options).evaluate;
}

export function compileExpressionDetailed(src: string, options: CompileOptions = {}): CompiledExpression {
  if (src.length > MAX_EXPRESSION_LENGTH) throw new Error("Expression too long");
  if (src.trim() === "") throw new Error("Enter an expression");
  const parameters = new Set<string>();
  for (const p of options.parameters ?? []) {
    if (!/^[a-z]$/.test(p) || RESERVED.has(p)) throw new Error(`Invalid parameter name "${p}"`);
    parameters.add(p);
  }
  const known = new Set([...RESERVED, ...parameters]);
  const tokens = tokenize(src, known);
  const used = new Set<string>();
  let pos = 0;

  const peek = () => tokens[pos];
  const isOp = (v: string) => peek()?.type === "op" && peek()!.value === v;
  const expectOp = (v: string) => {
    if (!isOp(v)) throw new Error(`Expected "${v}"`);
    pos++;
  };

  function expr(): Compiled {
    let left = term();
    while (isOp("+") || isOp("-")) {
      const op = tokens[pos++].value;
      const l = left;
      const r = term();
      left = op === "+" ? (x, p) => l(x, p) + r(x, p) : (x, p) => l(x, p) - r(x, p);
    }
    return left;
  }

  /** True when the next token can start an implicit factor: 2x, x(x + 1), 3sin(x). */
  const startsFactor = () => {
    const t = peek();
    return t !== undefined && (t.type === "num" || t.type === "id" || (t.type === "op" && t.value === "("));
  };

  function term(): Compiled {
    let left = unary();
    for (;;) {
      const l = left;
      if (isOp("*") || isOp("/")) {
        const op = tokens[pos++].value;
        const r = unary();
        left = op === "*" ? (x, p) => l(x, p) * r(x, p) : (x, p) => l(x, p) / r(x, p);
      } else if (startsFactor()) {
        const r = power();
        left = (x, p) => l(x, p) * r(x, p);
      } else {
        return left;
      }
    }
  }

  function unary(): Compiled {
    if (isOp("-")) {
      pos++;
      const u = unary();
      return (x, p) => -u(x, p);
    }
    if (isOp("+")) {
      pos++;
      return unary();
    }
    return power();
  }

  function power(): Compiled {
    const base = atom();
    if (isOp("^")) {
      pos++;
      const exp = unary();
      return (x, p) => Math.pow(base(x, p), exp(x, p));
    }
    return base;
  }

  function atom(): Compiled {
    const t = peek();
    if (!t) throw new Error("Unexpected end of expression");
    if (t.type === "num") {
      pos++;
      const v = t.value;
      return () => v;
    }
    if (t.type === "id") {
      pos++;
      if (t.value === "x") return (x) => x;
      if (parameters.has(t.value)) {
        const name = t.value;
        used.add(name);
        return (_x, p) => p?.[name] ?? Number.NaN;
      }
      // Own-property checks only: `in` would match Object.prototype ("constructor").
      if (Object.hasOwn(CONSTS, t.value)) {
        const v = CONSTS[t.value];
        return () => v;
      }
      const fn = Object.hasOwn(FUNCS, t.value) ? FUNCS[t.value] : undefined;
      if (!fn) throw new Error(`Unknown name "${t.value}"`);
      expectOp("(");
      const arg = expr();
      expectOp(")");
      return (x, p) => fn(arg(x, p));
    }
    if (isOp("(")) {
      pos++;
      const inner = expr();
      expectOp(")");
      return inner;
    }
    throw new Error(`Unexpected "${t.value}"`);
  }

  const result = expr();
  if (pos !== tokens.length) throw new Error(`Unexpected "${tokens[pos].value}"`);
  return { evaluate: result, usedParameters: [...used].sort() };
}
