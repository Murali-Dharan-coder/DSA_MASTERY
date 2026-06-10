"use client";

import React, { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, RotateCcw, Play } from "lucide-react";
import { useVisualizerShell } from "./VisualizerShell";
import { sleep, isAbortError } from "@/lib/visualizer-utils";

// ─── BST Data Model ───────────────────────────────────────────────────────────

interface BSTNode {
  val: number;
  left: number | null;
  right: number | null;
}

type BST = Map<number, BSTNode>;  // key = node value (unique in BST)

interface NodePos { val: number; x: number; y: number; level: number }

// Compute pixel-free positions (percent) for all nodes via in-order traversal
function computePositions(bst: BST, root: number | null): NodePos[] {
  if (root === null || bst.size === 0) return [];

  const positions: NodePos[] = [];
  let rank = 0;
  const totalNodes = bst.size;

  function inorder(val: number | null, level: number) {
    if (val === null) return;
    const node = bst.get(val)!;
    inorder(node.left, level + 1);
    positions.push({ val, x: 0, y: 0, level, rank } as NodePos & { rank: number });
    rank++;
    inorder(node.right, level + 1);
  }
  inorder(root, 0);

  // Map rank → x
  positions.forEach((p, i) => {
    (p as any).rank = i;
    p.x = totalNodes === 1 ? 50 : 8 + (i / (totalNodes - 1)) * 84;
    p.y = 12 + p.level * 22;
  });

  return positions;
}

function bstInsert(bst: BST, root: number | null, val: number): [BST, number | null, number[]] {
  const newBst = new Map(bst);
  const path: number[] = [];

  if (root === null) {
    newBst.set(val, { val, left: null, right: null });
    return [newBst, val, path];
  }

  let curr: number | null = root;
  let parent: number | null = null;
  let goLeft = false;

  while (curr !== null) {
    path.push(curr);
    const node: BSTNode = newBst.get(curr)!;
    if (val === curr) return [bst, root, path]; // duplicate — no insert
    if (val < curr) { parent = curr; curr = node.left; goLeft = true; }
    else            { parent = curr; curr = node.right; goLeft = false; }
  }

  newBst.set(val, { val, left: null, right: null });
  if (parent !== null) {
    const pNode = { ...newBst.get(parent)! };
    if (goLeft) pNode.left  = val;
    else        pNode.right = val;
    newBst.set(parent, pNode);
  }

  return [newBst, root, path];
}

function bstDelete(bst: BST, root: number | null, val: number): [BST, number | null] {
  const newBst = new Map(bst);

  function del(curr: number | null): number | null {
    if (curr === null) return null;
    const node: BSTNode = { ...newBst.get(curr)! };

    if (val < curr) { node.left  = del(node.left);  newBst.set(curr, node); return curr; }
    if (val > curr) { node.right = del(node.right); newBst.set(curr, node); return curr; }

    // Found
    if (node.left === null)  { newBst.delete(curr); return node.right; }
    if (node.right === null) { newBst.delete(curr); return node.left; }

    // Two children: find inorder successor (min of right subtree)
    let succ = node.right!;
    let succNode = newBst.get(succ)!;
    while (succNode.left !== null) { succ = succNode.left!; succNode = newBst.get(succ)!; }

    node.val   = succ;
    node.right = del(node.right);
    newBst.delete(curr);
    newBst.set(succ, node);
    return succ;
  }

  const newRoot = del(root);
  return [newBst, newRoot];
}

function bstTraversal(bst: BST, root: number | null, order: "inorder" | "preorder" | "postorder" | "levelorder"): number[] {
  const result: number[] = [];
  if (root === null) return result;

  if (order === "levelorder") {
    const queue: number[] = [root];
    while (queue.length > 0) {
      const curr = queue.shift()!;
      result.push(curr);
      const node = bst.get(curr)!;
      if (node.left  !== null) queue.push(node.left);
      if (node.right !== null) queue.push(node.right);
    }
    return result;
  }

  function dfs(val: number | null) {
    if (val === null) return;
    const node = bst.get(val)!;
    if (order === "preorder")  result.push(val);
    dfs(node.left);
    if (order === "inorder")   result.push(val);
    dfs(node.right);
    if (order === "postorder") result.push(val);
  }
  dfs(root);
  return result;
}

// ─── Code Snippets ─────────────────────────────────────────────────────────

export const TREE_CODE_SNIPPETS: Record<string, string> = {
  "BST Insert": `public void insert(int value) {
    root = insertRec(root, value);
}
private Node insertRec(Node node, int value) {
    if (node == null) return new Node(value);
    if (value < node.val)
        node.left = insertRec(node.left, value);
    else if (value > node.val)
        node.right = insertRec(node.right, value);
    // equal: duplicate, ignore
    return node;
}`,
  "BST Delete": `public void delete(int value) {
    root = deleteRec(root, value);
}
private Node deleteRec(Node node, int value) {
    if (node == null) return null;
    if (value < node.val)
        node.left = deleteRec(node.left, value);
    else if (value > node.val)
        node.right = deleteRec(node.right, value);
    else {
        if (node.left == null)  return node.right;
        if (node.right == null) return node.left;
        // Two children: inorder successor
        Node succ = minNode(node.right);
        node.val = succ.val;
        node.right = deleteRec(node.right, succ.val);
    }
    return node;
}`,
  "Inorder (LNR)": `public void inorder(Node node) {
    if (node == null) return;
    inorder(node.left);        // Left
    System.out.print(node.val + " ");  // Node
    inorder(node.right);       // Right
}`,
  "Preorder (NLR)": `public void preorder(Node node) {
    if (node == null) return;
    System.out.print(node.val + " ");  // Node
    preorder(node.left);       // Left
    preorder(node.right);      // Right
}`,
  "Postorder (LRN)": `public void postorder(Node node) {
    if (node == null) return;
    postorder(node.left);      // Left
    postorder(node.right);     // Right
    System.out.print(node.val + " ");  // Node
}`,
  "Level Order (BFS)": `public void levelOrder() {
    Queue<Node> queue = new LinkedList<>();
    queue.offer(root);
    while (!queue.isEmpty()) {
        Node curr = queue.poll();
        System.out.print(curr.val + " ");
        if (curr.left  != null) queue.offer(curr.left);
        if (curr.right != null) queue.offer(curr.right);
    }
}`,
};

export const TREE_COMPLEXITY: Record<string, { time: string; space: string }> = {
  "BST Insert":         { time: "O(h)", space: "O(h)" },
  "BST Delete":         { time: "O(h)", space: "O(h)" },
  "Inorder (LNR)":      { time: "O(n)", space: "O(h)" },
  "Preorder (NLR)":     { time: "O(n)", space: "O(h)" },
  "Postorder (LRN)":    { time: "O(n)", space: "O(h)" },
  "Level Order (BFS)":  { time: "O(n)", space: "O(n)" },
};

// ─── Default Tree ─────────────────────────────────────────────────────────

function buildDefault(): [BST, number | null] {
  let bst: BST = new Map();
  let root: number | null = null;
  for (const v of [50, 30, 70, 20, 40, 60, 80]) {
    [bst, root] = bstInsert(bst, root, v).slice(0, 2) as [BST, number | null];
  }
  return [bst, root];
}

const NODE_R = 22; // px radius

// ─── Component ───────────────────────────────────────────────────────────────

export function TreeVisualizer() {
  const { speed, setCurrentOp, showToast, waitForStep } = useVisualizerShell();

  const [defaultBst, defaultRoot] = buildDefault();
  const [bst, setBst]             = useState<BST>(defaultBst);
  const [root, setRoot]           = useState<number | null>(defaultRoot);
  const [activeNodes, setActiveNodes]   = useState<number[]>([]);
  const [visitedNodes, setVisitedNodes] = useState<number[]>([]);
  const [traversalOut, setTraversalOut] = useState<number[]>([]);
  const [inputVal, setInputVal]   = useState("");
  const [message, setMessage]     = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const positions = computePositions(bst, root);
  const posMap    = new Map(positions.map(p => [p.val, p]));

  const resetTree = () => {
    abortRef.current?.abort();
    const [db, dr] = buildDefault();
    setBst(db); setRoot(dr);
    setActiveNodes([]); setVisitedNodes([]); setTraversalOut([]);
    setMessage(""); setIsRunning(false);
  };

  const runOp = async (opName: string, fn: (sig: AbortSignal) => Promise<void>) => {
    setCurrentOp(opName);
    setIsRunning(true);
    abortRef.current = new AbortController();
    try { await fn(abortRef.current.signal); }
    catch (e) { if (!isAbortError(e)) throw e; }
    finally { setIsRunning(false); setActiveNodes([]); }
  };

  const handleInsert = () => {
    const val = parseInt(inputVal);
    if (isNaN(val)) { showToast("Enter a valid number", "error"); return; }
    if (bst.has(val)) { showToast(`${val} already exists in the tree (no duplicates in BST)`, "warning"); return; }
    if (bst.size >= 15) { showToast("Tree is full (max 15 nodes)", "error"); return; }

    runOp("BST Insert", async (sig) => {
      const [newBst, newRoot, path] = bstInsert(bst, root, val);
      setMessage(`Inserting ${val}: traversing path...`);

      // Animate path
      for (const pVal of path) {
        setActiveNodes([pVal]);
        await sleep(speed, sig);
        await waitForStep();
      }
      setActiveNodes([val]);
      setBst(newBst); setRoot(newRoot);
      setVisitedNodes([val]);
      setMessage(`✓ Inserted ${val} into BST`);
      await sleep(speed, sig);
      setVisitedNodes([]);
    });
    setInputVal("");
  };

  const handleDelete = () => {
    const val = parseInt(inputVal);
    if (isNaN(val)) { showToast("Enter a valid number", "error"); return; }
    if (!bst.has(val)) { showToast(`${val} not found in tree`, "warning"); return; }
    if (root === null) { showToast("Tree is empty!", "error"); return; }

    runOp("BST Delete", async (sig) => {
      setActiveNodes([val]);
      setMessage(`Deleting ${val} from BST...`);
      await sleep(speed, sig);
      await waitForStep();
      const [newBst, newRoot] = bstDelete(bst, root, val);
      setBst(newBst); setRoot(newRoot);
      setMessage(`✓ Deleted ${val} from BST`);
    });
    setInputVal("");
  };

  const runTraversal = (order: "inorder" | "preorder" | "postorder" | "levelorder") => {
    if (root === null) { showToast("Tree is empty!", "error"); return; }
    const labels: Record<string, string> = {
      inorder: "Inorder (LNR)", preorder: "Preorder (NLR)",
      postorder: "Postorder (LRN)", levelorder: "Level Order (BFS)"
    };
    runOp(labels[order], async (sig) => {
      setVisitedNodes([]); setTraversalOut([]);
      const sequence = bstTraversal(bst, root, order);
      const visited: number[] = [];
      setMessage(`Running ${labels[order]} traversal...`);

      for (const val of sequence) {
        setActiveNodes([val]);
        visited.push(val);
        setVisitedNodes([...visited]);
        setTraversalOut([...visited]);
        await sleep(speed, sig);
        await waitForStep();
      }
      setActiveNodes([]);
      setMessage(`✓ ${labels[order]}: [ ${sequence.join(" → ")} ]`);
    });
  };

  // Canvas SVG dimensions
  const W = 700, H = 320;
  const pctToX = (pct: number) => (pct / 100) * W;
  const pctToY = (pct: number) => (pct / 100) * H;

  const getNodeColor = (val: number) => {
    if (activeNodes.includes(val))  return { fill: "#FACC15", stroke: "#FDE68A", text: "#000" };
    if (visitedNodes.includes(val)) return { fill: "#10B981", stroke: "#34D399", text: "#fff" };
    return { fill: "#1E3A8A", stroke: "#3B82F6", text: "#BFDBFE" };
  };

  // Build edges from BST
  const edges: { x1: number; y1: number; x2: number; y2: number; active: boolean }[] = [];
  for (const [val, node] of bst) {
    const p = posMap.get(val);
    if (!p) continue;
    for (const child of [node.left, node.right]) {
      if (child !== null) {
        const cp = posMap.get(child);
        if (cp) {
          const active = activeNodes.includes(val) && activeNodes.includes(child);
          edges.push({ x1: pctToX(p.x), y1: pctToY(p.y), x2: pctToX(cp.x), y2: pctToY(cp.y), active });
        }
      }
    }
  }

  return (
    <div className="card flex flex-col" style={{ padding: "var(--space-xl)", gap: "var(--space-lg)" }}>
      {/* Controls */}
      <div className="flex flex-wrap gap-3 items-end pb-4 border-b border-[var(--border)]">
        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wide">Value</label>
          <input type="number" value={inputVal} onChange={e => setInputVal(e.target.value)}
            placeholder="e.g. 45"
            className="w-24 bg-[var(--bg-tertiary)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-blue)]" />
        </div>
        <button onClick={handleInsert} disabled={isRunning}
          className="btn-primary h-10 px-4 text-sm bg-gradient-to-r from-blue-600 to-blue-700">
          <Plus className="w-4 h-4" /> Insert
        </button>
        <button onClick={handleDelete} disabled={isRunning || root === null}
          className="btn-secondary h-10 px-4 text-sm border-red-500/50 text-red-400 hover:bg-red-500/10">
          <Trash2 className="w-4 h-4" /> Delete
        </button>
        <div className="w-px h-8 bg-[var(--border)]" />

        {(["inorder", "preorder", "postorder", "levelorder"] as const).map(t => {
          const labels = { inorder: "Inorder", preorder: "Preorder", postorder: "Postorder", levelorder: "Level Order" };
          const colors = { inorder: "from-emerald-600 to-emerald-700", preorder: "from-blue-600 to-blue-700", postorder: "from-violet-600 to-violet-700", levelorder: "from-orange-500 to-orange-600" };
          return (
            <button key={t} onClick={() => runTraversal(t)} disabled={isRunning}
              className={`btn-primary h-10 px-3 text-xs bg-gradient-to-r ${colors[t]}`}>
              <Play className="w-3.5 h-3.5" /> {labels[t]}
            </button>
          );
        })}

        <button onClick={resetTree} disabled={isRunning} className="btn-secondary h-10 px-4 text-sm ml-auto">
          <RotateCcw className="w-4 h-4" />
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

      {/* Canvas SVG */}
      <div className="w-full bg-[#080d1a] rounded-xl border border-white/5 shadow-inner overflow-x-auto">
        <svg width="100%" viewBox={`0 0 ${W} ${H}`} className="min-w-[400px]">
          {/* Edges */}
          {edges.map((e, i) => (
            <line key={i} x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2}
              stroke={e.active ? "rgba(250,204,21,0.7)" : "rgba(255,255,255,0.12)"}
              strokeWidth={e.active ? 2.5 : 1.5}
              className="transition-all duration-300" />
          ))}

          {/* Nodes */}
          {positions.map(p => {
            const col = getNodeColor(p.val);
            const cx = pctToX(p.x), cy = pctToY(p.y);
            return (
              <g key={p.val} className="transition-all duration-300">
                <circle cx={cx} cy={cy} r={NODE_R}
                  fill={col.fill} stroke={col.stroke} strokeWidth={2}
                  style={{ filter: activeNodes.includes(p.val) ? "drop-shadow(0 0 10px rgba(250,204,21,0.7))" : visitedNodes.includes(p.val) ? "drop-shadow(0 0 8px rgba(16,185,129,0.5))" : "none" }}
                  className="transition-all duration-300" />
                <text x={cx} y={cy + 5} textAnchor="middle" fill={col.text}
                  fontSize="13" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                  {p.val}
                </text>
              </g>
            );
          })}

          {bst.size === 0 && (
            <text x={W / 2} y={H / 2} textAnchor="middle" fill="rgba(100,116,139,0.8)" fontSize="14">
              Tree is empty — insert a value to begin
            </text>
          )}
        </svg>
      </div>

      {/* Traversal Output */}
      {traversalOut.length > 0 && (
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wide shrink-0">Output:</span>
          <div className="flex gap-1.5 flex-wrap">
            <AnimatePresence>
              {traversalOut.map((val, i) => (
                <motion.div key={i}
                  initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                  className="w-9 h-9 bg-emerald-500/20 border border-emerald-500/50 rounded-lg flex items-center justify-center text-emerald-400 font-mono text-xs font-bold">
                  {val}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-5 text-xs text-[var(--text-muted)]">
        {[
          { fill: "#1E3A8A", stroke: "#3B82F6", label: "Unvisited" },
          { fill: "#FACC15", stroke: "#FDE68A", label: "Active / Current" },
          { fill: "#10B981", stroke: "#34D399", label: "Visited / Found" },
        ].map(({ fill, stroke, label }) => (
          <div key={label} className="flex items-center gap-2">
            <svg width="14" height="14"><circle cx="7" cy="7" r="6" fill={fill} stroke={stroke} strokeWidth="1.5" /></svg>
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}
