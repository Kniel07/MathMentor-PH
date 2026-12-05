/**
 * Safe evaluator for single-variable expressions used in lesson visuals,
 * e.g. "2*x^2 - 7*x + 3" or "sin(x) + sqrt(x)". No `eval`/`Function`:
 * a recursive-descent parser compiles to a closure.
 *
 * Grammar (standard precedence, `^` right-associative, unary minus binds
 * looser than `^` so -x^2 = -(x^2)):
 *   expr  := term (("+" | "-") term)*
 *   term  := unary (("*" | "/") unary)*
 *   unary := ("+" | "-") unary | power
 *   power := atom ("^" unary)?
 *   atom  := number | "x" | "pi" | "e" | func "(" expr ")" | "(" expr ")"
 */

export type Compiled = (x: number) => number;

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

function tokenize(src: string): Token[] {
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
      tokens.push({ type: "id", value: m[0].toLowerCase() });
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

export function compileExpression(src: string): Compiled {
  if (src.length > 200) throw new Error("Expression too long");
  const tokens = tokenize(src);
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
      left = op === "+" ? (x) => l(x) + r(x) : (x) => l(x) - r(x);
    }
    return left;
  }

  function term(): Compiled {
    let left = unary();
    while (isOp("*") || isOp("/")) {
      const op = tokens[pos++].value;
      const l = left;
      const r = unary();
      left = op === "*" ? (x) => l(x) * r(x) : (x) => l(x) / r(x);
    }
    return left;
  }

  function unary(): Compiled {
    if (isOp("-")) {
      pos++;
      const u = unary();
      return (x) => -u(x);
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
      return (x) => Math.pow(base(x), exp(x));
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
      return (x) => fn(arg(x));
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
  return result;
}
