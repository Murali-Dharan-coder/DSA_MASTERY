"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Play, RotateCcw, Shuffle } from "lucide-react";
import { useVisualizerShell } from "./VisualizerShell";
import { sleep, isAbortError, randomArray } from "@/lib/visualizer-utils";

type SortAlgo = "bubble" | "selection" | "insertion";
type ElemState = "default" | "comparing" | "swapping" | "sorted" | "min" | "key";

const ARRAY_SIZE = 30;

export const SORT_CODE_SNIPPETS: Record<string, string> = {
  "Bubble Sort": `public void bubbleSort(int[] arr) {
    int n = arr.length;
    for (int i = 0; i < n - 1; i++) {
        boolean swapped = false;
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                // swap arr[j] and arr[j+1]
                int temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp;
                swapped = true;
            }
        }
        if (!swapped) break; // already sorted
    }
}`,
  "Selection Sort": `public void selectionSort(int[] arr) {
    int n = arr.length;
    for (int i = 0; i < n - 1; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++) {
            if (arr[j] < arr[minIdx])
                minIdx = j;     // track minimum
        }
        // swap arr[minIdx] with arr[i]
        int temp = arr[minIdx];
        arr[minIdx] = arr[i];
        arr[i] = temp;
    }
}`,
  "Insertion Sort": `public void insertionSort(int[] arr) {
    int n = arr.length;
    for (int i = 1; i < n; i++) {
        int key = arr[i];  // element to insert
        int j = i - 1;
        // shift elements greater than key one right
        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j];
            j--;
        }
        arr[j + 1] = key;  // place key in correct position
    }
}`,
};

export const SORT_COMPLEXITY: Record<string, { time: string; space: string }> = {
  "Bubble Sort":    { time: "O(n²)", space: "O(1)" },
  "Selection Sort": { time: "O(n²)", space: "O(1)" },
  "Insertion Sort": { time: "O(n²)", space: "O(1)" },
};

const BAR_COLORS: Record<ElemState, string> = {
  default:   "bg-blue-500/70",
  comparing: "bg-yellow-400",
  swapping:  "bg-orange-500",
  sorted:    "bg-emerald-500",
  min:       "bg-red-500",
  key:       "bg-violet-400",
};

const ALGO_TABS: { id: SortAlgo; label: string }[] = [
  { id: "bubble",    label: "Bubble Sort"    },
  { id: "selection", label: "Selection Sort" },
  { id: "insertion", label: "Insertion Sort" },
];

export function SortingVisualizer() {
  const { speed, stepMode, setCurrentOp, showToast, waitForStep } = useVisualizerShell();

  const [array, setArray]     = useState<number[]>(() => randomArray(ARRAY_SIZE, 10, 250));
  const [states, setStates]   = useState<ElemState[]>(() => Array(ARRAY_SIZE).fill("default"));
  const [algo, setAlgo]       = useState<SortAlgo>("bubble");
  const [message, setMessage] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [comparisons, setComparisons] = useState(0);
  const [swaps, setSwaps]     = useState(0);

  const abortRef  = useRef<AbortController | null>(null);
  const arrayRef  = useRef(array);
  const statesRef = useRef(states);

  const resetArray = () => {
    abortRef.current?.abort();
    const arr = randomArray(ARRAY_SIZE, 10, 250);
    setArray(arr); arrayRef.current = arr;
    const st = Array(ARRAY_SIZE).fill("default") as ElemState[];
    setStates(st); statesRef.current = st;
    setMessage(""); setIsRunning(false);
    setComparisons(0); setSwaps(0);
  };

  const updateArr = (arr: number[], st: ElemState[]) => {
    setArray([...arr]); arrayRef.current = [...arr];
    setStates([...st]); statesRef.current = [...st];
  };

  const getOpName = () =>
    algo === "bubble" ? "Bubble Sort" : algo === "selection" ? "Selection Sort" : "Insertion Sort";

  const runSort = async () => {
    if (isRunning) { abortRef.current?.abort(); setIsRunning(false); return; }
    setCurrentOp(getOpName());
    setIsRunning(true);
    setComparisons(0); setSwaps(0);
    abortRef.current = new AbortController();
    const sig = abortRef.current.signal;

    const arr = [...array];
    const n = arr.length;
    let cmp = 0, sw = 0;

    try {
      if (algo === "bubble") {
        for (let i = 0; i < n - 1; i++) {
          let didSwap = false;
          for (let j = 0; j < n - i - 1; j++) {
            cmp++;
            setComparisons(cmp);
            // Highlight comparing
            const st: ElemState[] = arr.map((_, k) =>
              k === j || k === j + 1 ? "comparing" : k >= n - i ? "sorted" : "default"
            );
            updateArr(arr, st);
            setMessage(`Comparing arr[${j}]=${arr[j]} and arr[${j+1}]=${arr[j+1]}`);
            await sleep(speed, sig);
            await waitForStep();

            if (arr[j] > arr[j + 1]) {
              sw++;
              setSwaps(sw);
              [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
              const swSt: ElemState[] = arr.map((_, k) =>
                k === j || k === j + 1 ? "swapping" : k >= n - i ? "sorted" : "default"
              );
              updateArr(arr, swSt);
              setMessage(`Swapping! arr[${j}]↔arr[${j+1}]`);
              await sleep(speed / 2, sig);
              didSwap = true;
            }
          }
          const st: ElemState[] = arr.map((_, k) => k >= n - i - 1 ? "sorted" : "default");
          updateArr(arr, st);
          if (!didSwap) break; // early exit
        }
      }

      else if (algo === "selection") {
        const sortedBoundary: number[] = [];
        for (let i = 0; i < n - 1; i++) {
          let minIdx = i;
          const st: ElemState[] = arr.map((_, k) =>
            sortedBoundary.includes(k) ? "sorted" : k === i ? "min" : "default"
          );
          updateArr(arr, st);
          setMessage(`Finding minimum in range [${i}, ${n-1}]...`);
          await sleep(speed / 2, sig);

          for (let j = i + 1; j < n; j++) {
            cmp++;
            setComparisons(cmp);
            const cSt: ElemState[] = arr.map((_, k) =>
              sortedBoundary.includes(k) ? "sorted" :
              k === j ? "comparing" : k === minIdx ? "min" : "default"
            );
            updateArr(arr, cSt);
            setMessage(`arr[${j}]=${arr[j]} vs current min arr[${minIdx}]=${arr[minIdx]}`);
            await sleep(speed, sig);
            await waitForStep();

            if (arr[j] < arr[minIdx]) minIdx = j;
          }

          if (minIdx !== i) {
            sw++;
            setSwaps(sw);
            const swSt: ElemState[] = arr.map((_, k) =>
              k === i || k === minIdx ? "swapping" : sortedBoundary.includes(k) ? "sorted" : "default"
            );
            updateArr(arr, swSt);
            setMessage(`Swapping minimum arr[${minIdx}]=${arr[minIdx]} to position ${i}`);
            await sleep(speed, sig);
            [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
          }
          sortedBoundary.push(i);
          const afterSt: ElemState[] = arr.map((_, k) => sortedBoundary.includes(k) ? "sorted" : "default");
          updateArr(arr, afterSt);
          await sleep(speed / 4, sig);
        }
      }

      else if (algo === "insertion") {
        const sortedSt: ElemState[] = arr.map((_, k) => k === 0 ? "sorted" : "default");
        updateArr(arr, sortedSt);
        await sleep(speed / 2, sig);

        for (let i = 1; i < n; i++) {
          const key = arr[i];
          let j = i - 1;

          const kSt: ElemState[] = arr.map((_, k) =>
            k < i ? "sorted" : k === i ? "key" : "default"
          );
          updateArr(arr, kSt);
          setMessage(`Key = arr[${i}] = ${key}. Inserting into sorted section...`);
          await sleep(speed, sig);
          await waitForStep();

          while (j >= 0 && arr[j] > key) {
            cmp++;
            setComparisons(cmp);
            sw++;
            setSwaps(sw);
            arr[j + 1] = arr[j];
            const sSt: ElemState[] = arr.map((_, k) =>
              k === j || k === j + 1 ? "comparing" : k < i ? "sorted" : "default"
            );
            updateArr(arr, sSt);
            setMessage(`Shifting arr[${j}]=${arr[j+1]} right to make room for ${key}`);
            await sleep(speed, sig);
            j--;
          }
          arr[j + 1] = key;
          const finSt: ElemState[] = arr.map((_, k) => k <= i ? "sorted" : "default");
          updateArr(arr, finSt);
          setMessage(`Placed ${key} at index ${j + 1}`);
          await sleep(speed / 2, sig);
        }
      }

      // All sorted
      setArray([...arr]);
      setStates(Array(n).fill("sorted"));
      setMessage(`✓ ${getOpName()} complete! ${cmp} comparisons, ${sw} swaps.`);
    } catch (e) {
      if (!isAbortError(e)) throw e;
    } finally {
      setIsRunning(false);
    }
  };

  const maxVal = Math.max(...array, 1);

  return (
    <div className="card flex flex-col" style={{ padding: "var(--space-xl)", gap: "var(--space-lg)" }}>
      {/* Algorithm Tabs + Controls */}
      <div className="flex flex-wrap gap-4 items-center justify-between pb-4 border-b border-[var(--border)]">
        <div className="flex bg-[var(--bg-tertiary)] p-1 rounded-xl border border-[var(--border)]">
          {ALGO_TABS.map(a => (
            <button key={a.id} onClick={() => { if (!isRunning) { setAlgo(a.id); setMessage(""); } }}
              disabled={isRunning}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                algo === a.id ? "bg-[var(--accent-blue)] text-white" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}>
              {a.label}
            </button>
          ))}
        </div>

        <div className="flex gap-3">
          <button onClick={runSort}
            className={`btn-primary h-10 px-6 text-sm ${isRunning ? "from-red-600 to-red-700 bg-gradient-to-r" : "bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-indigo)]"}`}>
            {isRunning ? "⏹ Stop" : <><Play className="w-4 h-4" /> Sort</>}
          </button>
          <button onClick={resetArray} disabled={isRunning} className="btn-secondary h-10 px-4 text-sm">
            <Shuffle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="flex gap-6 text-sm">
        <div className="flex items-center gap-2">
          <span className="text-[var(--text-muted)] text-xs uppercase tracking-wide font-semibold">Comparisons:</span>
          <span className="font-mono font-bold text-yellow-400">{comparisons}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[var(--text-muted)] text-xs uppercase tracking-wide font-semibold">Swaps:</span>
          <span className="font-mono font-bold text-orange-400">{swaps}</span>
        </div>
        {message && (
          <div className="flex-1 text-xs text-[var(--text-secondary)] font-medium truncate self-center">
            {message}
          </div>
        )}
      </div>

      {/* Canvas */}
      <div className="h-[360px] w-full flex items-end justify-center gap-[2px] pb-5 px-2 bg-[#080d1a] rounded-xl border border-white/5 shadow-inner relative">
        {array.map((val, idx) => {
          const st = states[idx] ?? "default";
          const heightPct = Math.max((val / maxVal) * 95, 3);
          return (
            <div
              key={idx}
              className={`flex-1 max-w-[24px] rounded-t-[2px] transition-all duration-150 ${BAR_COLORS[st]} relative group`}
              style={{ height: `${heightPct}%` }}
            >
              <div className="absolute -top-7 left-1/2 -translate-x-1/2 text-[9px] text-white opacity-0 group-hover:opacity-100 bg-black/80 px-1 py-0.5 rounded whitespace-nowrap pointer-events-none">
                {val}
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-5 text-xs text-[var(--text-muted)]">
        {[
          { state: "default",   label: "Unsorted"   },
          { state: "comparing", label: "Comparing"  },
          { state: "swapping",  label: "Swapping"   },
          { state: "sorted",    label: "Sorted"     },
          { state: "min",       label: "Current Min (Selection)" },
          { state: "key",       label: "Key (Insertion)" },
        ].map(({ state, label }) => (
          <div key={state} className="flex items-center gap-1.5">
            <span className={`w-3 h-5 rounded-sm ${BAR_COLORS[state as ElemState]}`} />
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}
