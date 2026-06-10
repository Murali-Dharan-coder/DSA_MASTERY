"use client";

import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Edit3, Search, RotateCcw, Shuffle, ArrowLeftRight, Layers } from "lucide-react";
import { useVisualizerShell } from "./VisualizerShell";
import { sleep, isAbortError, randomArray } from "@/lib/visualizer-utils";

const MAX_SIZE = 15;
const DEFAULT = [42, 15, 8, 67, 23, 91, 34, 55, 12, 78];

type State = "default" | "active" | "compared" | "found" | "error" | "sorted" | "inserted" | "shifting";
type Op = "insert" | "delete" | "update" | "linear" | "binary" | "twoptr" | "sliding";

export const ARRAY_CODE_SNIPPETS: Record<string, string> = {
  "Insert at Index": `public int[] insertAt(int[] arr, int index, int value) {
    if (index < 0 || index > arr.length)
        throw new IndexOutOfBoundsException("Index: " + index);
    int[] result = new int[arr.length + 1];
    for (int i = 0; i < index; i++)
        result[i] = arr[i];
    result[index] = value;            // place new element
    for (int i = index; i < arr.length; i++)
        result[i + 1] = arr[i];       // shift right
    return result;
}`,
  "Delete at Index": `public int[] deleteAt(int[] arr, int index) {
    if (index < 0 || index >= arr.length)
        throw new IndexOutOfBoundsException("Index: " + index);
    int[] result = new int[arr.length - 1];
    for (int i = 0, j = 0; i < arr.length; i++) {
        if (i != index) result[j++] = arr[i]; // skip deleted
    }
    return result;
}`,
  "Update at Index": `public void update(int[] arr, int index, int value) {
    if (index < 0 || index >= arr.length)
        throw new IndexOutOfBoundsException("Index: " + index);
    arr[index] = value;   // O(1) direct access
}`,
  "Linear Search": `public int linearSearch(int[] arr, int target) {
    for (int i = 0; i < arr.length; i++) {
        if (arr[i] == target) return i;  // found
    }
    return -1;  // not found
}`,
  "Binary Search": `public int binarySearch(int[] arr, int target) {
    // Array must be sorted first!
    int left = 0, right = arr.length - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (arr[mid] == target) return mid;
        else if (arr[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1;
}`,
  "Two Pointer": `public int[] twoSum(int[] sortedArr, int target) {
    int left = 0, right = sortedArr.length - 1;
    while (left < right) {
        int sum = sortedArr[left] + sortedArr[right];
        if (sum == target)
            return new int[]{left, right};
        else if (sum < target) left++;
        else right--;
    }
    return new int[]{};  // no pair found
}`,
  "Sliding Window": `public int maxWindowSum(int[] arr, int k) {
    int windowSum = 0, maxSum = 0;
    for (int i = 0; i < k; i++)
        windowSum += arr[i];
    maxSum = windowSum;
    for (int i = k; i < arr.length; i++) {
        windowSum += arr[i] - arr[i - k];
        maxSum = Math.max(maxSum, windowSum);
    }
    return maxSum;
}`,
};

export const ARRAY_COMPLEXITY: Record<string, { time: string; space: string }> = {
  "Insert at Index": { time: "O(n)", space: "O(n)" },
  "Delete at Index": { time: "O(n)", space: "O(n)" },
  "Update at Index": { time: "O(1)", space: "O(1)" },
  "Linear Search": { time: "O(n)", space: "O(1)" },
  "Binary Search": { time: "O(log n)", space: "O(1)" },
  "Two Pointer": { time: "O(n)", space: "O(1)" },
  "Sliding Window": { time: "O(n)", space: "O(1)" },
};

const BAR_COLORS: Record<State, string> = {
  default: "bg-blue-500/70 border-blue-400/40",
  active: "bg-yellow-400 border-yellow-300 shadow-[0_0_16px_rgba(250,204,21,0.6)]",
  compared: "bg-orange-400 border-orange-300",
  found: "bg-emerald-500 border-emerald-400 shadow-[0_0_16px_rgba(52,211,153,0.6)]",
  error: "bg-red-500 border-red-400 shadow-[0_0_16px_rgba(239,68,68,0.6)]",
  sorted: "bg-emerald-500/60 border-emerald-400/40",
  inserted: "bg-blue-400 border-blue-300 shadow-[0_0_16px_rgba(96,165,250,0.6)]",
  shifting: "bg-violet-400 border-violet-300",
};

const OP_TABS: { id: Op; label: string; icon: React.ReactNode; color: string }[] = [
  { id: "insert", label: "Insert", icon: <Plus className="w-3.5 h-3.5" />, color: "blue" },
  { id: "delete", label: "Delete", icon: <Trash2 className="w-3.5 h-3.5" />, color: "red" },
  { id: "update", label: "Update", icon: <Edit3 className="w-3.5 h-3.5" />, color: "yellow" },
  { id: "linear", label: "Linear Search", icon: <Search className="w-3.5 h-3.5" />, color: "cyan" },
  { id: "binary", label: "Binary Search", icon: <Search className="w-3.5 h-3.5" />, color: "purple" },
  { id: "twoptr", label: "Two Pointer", icon: <ArrowLeftRight className="w-3.5 h-3.5" />, color: "green" },
  { id: "sliding", label: "Sliding Window", icon: <Layers className="w-3.5 h-3.5" />, color: "orange" },
];

export function ArraysVisualizer() {
  const { speed, stepMode, setCurrentOp, showToast, waitForStep } = useVisualizerShell();

  const [array, setArray] = useState<number[]>([...DEFAULT]);
  const [states, setStates] = useState<State[]>(DEFAULT.map(() => "default"));
  const [selectedOp, setSelectedOp] = useState<Op>("insert");
  const [indexVal, setIndexVal] = useState("");
  const [newVal, setNewVal] = useState("");
  const [message, setMessage] = useState("");
  const [isRunning, setIsRunning] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  const reset = (arr?: number[]) => {
    abortRef.current?.abort();
    const a = arr ?? [...DEFAULT];
    setArray(a);
    setStates(a.map(() => "default"));
    setMessage("");
    setIsRunning(false);
    setCurrentOp("");
  };

  const genRandom = () => reset(randomArray(10, 5, 99));

  const setStateAt = (arr: number[], stMap: State[]) => {
    setArray([...arr]);
    setStates([...stMap]);
  };

  // ── INSERT ──
  const runInsert = async () => {
    const idx = parseInt(indexVal);
    const val = parseInt(newVal);
    if (isNaN(idx) || idx < 0 || idx > array.length) {
      showToast(`Index out of bounds! Valid range: 0–${array.length}`, "error"); return;
    }
    if (isNaN(val)) { showToast("Enter a valid value", "error"); return; }
    if (array.length >= MAX_SIZE) { showToast(`Array full! Max size is ${MAX_SIZE}`, "error"); return; }

    setCurrentOp("Insert at Index");
    setIsRunning(true);
    abortRef.current = new AbortController();
    const sig = abortRef.current.signal;
    const arr = [...array];
    const st: State[] = arr.map(() => "default");

    try {
      setMessage(`Shifting elements right from index ${idx}...`);
      // Highlight shifting elements
      for (let i = arr.length - 1; i >= idx; i--) {
        st[i] = "shifting";
        setStateAt(arr, st);
        await sleep(speed / 2, sig);
        await waitForStep();
      }
      // Insert
      arr.splice(idx, 0, val);
      const newSt: State[] = arr.map((_, i) => i === idx ? "inserted" : "default");
      setArray([...arr]);
      setStates(newSt);
      setMessage(`✓ Inserted ${val} at index ${idx}`);
      await sleep(speed, sig);
      setStates(arr.map(() => "default"));
    } catch (e) { if (!isAbortError(e)) throw e; }
    finally { setIsRunning(false); }
  };

  // ── DELETE ──
  const runDelete = async () => {
    const idx = parseInt(indexVal);
    if (array.length === 0) { showToast("Array is empty!", "error"); return; }
    if (isNaN(idx) || idx < 0 || idx >= array.length) {
      showToast(`Index out of bounds! Valid range: 0–${array.length - 1}`, "error"); return;
    }
    setCurrentOp("Delete at Index");
    setIsRunning(true);
    abortRef.current = new AbortController();
    const sig = abortRef.current.signal;
    const arr = [...array];
    const st: State[] = arr.map(() => "default");

    try {
      setMessage(`Highlighting element at index ${idx} for deletion...`);
      st[idx] = "error";
      setStateAt(arr, st);
      await sleep(speed, sig);
      await waitForStep();

      const deleted = arr[idx];
      arr.splice(idx, 1);
      setArray([...arr]);
      setStates(arr.map(() => "default"));
      setMessage(`✓ Deleted ${deleted} from index ${idx}`);
    } catch (e) { if (!isAbortError(e)) throw e; }
    finally { setIsRunning(false); }
  };

  // ── UPDATE ──
  const runUpdate = async () => {
    const idx = parseInt(indexVal);
    const val = parseInt(newVal);
    if (isNaN(idx) || idx < 0 || idx >= array.length) {
      showToast(`Index out of bounds! Valid range: 0–${array.length - 1}`, "error"); return;
    }
    if (isNaN(val)) { showToast("Enter a valid new value", "error"); return; }
    setCurrentOp("Update at Index");
    setIsRunning(true);
    abortRef.current = new AbortController();
    const sig = abortRef.current.signal;
    const arr = [...array];
    const st: State[] = arr.map(() => "default");

    try {
      setMessage(`Accessing index ${idx}...`);
      st[idx] = "active";
      setStateAt(arr, st);
      await sleep(speed, sig);
      await waitForStep();

      arr[idx] = val;
      st[idx] = "found";
      setStateAt(arr, st);
      setMessage(`✓ Updated index ${idx} → ${val}`);
      await sleep(speed, sig);
      setStates(arr.map(() => "default"));
    } catch (e) { if (!isAbortError(e)) throw e; }
    finally { setIsRunning(false); }
  };

  // ── LINEAR SEARCH ──
  const runLinear = async () => {
    const target = parseInt(newVal);
    if (isNaN(target)) { showToast("Enter a value to search", "error"); return; }
    if (array.length === 0) { showToast("Array is empty!", "error"); return; }
    setCurrentOp("Linear Search");
    setIsRunning(true);
    abortRef.current = new AbortController();
    const sig = abortRef.current.signal;
    const arr = [...array];
    const st: State[] = arr.map(() => "default");

    try {
      let found = false;
      for (let i = 0; i < arr.length; i++) {
        setMessage(`Checking index ${i}: arr[${i}] = ${arr[i]}`);
        st.fill("default");
        st[i] = "active";
        setStateAt(arr, st);
        await sleep(speed, sig);
        await waitForStep();

        if (arr[i] === target) {
          st[i] = "found";
          setStateAt(arr, st);
          setMessage(`✓ Found ${target} at index ${i}!`);
          found = true;
          break;
        }
        st[i] = "compared";
        setStateAt(arr, st);
      }
      if (!found) {
        showToast(`${target} not found in array`, "warning");
        setMessage(`✗ ${target} not found after scanning all ${arr.length} elements`);
      }
    } catch (e) { if (!isAbortError(e)) throw e; }
    finally { setIsRunning(false); }
  };

  // ── BINARY SEARCH ──
  const runBinary = async () => {
    const target = parseInt(newVal);
    if (isNaN(target)) { showToast("Enter a value to search", "error"); return; }
    setCurrentOp("Binary Search");
    setIsRunning(true);
    abortRef.current = new AbortController();
    const sig = abortRef.current.signal;

    // Sort first
    const arr = [...array].sort((a, b) => a - b);
    setArray(arr);
    setStates(arr.map(() => "sorted"));
    setMessage("Array sorted for binary search...");
    await sleep(speed, sig);

    const st: State[] = arr.map(() => "sorted");
    let left = 0, right = arr.length - 1, found = false;

    try {
      while (left <= right) {
        const mid = Math.floor((left + right) / 2);
        const newSt = arr.map((_, i) => {
          if (i === mid) return "active" as State;
          if (i < left || i > right) return "compared" as State;
          return "sorted" as State;
        });
        setStates(newSt);
        setMessage(`Left=${left}, Mid=${mid}, Right=${right} | arr[${mid}]=${arr[mid]}`);
        await sleep(speed, sig);
        await waitForStep();

        if (arr[mid] === target) {
          const fs: State[] = arr.map(() => "sorted");
          fs[mid] = "found";
          setStates(fs);
          setMessage(`✓ Found ${target} at index ${mid}!`);
          found = true;
          break;
        } else if (arr[mid] < target) {
          left = mid + 1;
        } else {
          right = mid - 1;
        }
      }
      if (!found) {
        showToast(`${target} not found`, "warning");
        setMessage(`✗ ${target} not found`);
        setStates(arr.map(() => "default"));
      }
    } catch (e) { if (!isAbortError(e)) throw e; }
    finally { setIsRunning(false); }
  };

  // ── TWO POINTER ──
  const runTwoPointer = async () => {
    const target = 100;
    setCurrentOp("Two Pointer");
    setIsRunning(true);
    abortRef.current = new AbortController();
    const sig = abortRef.current.signal;

    const arr = [...array].sort((a, b) => a - b);
    setArray(arr);
    setStates(arr.map(() => "default"));
    setMessage(`Finding pair that sums to ${target}...`);
    await sleep(speed / 2, sig);

    let left = 0, right = arr.length - 1, found = false;

    try {
      while (left < right) {
        const st: State[] = arr.map(() => "default");
        st[left] = "active";
        st[right] = "active";
        setStates(st);
        const sum = arr[left] + arr[right];
        setMessage(`arr[${left}]=${arr[left]} + arr[${right}]=${arr[right]} = ${sum} (target: ${target})`);
        await sleep(speed, sig);
        await waitForStep();

        if (sum === target) {
          const fs: State[] = arr.map(() => "default");
          fs[left] = "found"; fs[right] = "found";
          setStates(fs);
          setMessage(`✓ Pair found! [${arr[left]}, ${arr[right]}] = ${target}`);
          found = true;
          break;
        } else if (sum < target) {
          left++;
        } else {
          right--;
        }
      }
      if (!found) {
        showToast(`No pair sums to ${target}`, "info");
        setMessage(`✗ No pair found that sums to ${target}`);
        setStates(arr.map(() => "default"));
      }
    } catch (e) { if (!isAbortError(e)) throw e; }
    finally { setIsRunning(false); }
  };

  // ── SLIDING WINDOW ──
  const runSlidingWindow = async () => {
    const k = 4;
    setCurrentOp("Sliding Window");
    setIsRunning(true);
    abortRef.current = new AbortController();
    const sig = abortRef.current.signal;
    const arr = [...array];
    let maxSum = -Infinity, maxStart = 0;

    try {
      for (let i = 0; i <= arr.length - k; i++) {
        const st: State[] = arr.map((_, j) =>
          j >= i && j < i + k ? "active" : "default"
        );
        setStates(st);
        const windowSum = arr.slice(i, i + k).reduce((a, b) => a + b, 0);
        setMessage(`Window [${i}..${i + k - 1}]: sum = ${windowSum}`);
        await sleep(speed, sig);
        await waitForStep();

        if (windowSum > maxSum) { maxSum = windowSum; maxStart = i; }
      }
      const fs: State[] = arr.map((_, i) =>
        i >= maxStart && i < maxStart + k ? "found" : "default"
      );
      setStates(fs);
      setMessage(`✓ Max window sum = ${maxSum} at indices [${maxStart}..${maxStart + k - 1}]`);
    } catch (e) { if (!isAbortError(e)) throw e; }
    finally { setIsRunning(false); }
  };

  const handleRun = () => {
    if (isRunning) { abortRef.current?.abort(); setIsRunning(false); return; }
    switch (selectedOp) {
      case "insert": runInsert(); break;
      case "delete": runDelete(); break;
      case "update": runUpdate(); break;
      case "linear": runLinear(); break;
      case "binary": runBinary(); break;
      case "twoptr": runTwoPointer(); break;
      case "sliding": runSlidingWindow(); break;
    }
  };

  const needsIndex = ["insert", "delete", "update"].includes(selectedOp);
  const needsValue = ["insert", "update", "linear", "binary"].includes(selectedOp);
  const valueLabel = selectedOp === "linear" || selectedOp === "binary" ? "Search value" : "New value";

  const maxBarHeight = Math.max(...array, 1);

  return (
    <div className="card flex flex-col" style={{ padding: "var(--space-xl)", gap: "var(--space-lg)" }}>
      {/* Op Tabs */}
      <div className="flex flex-wrap gap-2">
        {OP_TABS.map(op => (
          <button
            key={op.id}
            onClick={() => { if (!isRunning) { setSelectedOp(op.id); setMessage(""); } }}
            disabled={isRunning}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${selectedOp === op.id
                ? "bg-[var(--accent-blue)] text-white border-[var(--accent-blue)] shadow-[0_0_12px_rgba(59,130,246,0.4)]"
                : "border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--accent-blue)]/50"
              }`}
          >
            {op.icon} {op.label}
          </button>
        ))}
      </div>

      {/* Inputs + Run */}
      <div className="flex flex-wrap gap-3 items-center pb-4 border-b border-[var(--border)]">
        {needsIndex && (
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wide">Index</label>
            <input
              type="number" value={indexVal} onChange={e => setIndexVal(e.target.value)}
              placeholder={`0–${array.length}`}
              className="w-24 bg-[var(--bg-tertiary)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-blue)] transition-colors"
            />
          </div>
        )}
        {needsValue && (
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wide">{valueLabel}</label>
            <input
              type="number" value={newVal} onChange={e => setNewVal(e.target.value)}
              placeholder="e.g. 42"
              className="w-28 bg-[var(--bg-tertiary)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-blue)] transition-colors"
            />
          </div>
        )}

        <div className="flex gap-2 mt-auto">
          <button
            onClick={handleRun}
            className={`btn-primary h-10 px-5 text-sm ${isRunning ? "bg-gradient-to-r from-red-600 to-red-700" : "bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-indigo)]"}`}
          >
            {isRunning ? "⏹ Stop" : "▶ Run"}
          </button>
          <button onClick={genRandom} disabled={isRunning} className="btn-secondary h-10 px-4 text-sm">
            <Shuffle className="w-4 h-4" />
          </button>
          <button onClick={() => reset()} disabled={isRunning} className="btn-secondary h-10 px-4 text-sm">
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Message */}
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="px-4 py-2.5 bg-[var(--bg-tertiary)] rounded-xl border border-[var(--border)] text-sm font-medium text-[var(--text-secondary)]"
          >
            {message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Canvas */}
      <div className="h-[280px] w-full flex items-end justify-center gap-[3px] px-4 pb-6 bg-[#080d1a] rounded-xl border border-white/5 shadow-inner relative">
        <AnimatePresence mode="popLayout">
          {array.map((val, idx) => {
            const st = states[idx] ?? "default";
            const heightPct = Math.max((val / maxBarHeight) * 90, 8);
            return (
              <motion.div
                key={`${idx}-${val}`}
                layout
                initial={{ scaleY: 0, opacity: 0 }}
                animate={{ scaleY: 1, opacity: 1 }}
                exit={{ scaleY: 0, opacity: 0 }}
                style={{ originY: "bottom" }}
                className="flex flex-col items-center flex-1 min-w-0 max-w-[52px]"
              >
                <span className="text-[10px] text-slate-400 mb-1 font-mono">{val}</span>
                <div
                  className={`w-full rounded-t-sm border-t border-x transition-all duration-300 ${BAR_COLORS[st]}`}
                  style={{ height: `${heightPct}%` }}
                />
                <span className="text-[9px] text-slate-600 mt-1 font-mono">{idx}</span>
              </motion.div>
            );
          })}
        </AnimatePresence>
        {array.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center text-slate-600 text-sm italic">
            Array is empty — generate a random one!
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-5 text-xs text-[var(--text-muted)]">
        {[
          { st: "default", label: "Default" },
          { st: "active", label: "Active / Mid" },
          { st: "compared", label: "Eliminated" },
          { st: "found", label: "Found / Result" },
          { st: "error", label: "Deleted" },
          { st: "shifting", label: "Shifting" },
          { st: "inserted", label: "Inserted" },
        ].map(({ st, label }) => (
          <div key={st} className="flex items-center gap-1.5">
            <span className={`w-3 h-3 rounded-sm border ${BAR_COLORS[st as State]}`} />
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}