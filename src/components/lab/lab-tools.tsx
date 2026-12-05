"use client";

import { useSearchParams } from "next/navigation";
import { type KeyboardEvent, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { LAB_TOOLS, type LabLinkState, type LabTool, parseLabLink } from "@/lib/math/lab-link";
import { DerivativeExplorer } from "./derivative-explorer";
import { FunctionGrapher } from "./function-grapher";
import { IntegralExplorer } from "./integral-explorer";
import { ProbabilityExplorer } from "./probability-explorer";
import { TriangleExplorer } from "./triangle-explorer";

/**
 * Tabbed Lab tools. The URL (`?tool=…&f=…`) selects the tool and seeds its
 * inputs, so lessons can link straight to an example. Tools stay mounted
 * when switching tabs, so work in one tab is not lost.
 */
export function LabTools() {
  const params = useSearchParams();
  // Remount only when the seeded inputs change (e.g. following another lesson link), not on tab switches.
  const seedKey = [...params.entries()].filter(([k]) => k !== "tool").map(([k, v]) => `${k}=${v}`).join("&");
  return <LabToolsInner key={seedKey} link={parseLabLink(params)} />;
}

function LabToolsInner({ link }: { link: LabLinkState }) {
  const [tool, setTool] = useState<LabTool>(link.tool);
  const baseId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function select(next: LabTool, focus = false) {
    setTool(next);
    const url = new URL(window.location.href);
    url.searchParams.set("tool", next);
    window.history.replaceState(null, "", url);
    if (focus) tabRefs.current[LAB_TOOLS.findIndex((t) => t.id === next)]?.focus();
  }

  function onKeyDown(e: KeyboardEvent, i: number) {
    const last = LAB_TOOLS.length - 1;
    const target =
      e.key === "ArrowRight" ? (i === last ? 0 : i + 1) : e.key === "ArrowLeft" ? (i === 0 ? last : i - 1) : e.key === "Home" ? 0 : e.key === "End" ? last : null;
    if (target === null) return;
    e.preventDefault();
    select(LAB_TOOLS[target].id, true);
  }

  const seed = (t: LabTool) => (link.tool === t ? link : undefined);
  const g = seed("graph");
  const d = seed("derivative");
  const i = seed("integral");
  const pr = seed("probability");

  return (
    <div>
      <div role="tablist" aria-label="Lab tools" className="mb-4 grid grid-cols-3 gap-1 rounded-xl border bg-card p-1 sm:flex">
        {LAB_TOOLS.map((t, idx) => (
          <button
            key={t.id}
            ref={(el) => {
              tabRefs.current[idx] = el;
            }}
            type="button"
            role="tab"
            id={`${baseId}-tab-${t.id}`}
            aria-selected={tool === t.id}
            aria-controls={`${baseId}-panel-${t.id}`}
            tabIndex={tool === t.id ? 0 : -1}
            onClick={() => select(t.id)}
            onKeyDown={(e) => onKeyDown(e, idx)}
            className={cn(
              "flex-1 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors",
              tool === t.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      {LAB_TOOLS.map((t) => (
        <div
          key={t.id}
          role="tabpanel"
          id={`${baseId}-panel-${t.id}`}
          aria-labelledby={`${baseId}-tab-${t.id}`}
          hidden={tool !== t.id}
        >
          {t.id === "graph" && <FunctionGrapher initialExpr={g?.f} />}
          {t.id === "derivative" && <DerivativeExplorer initialExpr={d?.f} initialA={d?.a} />}
          {t.id === "integral" && (
            <IntegralExplorer initialExpr={i?.f} initialA={i?.a} initialB={i?.b} initialN={i?.n} initialMethod={i?.method} />
          )}
          {t.id === "geometry" && <TriangleExplorer />}
          {t.id === "probability" && (
            <ProbabilityExplorer
              initialDist={pr?.dist}
              initialN={pr?.n}
              initialP={pr?.p}
              initialMu={pr?.mu}
              initialSigma={pr?.sigma}
            />
          )}
        </div>
      ))}
    </div>
  );
}
