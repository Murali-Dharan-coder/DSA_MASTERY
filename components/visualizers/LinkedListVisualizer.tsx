"use client";

import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, ArrowLeftRight, RotateCcw, Shuffle, Eye } from "lucide-react";
import { useVisualizerShell } from "./VisualizerShell";
import { sleep, isAbortError } from "@/lib/visualizer-utils";

interface LLNode { id: string; value: number }
type Op = "insertHead" | "insertTail" | "insertAt" | "deleteHead" | "deleteTail" | "deleteVal" | "traverse" | "reverse";

export const LL_CODE_SNIPPETS: Record<string, string> = {
  "Insert at Head": `public void insertHead(int value) {
    Node newNode = new Node(value);
    newNode.next = head;    // point to old head
    head = newNode;         // update head pointer
    size++;
}`,
  "Insert at Tail": `public void insertTail(int value) {
    Node newNode = new Node(value);
    if (head == null) { head = newNode; return; }
    Node curr = head;
    while (curr.next != null)   // traverse to last node
        curr = curr.next;
    curr.next = newNode;        // link last node to new
    size++;
}`,
  "Insert at Position": `public void insertAt(int pos, int value) {
    if (pos < 0 || pos > size)
        throw new IndexOutOfBoundsException();
    if (pos == 0) { insertHead(value); return; }
    Node curr = head;
    for (int i = 0; i < pos - 1; i++)
        curr = curr.next;       // traverse to pos-1
    Node newNode = new Node(value);
    newNode.next = curr.next;   // rewire pointers
    curr.next = newNode;
    size++;
}`,
  "Delete Head": `public int deleteHead() {
    if (head == null) throw new NoSuchElementException();
    int val = head.value;
    head = head.next;   // advance head pointer
    size--;
    return val;
}`,
  "Delete Tail": `public int deleteTail() {
    if (head == null) throw new NoSuchElementException();
    if (head.next == null) {
        int val = head.value;
        head = null; size--; return val;
    }
    Node curr = head;
    while (curr.next.next != null)
        curr = curr.next;       // stop at second-to-last
    int val = curr.next.value;
    curr.next = null;           // unlink last node
    size--;
    return val;
}`,
  "Delete by Value": `public boolean deleteByValue(int target) {
    if (head == null) return false;
    if (head.value == target) { head = head.next; size--; return true; }
    Node curr = head;
    while (curr.next != null) {
        if (curr.next.value == target) {
            curr.next = curr.next.next; // bypass node
            size--;
            return true;
        }
        curr = curr.next;
    }
    return false; // not found
}`,
  "Traverse": `public void traverse() {
    Node curr = head;
    while (curr != null) {
        System.out.print(curr.value + " -> ");
        curr = curr.next;
    }
    System.out.println("null");
}`,
  "Reverse": `public void reverse() {
    Node prev = null, curr = head, next = null;
    while (curr != null) {
        next = curr.next;   // save next
        curr.next = prev;   // reverse pointer
        prev = curr;        // advance prev
        curr = next;        // advance curr
    }
    head = prev;            // update head
}`,
};

export const LL_COMPLEXITY: Record<string, { time: string; space: string }> = {
  "Insert at Head":     { time: "O(1)", space: "O(1)" },
  "Insert at Tail":     { time: "O(n)", space: "O(1)" },
  "Insert at Position": { time: "O(n)", space: "O(1)" },
  "Delete Head":        { time: "O(1)", space: "O(1)" },
  "Delete Tail":        { time: "O(n)", space: "O(1)" },
  "Delete by Value":    { time: "O(n)", space: "O(1)" },
  "Traverse":           { time: "O(n)", space: "O(1)" },
  "Reverse":            { time: "O(n)", space: "O(1)" },
};

const genId = () => Math.random().toString(36).slice(2, 9);
const DEFAULT_NODES: LLNode[] = [
  { id: genId(), value: 10 },
  { id: genId(), value: 25 },
  { id: genId(), value: 40 },
  { id: genId(), value: 55 },
];

const OP_TABS: { id: Op; label: string; color: string }[] = [
  { id: "insertHead", label: "Insert Head", color: "blue"   },
  { id: "insertTail", label: "Insert Tail", color: "blue"   },
  { id: "insertAt",   label: "Insert at Pos", color: "blue" },
  { id: "deleteHead", label: "Delete Head", color: "red"    },
  { id: "deleteTail", label: "Delete Tail", color: "red"    },
  { id: "deleteVal",  label: "Delete Value", color: "red"   },
  { id: "traverse",   label: "Traverse", color: "green"     },
  { id: "reverse",    label: "Reverse", color: "purple"     },
];

export function LinkedListVisualizer() {
  const { speed, setCurrentOp, showToast, waitForStep } = useVisualizerShell();
  const [nodes, setNodes]             = useState<LLNode[]>([...DEFAULT_NODES]);
  const [activeId, setActiveId]       = useState<string | null>(null);
  const [highlightId, setHighlightId] = useState<string | null>(null); // green = found
  const [errorId, setErrorId]         = useState<string | null>(null);  // red = delete
  const [selectedOp, setSelectedOp]   = useState<Op>("insertHead");
  const [inputVal, setInputVal]       = useState("");
  const [inputPos, setInputPos]       = useState("");
  const [message, setMessage]         = useState("");
  const [isRunning, setIsRunning]     = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const stop = () => { abortRef.current?.abort(); setIsRunning(false); setActiveId(null); setErrorId(null); setHighlightId(null); };
  const reset = () => { stop(); setNodes([...DEFAULT_NODES]); setMessage(""); };

  const traverse = async (nds: LLNode[], signal: AbortSignal, onVisit?: (id: string, idx: number) => void) => {
    for (let i = 0; i < nds.length; i++) {
      setActiveId(nds[i].id);
      setMessage(`Visiting node ${i}: value = ${nds[i].value}`);
      await sleep(speed, signal);
      await waitForStep();
      onVisit?.(nds[i].id, i);
    }
    setActiveId(null);
  };

  const run = async (opName: string, fn: (signal: AbortSignal) => Promise<void>) => {
    setCurrentOp(opName);
    setIsRunning(true);
    abortRef.current = new AbortController();
    try { await fn(abortRef.current.signal); }
    catch (e) { if (!isAbortError(e)) throw e; }
    finally { setIsRunning(false); setActiveId(null); setErrorId(null); setHighlightId(null); }
  };

  const ops: Record<Op, () => void> = {
    insertHead: () => {
      const val = parseInt(inputVal);
      if (isNaN(val)) { showToast("Enter a valid value", "error"); return; }
      run("Insert at Head", async () => {
        const id = genId();
        setNodes(p => [{ id, value: val }, ...p]);
        setHighlightId(id);
        setMessage(`✓ Inserted ${val} at head`);
        await sleep(speed);
      });
    },
    insertTail: () => {
      const val = parseInt(inputVal);
      if (isNaN(val)) { showToast("Enter a valid value", "error"); return; }
      run("Insert at Tail", async (sig) => {
        const curr = [...nodes];
        await traverse(curr, sig);
        const id = genId();
        setNodes(p => [...p, { id, value: val }]);
        setHighlightId(id);
        setMessage(`✓ Inserted ${val} at tail`);
        await sleep(speed, sig);
      });
    },
    insertAt: () => {
      const val = parseInt(inputVal);
      const pos = parseInt(inputPos);
      if (isNaN(val)) { showToast("Enter a valid value", "error"); return; }
      if (isNaN(pos) || pos < 0 || pos > nodes.length) {
        showToast(`Position out of bounds! Valid: 0–${nodes.length}`, "error"); return;
      }
      run("Insert at Position", async (sig) => {
        const curr = [...nodes];
        for (let i = 0; i < pos; i++) {
          setActiveId(curr[i].id);
          setMessage(`Traversing to position ${pos}... at node ${i}`);
          await sleep(speed, sig);
          await waitForStep();
        }
        setActiveId(null);
        const id = genId();
        setNodes(p => { const n = [...p]; n.splice(pos, 0, { id, value: val }); return n; });
        setHighlightId(id);
        setMessage(`✓ Inserted ${val} at position ${pos}`);
        await sleep(speed, sig);
      });
    },
    deleteHead: () => {
      if (nodes.length === 0) { showToast("List is empty! Nothing to delete.", "error"); return; }
      run("Delete Head", async (sig) => {
        const deleted = nodes[0];
        setErrorId(deleted.id);
        setMessage(`Deleting head node: ${deleted.value}`);
        await sleep(speed, sig);
        setNodes(p => p.slice(1));
        setMessage(`✓ Deleted head (${deleted.value}). New head: ${nodes[1]?.value ?? "null"}`);
      });
    },
    deleteTail: () => {
      if (nodes.length === 0) { showToast("List is empty! Nothing to delete.", "error"); return; }
      run("Delete Tail", async (sig) => {
        const curr = [...nodes];
        for (let i = 0; i < curr.length - 1; i++) {
          setActiveId(curr[i].id);
          setMessage(`Traversing to second-last node... at node ${i}`);
          await sleep(speed, sig);
          await waitForStep();
        }
        const last = curr[curr.length - 1];
        setActiveId(null);
        setErrorId(last.id);
        setMessage(`Deleting tail: ${last.value}`);
        await sleep(speed, sig);
        setNodes(p => p.slice(0, -1));
        setMessage(`✓ Deleted tail (${last.value})`);
      });
    },
    deleteVal: () => {
      const val = parseInt(inputVal);
      if (isNaN(val)) { showToast("Enter a value to delete", "error"); return; }
      run("Delete by Value", async (sig) => {
        const curr = [...nodes];
        let found = false;
        for (let i = 0; i < curr.length; i++) {
          setActiveId(curr[i].id);
          setMessage(`Checking node ${i}: value = ${curr[i].value}`);
          await sleep(speed, sig);
          await waitForStep();
          if (curr[i].value === val) {
            setErrorId(curr[i].id);
            setActiveId(null);
            setMessage(`Found ${val} at position ${i}! Deleting...`);
            await sleep(speed, sig);
            setNodes(p => p.filter(n => n.id !== curr[i].id));
            setMessage(`✓ Deleted node with value ${val}`);
            found = true;
            break;
          }
        }
        if (!found) {
          setActiveId(null);
          showToast(`Value ${val} not found in list`, "warning");
          setMessage(`✗ Value ${val} not found`);
        }
      });
    },
    traverse: () => {
      if (nodes.length === 0) { showToast("List is empty!", "error"); return; }
      run("Traverse", async (sig) => {
        const curr = [...nodes];
        await traverse(curr, sig);
        setMessage(`✓ Traversal complete: ${curr.map(n => n.value).join(" → ")} → null`);
      });
    },
    reverse: () => {
      if (nodes.length <= 1) { showToast("Need at least 2 nodes to reverse", "info"); return; }
      run("Reverse", async (sig) => {
        const curr = [...nodes];
        for (let i = 0; i < curr.length; i++) {
          setActiveId(curr[i].id);
          setMessage(`Reversing pointer at node ${i}: ${curr[i].value}`);
          await sleep(speed / 1.5, sig);
          await waitForStep();
        }
        setActiveId(null);
        setNodes([...curr].reverse());
        setMessage(`✓ List reversed: ${[...curr].reverse().map(n => n.value).join(" → ")} → null`);
      });
    },
  };

  const handleRun = () => {
    if (isRunning) { stop(); return; }
    ops[selectedOp]?.();
  };

  const needsValue = !["deleteHead", "deleteTail", "traverse", "reverse"].includes(selectedOp);
  const needsPos   = selectedOp === "insertAt";

  const getNodeStyle = (id: string) => {
    if (id === errorId)     return "border-red-500 bg-red-500/20 shadow-[0_0_18px_rgba(239,68,68,0.5)] scale-105";
    if (id === highlightId) return "border-emerald-400 bg-emerald-500/20 shadow-[0_0_18px_rgba(52,211,153,0.5)] scale-105";
    if (id === activeId)    return "border-yellow-400 bg-yellow-400/20 shadow-[0_0_18px_rgba(250,204,21,0.5)] scale-110";
    return "border-blue-500/50 bg-blue-500/10";
  };

  return (
    <div className="card flex flex-col" style={{ padding: "var(--space-xl)", gap: "var(--space-lg)" }}>
      {/* Op Tabs */}
      <div className="flex flex-wrap gap-2">
        {OP_TABS.map(op => (
          <button
            key={op.id}
            onClick={() => { if (!isRunning) { setSelectedOp(op.id); setMessage(""); } }}
            disabled={isRunning}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              selectedOp === op.id
                ? "bg-[var(--accent-blue)] text-white border-[var(--accent-blue)]"
                : "border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--accent-blue)]/50"
            }`}
          >
            {op.label}
          </button>
        ))}
      </div>

      {/* Inputs + Controls */}
      <div className="flex flex-wrap gap-3 items-end pb-4 border-b border-[var(--border)]">
        {needsValue && (
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wide">Value</label>
            <input type="number" value={inputVal} onChange={e => setInputVal(e.target.value)}
              placeholder="e.g. 42"
              className="w-24 bg-[var(--bg-tertiary)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-blue)]" />
          </div>
        )}
        {needsPos && (
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wide">Position</label>
            <input type="number" value={inputPos} onChange={e => setInputPos(e.target.value)}
              placeholder={`0–${nodes.length}`}
              className="w-24 bg-[var(--bg-tertiary)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-blue)]" />
          </div>
        )}
        <div className="flex gap-2">
          <button onClick={handleRun}
            className={`btn-primary h-10 px-5 text-sm ${isRunning ? "from-red-600 to-red-700 bg-gradient-to-r" : "bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-indigo)]"}`}>
            {isRunning ? "⏹ Stop" : "▶ Run"}
          </button>
          <button onClick={reset} disabled={isRunning} className="btn-secondary h-10 px-4 text-sm">
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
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
      <div className="min-h-[200px] w-full flex items-center justify-start p-6 bg-[#080d1a] rounded-xl border border-white/5 shadow-inner overflow-x-auto">
        <div className="flex items-center min-w-max gap-0">
          {/* HEAD label */}
          <div className="flex flex-col items-center mr-2">
            <span className="text-[10px] font-bold text-slate-500 mb-1">HEAD</span>
            <div className="w-12 h-0.5 bg-slate-600 relative">
              <div className="absolute -right-1 -top-1 w-0 h-0 border-t-[4px] border-t-transparent border-b-[4px] border-b-transparent border-l-[6px] border-l-slate-600" />
            </div>
          </div>

          <AnimatePresence mode="popLayout">
            {nodes.map((node, idx) => (
              <motion.div key={node.id} layout
                initial={{ opacity: 0, scale: 0.4, y: -20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.4, y: 20 }}
                transition={{ type: "spring", stiffness: 400, damping: 28 }}
                className="flex items-center"
              >
                {/* Node box */}
                <div className={`flex items-stretch h-14 rounded-xl overflow-hidden border-2 transition-all duration-300 ${getNodeStyle(node.id)}`}>
                  <div className={`flex items-center justify-center px-4 font-mono font-bold text-xl min-w-[56px] ${
                    node.id === activeId ? "text-yellow-900 bg-yellow-400" :
                    node.id === errorId  ? "text-red-100 bg-red-500/40" :
                    node.id === highlightId ? "text-emerald-100 bg-emerald-500/40" :
                    "text-blue-100 bg-blue-900/40"
                  }`}>
                    {node.value}
                  </div>
                  <div className="w-px bg-current opacity-20" />
                  <div className="flex flex-col items-center justify-center px-2 gap-0.5">
                    <span className="text-[9px] text-slate-500 font-mono">next</span>
                    <span className="text-[9px] text-slate-600 font-mono">→</span>
                  </div>
                </div>

                {/* Arrow or null */}
                {idx < nodes.length - 1 ? (
                  <div className="w-8 h-0.5 bg-slate-600 relative mx-1">
                    <div className="absolute -right-1 -top-1 w-0 h-0 border-t-[4px] border-t-transparent border-b-[4px] border-b-transparent border-l-[6px] border-l-slate-600" />
                  </div>
                ) : (
                  <div className="ml-2 px-3 py-1.5 border-2 border-dashed border-slate-700 rounded-lg text-slate-600 font-mono text-xs">
                    null
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {nodes.length === 0 && (
            <div className="px-4 py-2 border-2 border-dashed border-slate-700 rounded-lg text-slate-600 font-mono text-sm">
              null (empty list)
            </div>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-5 text-xs text-[var(--text-muted)]">
        {[
          { cls: "border-blue-500/50 bg-blue-500/10", label: "Default" },
          { cls: "border-yellow-400 bg-yellow-400/20", label: "Active / Traversing" },
          { cls: "border-emerald-400 bg-emerald-500/20", label: "Inserted / Found" },
          { cls: "border-red-500 bg-red-500/20", label: "Being Deleted" },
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
