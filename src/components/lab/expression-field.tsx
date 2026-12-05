"use client";

import { useId } from "react";
import { Input, Label } from "@/components/ui/input";
import { type Compiled, compileExpressionDetailed, MAX_EXPRESSION_LENGTH } from "@/lib/math/expression";
import { LAB_PARAMETERS } from "@/lib/math/graphing";

export type ParsedExpression = { ok: true; fn: Compiled; used: string[] } | { ok: false; error: string };

export function parseLabExpression(expr: string, allowParameters = true): ParsedExpression {
  try {
    const { evaluate, usedParameters } = compileExpressionDetailed(expr, {
      parameters: allowParameters ? LAB_PARAMETERS : [],
    });
    return { ok: true, fn: evaluate, used: usedParameters };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Invalid expression" };
  }
}

/** Text field for a function of x, with an accessible inline error. */
export function ExpressionField({
  label,
  value,
  onChange,
  parsed,
  swatch,
  placeholder = "e.g. x^3 - 3x",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  parsed: ParsedExpression;
  swatch?: string;
  placeholder?: string;
}) {
  const id = useId();
  const showError = !parsed.ok && value.trim() !== "";
  return (
    <div>
      <Label htmlFor={id} className="mb-1 flex items-center gap-2">
        {swatch && <span aria-hidden className="inline-block h-1 w-5 rounded-full" style={{ background: swatch }} />}
        {label}
      </Label>
      <Input
        id={id}
        value={value}
        maxLength={MAX_EXPRESSION_LENGTH}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        aria-invalid={showError || undefined}
        aria-describedby={showError ? `${id}-err` : undefined}
        className="font-mono"
      />
      {showError && (
        <p id={`${id}-err`} className="mt-1 text-xs text-danger">
          {(parsed as { error: string }).error}
        </p>
      )}
    </div>
  );
}
