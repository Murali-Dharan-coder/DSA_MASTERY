"use client";

import React, { createContext, useContext, useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, HardDrive, Code2, SkipForward, ChevronDown, ChevronUp } from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ComplexityInfo { time: string; space: string }

export interface VisualizerContextType {
  speed: number;
  stepMode: boolean;
  setCurrentOp: (op: string) => void;
  showToast: (msg: string, type: "error" | "info" | "success" | "warning") => void;
  waitForStep: () => Promise<void>;
}

interface Toast { id: string; message: string; type: "error" | "info" | "success" | "warning" }

// ─── Context ─────────────────────────────────────────────────────────────────

const VisualizerContext = createContext<VisualizerContextType | null>(null);

export function useVisualizerShell(): VisualizerContextType {
  const ctx = useContext(VisualizerContext);
  if (!ctx) throw new Error("Must be inside VisualizerShell");
  return ctx;
}

// ─── Shell Component ─────────────────────────────────────────────────────────

interface Props {
  children: React.ReactNode;
  codeSnippets: Record<string, string>;
  complexityMap: Record<string, ComplexityInfo>;
}

const TOAST_STYLES: Record<string, string> = {
  error:   "border-red-500/60 bg-red-950/80 text-red-300",
  success: "border-emerald-500/60 bg-emerald-950/80 text-emerald-300",
  info:    "border-blue-500/60 bg-blue-950/80 text-blue-300",
  warning: "border-yellow-500/60 bg-yellow-950/80 text-yellow-300",
};

export function VisualizerShell({ children, codeSnippets, complexityMap }: Props) {
  const [speed, setSpeed]         = useState(500);
  const [stepMode, setStepMode]   = useState(false);
  const [toasts, setToasts]       = useState<Toast[]>([]);
  const [currentOp, setCurrentOp] = useState("");
  const [codeOpen, setCodeOpen]   = useState(false);

  const stepResolveRef = useRef<(() => void) | null>(null);

  const showToast = useCallback((message: string, type: Toast["type"]) => {
    const id = Math.random().toString(36).slice(2);
    setToasts(prev => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
  }, []);

  const waitForStep = useCallback((): Promise<void> => {
    if (!stepMode) return Promise.resolve();
    return new Promise(res => { stepResolveRef.current = res; });
  }, [stepMode]);

  const handleNextStep = () => {
    stepResolveRef.current?.();
    stepResolveRef.current = null;
  };

  const snippet     = codeSnippets[currentOp] ?? "";
  const complexity  = complexityMap[currentOp];

  return (
    <VisualizerContext.Provider value={{ speed, stepMode, setCurrentOp, showToast, waitForStep }}>
      <div className="space-y-4">

        {/* ── Controls Bar ── */}
        <div className="card flex flex-wrap items-center justify-between" style={{ padding: "var(--space-md)", gap: "var(--space-md)" }}>
          <div className="flex items-center gap-5">
            {/* Speed */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-widest">Speed</span>
              <input
                type="range" min={50} max={1000} step={50}
                value={1050 - speed}
                onChange={e => setSpeed(1050 - Number(e.target.value))}
                className="w-24 h-1 accent-[var(--accent-blue)] cursor-pointer"
              />
              <span className="text-[11px] text-[var(--text-muted)] font-mono w-14">{speed}ms</span>
            </div>

            <div className="w-px h-4 bg-[var(--border)]" />

            {/* Step Toggle */}
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <button
                onClick={() => setStepMode(s => !s)}
                className={`w-9 h-5 rounded-full transition-colors relative ${stepMode ? "bg-[var(--accent-blue)]" : "bg-[var(--bg-tertiary)] border border-[var(--border)]"}`}
              >
                <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${stepMode ? "translate-x-4" : "translate-x-0.5"}`} />
              </button>
              <span className="text-xs font-medium text-[var(--text-secondary)]">Step Mode</span>
            </label>

            {stepMode && (
              <button onClick={handleNextStep} className="btn-primary h-7 px-3 text-xs gap-1">
                <SkipForward className="w-3 h-3" /> Next
              </button>
            )}
          </div>

          {/* Right side: Complexity + Code toggle */}
          <div className="flex items-center gap-3">
            {complexity && (
              <>
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-500/10 border border-blue-500/20">
                  <Clock className="w-3 h-3 text-blue-400" />
                  <span className="text-[11px] font-bold text-blue-400">Time: {complexity.time}</span>
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-500/10 border border-purple-500/20">
                  <HardDrive className="w-3 h-3 text-purple-400" />
                  <span className="text-[11px] font-bold text-purple-400">Space: {complexity.space}</span>
                </div>
              </>
            )}
            <button
              onClick={() => setCodeOpen(o => !o)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border)] text-[11px] font-semibold text-[var(--text-secondary)] hover:border-[var(--accent-blue)] hover:text-[var(--accent-blue)] transition-colors"
            >
              <Code2 className="w-3.5 h-3.5" />
              {codeOpen ? "Hide" : "View"} Java Code
              {codeOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>
        </div>

        {/* ── Code Snippet Panel ── */}
        <AnimatePresence>
          {codeOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="code-block">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-[var(--accent-blue)]" />
                    <span className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-widest">Java Implementation</span>
                  </div>
                  <span className="text-[11px] text-[var(--accent-blue)] font-mono">{currentOp || "Select an operation"}</span>
                </div>
                {snippet ? (
                  <pre className="text-sm text-slate-300 overflow-x-auto leading-relaxed whitespace-pre font-mono">
                    <code>{snippet}</code>
                  </pre>
                ) : (
                  <p className="text-sm text-slate-500 italic">Run an operation to see its Java implementation here.</p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Visualizer Content ── */}
        {children}

        {/* ── Toast Container ── */}
        <div className="fixed bottom-6 right-6 z-[100] space-y-2 pointer-events-none">
          <AnimatePresence>
            {toasts.map(t => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, x: 60, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 60, scale: 0.9 }}
                className={`px-4 py-2.5 rounded-xl border text-sm font-semibold shadow-xl backdrop-blur pointer-events-auto ${TOAST_STYLES[t.type]}`}
              >
                {t.message}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </VisualizerContext.Provider>
  );
}
