"use client";

import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUp, ArrowDown, ArrowRight, RotateCcw, Eye } from "lucide-react";
import { useVisualizerShell } from "./VisualizerShell";
import { sleep, isAbortError } from "@/lib/visualizer-utils";

const MAX_SIZE = 8;

export const SQ_CODE_SNIPPETS: Record<string, string> = {
  "Stack Push": `public void push(int value) {
    if (top >= MAX_SIZE - 1)
        throw new StackOverflowError("Stack is full!");
    stack[++top] = value;   // increment top, then store
}`,
  "Stack Pop": `public int pop() {
    if (top < 0)
        throw new EmptyStackException("Stack underflow!");
    return stack[top--];    // return top, then decrement
}`,
  "Stack Peek": `public int peek() {
    if (top < 0)
        throw new EmptyStackException("Stack is empty!");
    return stack[top];      // just look, don't remove
}`,
  "Queue Enqueue": `public void enqueue(int value) {
    if (size >= MAX_SIZE)
        throw new IllegalStateException("Queue is full!");
    rear = (rear + 1) % MAX_SIZE;
    queue[rear] = value;
    size++;
}`,
  "Queue Dequeue": `public int dequeue() {
    if (size == 0)
        throw new NoSuchElementException("Queue is empty!");
    int val = queue[front];
    front = (front + 1) % MAX_SIZE;
    size--;
    return val;
}`,
  "Queue Front": `public int front() {
    if (size == 0)
        throw new NoSuchElementException("Queue is empty!");
    return queue[front];    // peek at front without removing
}`,
};

export const SQ_COMPLEXITY: Record<string, { time: string; space: string }> = {
  "Stack Push":    { time: "O(1)", space: "O(1)" },
  "Stack Pop":     { time: "O(1)", space: "O(1)" },
  "Stack Peek":    { time: "O(1)", space: "O(1)" },
  "Queue Enqueue": { time: "O(1)", space: "O(1)" },
  "Queue Dequeue": { time: "O(1)", space: "O(1)" },
  "Queue Front":   { time: "O(1)", space: "O(1)" },
};

export function StackQueueVisualizer() {
  const { speed, setCurrentOp, showToast } = useVisualizerShell();
  const [mode, setMode]         = useState<"stack" | "queue">("stack");
  const [items, setItems]       = useState<number[]>([10, 20, 30]);
  const [inputVal, setInputVal] = useState("");
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [message, setMessage]   = useState("Stack: Last In, First Out (LIFO)");
  const [isRunning, setIsRunning] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const run = async (opName: string, fn: () => Promise<void>) => {
    setCurrentOp(opName);
    setIsRunning(true);
    abortRef.current = new AbortController();
    try { await fn(); }
    catch (e) { /* ignore abort */ }
    finally { setIsRunning(false); setActiveIdx(null); }
  };

  const push = () => {
    const val = parseInt(inputVal);
    if (isNaN(val)) { showToast("Enter a valid value", "error"); return; }
    if (items.length >= MAX_SIZE) {
      showToast(mode === "stack" ? "Stack Overflow! Max capacity reached." : "Queue is Full! Cannot enqueue.", "error");
      setMessage(`✗ ${mode === "stack" ? "Stack Overflow" : "Queue Full"}: capacity is ${MAX_SIZE}`);
      return;
    }
    run(mode === "stack" ? "Stack Push" : "Queue Enqueue", async () => {
      setItems(p => [...p, val]);
      setActiveIdx(items.length);
      setMessage(`✓ ${mode === "stack" ? "Pushed" : "Enqueued"} ${val}`);
      await sleep(speed);
    });
    setInputVal("");
  };

  const pop = () => {
    if (items.length === 0) {
      showToast(mode === "stack" ? "Stack Underflow! Nothing to pop." : "Queue is Empty! Cannot dequeue.", "error");
      setMessage(`✗ ${mode === "stack" ? "Stack Underflow" : "Queue Empty"}: no elements`);
      return;
    }
    run(mode === "stack" ? "Stack Pop" : "Queue Dequeue", async () => {
      const idx = mode === "stack" ? items.length - 1 : 0;
      const val = items[idx];
      setActiveIdx(idx);
      setMessage(`Removing ${val} from ${mode === "stack" ? "top" : "front"}...`);
      await sleep(speed);
      setItems(p => mode === "stack" ? p.slice(0, -1) : p.slice(1));
      setMessage(`✓ ${mode === "stack" ? "Popped" : "Dequeued"} ${val}`);
    });
  };

  const peek = () => {
    if (items.length === 0) {
      showToast("Nothing to peek — container is empty!", "warning");
      setMessage("✗ Empty — nothing to peek");
      return;
    }
    const idx = mode === "stack" ? items.length - 1 : 0;
    const val = items[idx];
    setCurrentOp(mode === "stack" ? "Stack Peek" : "Queue Front");
    setActiveIdx(idx);
    setMessage(`${mode === "stack" ? "Top" : "Front"} element is: ${val}`);
    setTimeout(() => setActiveIdx(null), speed * 2);
  };

  const clear = () => {
    abortRef.current?.abort();
    setItems([]);
    setMessage("Cleared");
    setIsRunning(false);
    setActiveIdx(null);
  };

  const switchMode = (m: "stack" | "queue") => {
    setMode(m);
    setItems([10, 20, 30]);
    setMessage(m === "stack" ? "Stack: Last In, First Out (LIFO)" : "Queue: First In, First Out (FIFO)");
    setActiveIdx(null);
    setIsRunning(false);
  };

  // Determine element colors
  const getItemStyle = (idx: number) => {
    const isTop   = mode === "stack" ? idx === items.length - 1 : idx === 0;
    const isRear  = idx === items.length - 1 && mode === "queue";
    if (idx === activeIdx) return "bg-yellow-400 border-yellow-300 text-black shadow-[0_0_18px_rgba(250,204,21,0.6)] scale-105 z-10";
    if (isTop)             return "bg-emerald-500/80 border-emerald-400/60 text-white shadow-[0_0_12px_rgba(52,211,153,0.3)]";
    if (isRear)            return "bg-violet-500/70 border-violet-400/60 text-white";
    return "bg-blue-500/50 border-blue-400/30 text-white";
  };

  const fillPct = (items.length / MAX_SIZE) * 100;
  const fillColor = fillPct >= 100 ? "bg-red-500" : fillPct >= 75 ? "bg-yellow-500" : "bg-emerald-500";

  return (
    <div className="card flex flex-col" style={{ padding: "var(--space-xl)", gap: "var(--space-lg)" }}>
      {/* Mode Toggle */}
      <div className="flex items-center justify-between flex-wrap gap-4 pb-4 border-b border-[var(--border)]">
        <div className="flex bg-[var(--bg-tertiary)] p-1 rounded-xl border border-[var(--border)]">
          {(["stack", "queue"] as const).map(m => (
            <button key={m} onClick={() => switchMode(m)} disabled={isRunning}
              className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all capitalize ${
                mode === m ? "bg-[var(--accent-blue)] text-white shadow-sm" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}>
              {m === "stack" ? "⬆ Stack (LIFO)" : "➡ Queue (FIFO)"}
            </button>
          ))}
        </div>

        {/* Capacity bar */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-[var(--text-muted)]">Capacity</span>
          <div className="w-32 h-2 bg-[var(--bg-tertiary)] rounded-full border border-[var(--border)] overflow-hidden">
            <motion.div className={`h-full rounded-full transition-colors ${fillColor}`}
              animate={{ width: `${fillPct}%` }} transition={{ type: "spring", stiffness: 200 }} />
          </div>
          <span className="text-xs font-mono text-[var(--text-muted)]">{items.length}/{MAX_SIZE}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-3 items-center">
        <input type="number" value={inputVal} onChange={e => setInputVal(e.target.value)}
          placeholder="Value..."
          className="w-24 bg-[var(--bg-tertiary)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-blue)]" />
        <button onClick={push} disabled={isRunning || !inputVal}
          className="btn-primary h-10 px-4 text-sm bg-gradient-to-r from-emerald-600 to-emerald-700">
          {mode === "stack" ? <><ArrowUp className="w-4 h-4" /> Push</> : <><ArrowDown className="w-4 h-4" /> Enqueue</>}
        </button>
        <button onClick={pop} disabled={isRunning || items.length === 0}
          className="btn-secondary h-10 px-4 text-sm border-red-500/50 text-red-400 hover:bg-red-500/10">
          {mode === "stack" ? <><ArrowDown className="w-4 h-4" /> Pop</> : <><ArrowRight className="w-4 h-4" /> Dequeue</>}
        </button>
        <button onClick={peek} disabled={isRunning || items.length === 0}
          className="btn-secondary h-10 px-4 text-sm">
          <Eye className="w-4 h-4" /> Peek
        </button>
        <button onClick={clear} disabled={isRunning || items.length === 0}
          className="btn-secondary h-10 px-4 text-sm">
          <RotateCcw className="w-4 h-4" /> Clear
        </button>
      </div>

      {/* Message */}
      <AnimatePresence>
        {message && (
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="px-4 py-2.5 bg-[var(--bg-tertiary)] rounded-xl border border-[var(--border)] text-sm font-medium text-[var(--text-secondary)]">
            {message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Canvas */}
      <div className="w-full min-h-[320px] bg-[#080d1a] rounded-xl border border-white/5 shadow-inner p-6 flex flex-col items-center justify-center gap-3 relative">
        {mode === "stack" ? (
          <>
            <div className="w-full flex justify-center mb-2">
              <span className="text-xs font-bold text-yellow-400/70">↑ PUSH / POP (TOP)</span>
            </div>
            <div className="flex flex-col-reverse items-center gap-2 min-h-[220px] justify-start">
              <AnimatePresence mode="popLayout">
                {items.map((val, idx) => (
                  <motion.div key={`${idx}-${val}`} layout
                    initial={{ scale: 0, opacity: 0, y: -20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0, opacity: 0, y: -20 }}
                    transition={{ type: "spring", stiffness: 350, damping: 25 }}
                    className={`w-28 h-12 rounded-xl border-2 flex items-center justify-center font-mono font-bold text-xl transition-all duration-300 ${getItemStyle(idx)}`}>
                    {val}
                    {idx === items.length - 1 && (
                      <span className="ml-2 text-[10px] font-normal opacity-70">TOP</span>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
              {items.length === 0 && (
                <div className="text-slate-600 text-sm italic mt-8">Stack is empty</div>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="w-full flex justify-between px-4 mb-2">
              <span className="text-xs font-bold text-emerald-400/70">← DEQUEUE (FRONT)</span>
              <span className="text-xs font-bold text-violet-400/70">ENQUEUE (REAR) →</span>
            </div>
            <div className="flex flex-row items-center flex-wrap gap-2 min-h-[80px] justify-center">
              <AnimatePresence mode="popLayout">
                {items.map((val, idx) => (
                  <motion.div key={`${idx}-${val}`} layout
                    initial={{ scale: 0, opacity: 0, x: 40 }}
                    animate={{ scale: 1, opacity: 1, x: 0 }}
                    exit={{ scale: 0, opacity: 0, x: -40 }}
                    transition={{ type: "spring", stiffness: 350, damping: 25 }}
                    className={`w-16 h-16 rounded-xl border-2 flex flex-col items-center justify-center font-mono font-bold text-xl gap-0.5 transition-all duration-300 ${getItemStyle(idx)}`}>
                    {val}
                    <span className="text-[9px] font-normal opacity-60">
                      {idx === 0 ? "FRONT" : idx === items.length - 1 ? "REAR" : ""}
                    </span>
                  </motion.div>
                ))}
              </AnimatePresence>
              {items.length === 0 && (
                <div className="text-slate-600 text-sm italic">Queue is empty</div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-5 text-xs text-[var(--text-muted)]">
        {[
          { cls: "bg-blue-500/50 border-blue-400/30",    label: "Regular" },
          { cls: "bg-emerald-500/80 border-emerald-400/60", label: mode === "stack" ? "Top" : "Front" },
          { cls: "bg-violet-500/70 border-violet-400/60", label: "Rear (Queue)" },
          { cls: "bg-yellow-400 border-yellow-300",      label: "Active" },
        ].map(({ cls, label }) => (
          <div key={label} className="flex items-center gap-1.5">
            <span className={`w-4 h-4 rounded border-2 ${cls}`} />
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}
