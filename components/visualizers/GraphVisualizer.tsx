"use client";

import React, { useState, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { Plus, Trash2, RotateCcw, Play, Share2, Zap, Link, Unlink } from "lucide-react";
import { useVisualizerShell } from "./VisualizerShell";
import { sleep, isAbortError } from "@/lib/visualizer-utils";

interface GNode { id: number; label: string; x: number; y: number }
interface GEdge { from: number; to: number }

export const GRAPH_CODE_SNIPPETS: Record<string, string> = {
  "BFS": `public void bfs(int start) {
    boolean[] visited = new boolean[V];
    Queue<Integer> queue = new LinkedList<>();
    visited[start] = true;
    queue.offer(start);
    while (!queue.isEmpty()) {
        int curr = queue.poll();
        System.out.print(curr + " ");
        for (int neighbor : adj.get(curr)) {
            if (!visited[neighbor]) {
                visited[neighbor] = true;
                queue.offer(neighbor);
            }
        }
    }
}`,
  "DFS": `public void dfs(int start) {
    boolean[] visited = new boolean[V];
    dfsHelper(start, visited);
}
private void dfsHelper(int v, boolean[] visited) {
    visited[v] = true;
    System.out.print(v + " ");
    for (int neighbor : adj.get(v)) {
        if (!visited[neighbor])
            dfsHelper(neighbor, visited);
    }
}`,
  "Dijkstra": `public int[] dijkstra(int src) {
    int[] dist = new int[V];
    Arrays.fill(dist, Integer.MAX_VALUE);
    dist[src] = 0;
    PriorityQueue<int[]> pq = new PriorityQueue<>(
        Comparator.comparingInt(a -> a[1]));
    pq.offer(new int[]{src, 0});
    while (!pq.isEmpty()) {
        int[] curr = pq.poll();
        int u = curr[0];
        for (int[] edge : adj.get(u)) {
            int v = edge[0], w = edge[1];
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                pq.offer(new int[]{v, dist[v]});
            }
        }
    }
    return dist;
}`,
  "Add Node": `public void addVertex(int id) {
    adj.put(id, new ArrayList<>());
    V++;
}`,
  "Add Edge": `public void addEdge(int u, int v) {
    adj.get(u).add(v);
    adj.get(v).add(u); // undirected
}`,
  "Remove Node": `public void removeVertex(int id) {
    adj.remove(id);
    for (List<Integer> neighbors : adj.values())
        neighbors.remove(Integer.valueOf(id));
    V--;
}`,
};

export const GRAPH_COMPLEXITY: Record<string, { time: string; space: string }> = {
  "BFS":         { time: "O(V + E)", space: "O(V)" },
  "DFS":         { time: "O(V + E)", space: "O(V)" },
  "Dijkstra":    { time: "O((V+E) log V)", space: "O(V)" },
  "Add Node":    { time: "O(1)", space: "O(1)" },
  "Add Edge":    { time: "O(1)", space: "O(1)" },
  "Remove Node": { time: "O(V + E)", space: "O(1)" },
};

// Default graph
const DEFAULT_NODES: GNode[] = [
  { id: 0, label: "A", x: 50, y: 12 },
  { id: 1, label: "B", x: 20, y: 38 },
  { id: 2, label: "C", x: 80, y: 38 },
  { id: 3, label: "D", x: 10, y: 70 },
  { id: 4, label: "E", x: 40, y: 70 },
  { id: 5, label: "F", x: 88, y: 70 },
];
const DEFAULT_EDGES: GEdge[] = [
  { from: 0, to: 1 }, { from: 0, to: 2 },
  { from: 1, to: 2 }, { from: 1, to: 3 },
  { from: 1, to: 4 }, { from: 2, to: 4 },
  { from: 2, to: 5 }, { from: 4, to: 5 },
];

export function GraphVisualizer() {
  const { speed, setCurrentOp, showToast, waitForStep } = useVisualizerShell();

  const [nodes, setNodes]           = useState<GNode[]>(DEFAULT_NODES);
  const [edges, setEdges]           = useState<GEdge[]>(DEFAULT_EDGES);
  const [visitedNodes, setVisited]  = useState<number[]>([]);
  const [activeNode, setActiveNode] = useState<number | null>(null);
  const [activeEdge, setActiveEdge] = useState<[number, number] | null>(null);
  const [pathNodes, setPath]        = useState<number[]>([]);
  const [message, setMessage]       = useState("");
  const [isRunning, setIsRunning]   = useState(false);

  // Edit mode
  const [editMode, setEditMode]         = useState<"none" | "addEdge" | "removeNode">("none");
  const [edgeSrc, setEdgeSrc]           = useState<number | null>(null);
  const [newNodeLabel, setNewNodeLabel] = useState("");
  const nextId = useRef(nodes.length);

  const abortRef = useRef<AbortController | null>(null);

  const resetAll = () => {
    abortRef.current?.abort();
    setNodes(DEFAULT_NODES); setEdges(DEFAULT_EDGES);
    setVisited([]); setActiveNode(null); setActiveEdge(null); setPath([]);
    setMessage(""); setIsRunning(false); setEditMode("none"); setEdgeSrc(null);
    nextId.current = DEFAULT_NODES.length;
  };

  const clearViz = () => {
    setVisited([]); setActiveNode(null); setActiveEdge(null); setPath([]); setMessage("");
  };

  const getNeighbors = useCallback((id: number, edgeList: GEdge[]) =>
    edgeList.filter(e => e.from === id || e.to === id)
             .map(e => e.from === id ? e.to : e.from),
  []);

  const runOp = async (opName: string, fn: (sig: AbortSignal) => Promise<void>) => {
    setCurrentOp(opName);
    setIsRunning(true);
    abortRef.current = new AbortController();
    try { await fn(abortRef.current.signal); }
    catch (e) { if (!isAbortError(e)) throw e; }
    finally { setIsRunning(false); setActiveNode(null); setActiveEdge(null); }
  };

  // ── BFS ──
  const runBFS = () => {
    if (nodes.length === 0) { showToast("Graph is empty!", "error"); return; }
    runOp("BFS", async (sig) => {
      clearViz();
      const start = nodes[0].id;
      const queue = [start];
      const visited = new Set<number>([start]);
      const order: number[] = [];

      while (queue.length > 0) {
        const curr = queue.shift()!;
        setActiveNode(curr);
        order.push(curr);
        setVisited([...order]);
        setMessage(`BFS: visiting node ${nodes.find(n => n.id === curr)?.label}`);
        await sleep(speed, sig);
        await waitForStep();

        for (const nb of getNeighbors(curr, edges)) {
          if (!visited.has(nb)) {
            visited.add(nb);
            queue.push(nb);
            setActiveEdge([curr, nb]);
            await sleep(speed / 2, sig);
            setActiveEdge(null);
          }
        }
      }
      setActiveNode(null);
      setMessage(`✓ BFS complete: ${order.map(id => nodes.find(n => n.id === id)?.label).join(" → ")}`);
    });
  };

  // ── DFS ──
  const runDFS = () => {
    if (nodes.length === 0) { showToast("Graph is empty!", "error"); return; }
    runOp("DFS", async (sig) => {
      clearViz();
      const visited = new Set<number>();
      const order: number[] = [];

      const dfs = async (id: number) => {
        if (visited.has(id)) return;
        visited.add(id);
        order.push(id);
        setActiveNode(id);
        setVisited([...order]);
        setMessage(`DFS: visiting node ${nodes.find(n => n.id === id)?.label}`);
        await sleep(speed, sig);
        await waitForStep();

        for (const nb of getNeighbors(id, edges)) {
          if (!visited.has(nb)) {
            setActiveEdge([id, nb]);
            await sleep(speed / 2, sig);
            setActiveEdge(null);
            await dfs(nb);
          }
        }
      };

      await dfs(nodes[0].id);
      setActiveNode(null);
      setMessage(`✓ DFS complete: ${order.map(id => nodes.find(n => n.id === id)?.label).join(" → ")}`);
    });
  };

  // ── Dijkstra (unit weights) ──
  const runDijkstra = () => {
    if (nodes.length < 2) { showToast("Need at least 2 nodes", "error"); return; }
    runOp("Dijkstra", async (sig) => {
      clearViz();
      const src = nodes[0].id;
      const tgt = nodes[nodes.length - 1].id;
      const dist: Record<number, number> = {};
      const prev: Record<number, number | null> = {};
      nodes.forEach(n => { dist[n.id] = Infinity; prev[n.id] = null; });
      dist[src] = 0;
      const unvisited = new Set(nodes.map(n => n.id));

      while (unvisited.size > 0) {
        const curr = [...unvisited].reduce((a, b) => dist[a] < dist[b] ? a : b);
        if (dist[curr] === Infinity) break;
        unvisited.delete(curr);

        setActiveNode(curr);
        setMessage(`Dijkstra: processing node ${nodes.find(n => n.id === curr)?.label} (dist=${dist[curr]})`);
        await sleep(speed, sig);
        await waitForStep();

        if (curr === tgt) break;

        for (const nb of getNeighbors(curr, edges)) {
          const alt = dist[curr] + 1;
          if (alt < dist[nb]) {
            dist[nb] = alt; prev[nb] = curr;
            setActiveEdge([curr, nb]);
            await sleep(speed / 2, sig);
            setActiveEdge(null);
          }
        }
      }

      // Reconstruct path
      const path: number[] = [];
      let c: number | null = tgt;
      while (c !== null) { path.unshift(c); c = prev[c] ?? null; }
      setPath(path);
      setActiveNode(null);
      const srcLabel = nodes.find(n => n.id === src)?.label;
      const tgtLabel = nodes.find(n => n.id === tgt)?.label;
      setMessage(`✓ Shortest path ${srcLabel}→${tgtLabel}: ${path.map(id => nodes.find(n => n.id === id)?.label).join(" → ")} (dist=${dist[tgt]})`);
    });
  };

  // ── Edit: Add Node ──
  const handleAddNode = () => {
    const label = newNodeLabel.trim().toUpperCase() || String.fromCharCode(65 + nextId.current);
    if (nodes.some(n => n.label === label)) { showToast(`Node "${label}" already exists`, "warning"); return; }
    const id = nextId.current++;
    const angle = Math.random() * 2 * Math.PI;
    const r = 20 + Math.random() * 30;
    const x = clamp(50 + r * Math.cos(angle), 8, 92);
    const y = clamp(50 + r * Math.sin(angle), 10, 85);
    setCurrentOp("Add Node");
    setNodes(p => [...p, { id, label, x, y }]);
    setMessage(`✓ Added node "${label}"`);
    setNewNodeLabel("");
  };

  // ── Edit: Add Edge (two-click) ──
  const handleNodeClick = (id: number) => {
    if (isRunning) return;
    if (editMode === "addEdge") {
      if (edgeSrc === null) {
        setEdgeSrc(id);
        setMessage(`Select second node to connect to "${nodes.find(n => n.id === id)?.label}"`);
      } else {
        if (edgeSrc === id) { setEdgeSrc(null); return; }
        if (edges.some(e => (e.from === edgeSrc && e.to === id) || (e.from === id && e.to === edgeSrc))) {
          showToast("Edge already exists", "warning");
        } else {
          setEdges(p => [...p, { from: edgeSrc, to: id }]);
          setCurrentOp("Add Edge");
          setMessage(`✓ Added edge ${nodes.find(n => n.id === edgeSrc)?.label} — ${nodes.find(n => n.id === id)?.label}`);
        }
        setEdgeSrc(null);
      }
    } else if (editMode === "removeNode") {
      setCurrentOp("Remove Node");
      setNodes(p => p.filter(n => n.id !== id));
      setEdges(p => p.filter(e => e.from !== id && e.to !== id));
      setMessage(`✓ Removed node "${nodes.find(n => n.id === id)?.label}"`);
      setEditMode("none");
    }
  };

  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

  const getNodeColor = (id: number) => {
    if (id === activeNode)       return { fill: "#FACC15", stroke: "#FDE68A", text: "#000" };
    if (pathNodes.includes(id))  return { fill: "#10B981", stroke: "#34D399", text: "#fff" };
    if (visitedNodes.includes(id)) return { fill: "#3B82F6", stroke: "#60A5FA", text: "#fff" };
    if (id === edgeSrc)          return { fill: "#A855F7", stroke: "#C084FC", text: "#fff" };
    return { fill: "#1E3A8A", stroke: "#3B82F6", text: "#BFDBFE" };
  };

  const getEdgeColor = (e: GEdge) => {
    if (activeEdge && ((activeEdge[0] === e.from && activeEdge[1] === e.to) || (activeEdge[0] === e.to && activeEdge[1] === e.from)))
      return "rgba(250,204,21,0.8)";
    if (pathNodes.length > 1) {
      for (let i = 0; i < pathNodes.length - 1; i++) {
        if ((pathNodes[i] === e.from && pathNodes[i+1] === e.to) || (pathNodes[i] === e.to && pathNodes[i+1] === e.from))
          return "rgba(16,185,129,0.8)";
      }
    }
    return "rgba(255,255,255,0.12)";
  };

  const W = 700, H = 340;
  const px = (pct: number) => (pct / 100) * W;
  const py = (pct: number) => (pct / 100) * H;

  return (
    <div className="card flex flex-col" style={{ padding: "var(--space-xl)", gap: "var(--space-lg)" }}>
      {/* Controls */}
      <div className="flex flex-wrap gap-3 items-center pb-4 border-b border-[var(--border)]">
        {/* Traversals */}
        <button onClick={runBFS} disabled={isRunning}
          className="btn-primary h-10 px-4 text-sm bg-gradient-to-r from-blue-600 to-blue-700">
          <Share2 className="w-4 h-4" /> BFS
        </button>
        <button onClick={runDFS} disabled={isRunning}
          className="btn-primary h-10 px-4 text-sm bg-gradient-to-r from-emerald-600 to-emerald-700">
          <Share2 className="w-4 h-4" /> DFS
        </button>
        <button onClick={runDijkstra} disabled={isRunning}
          className="btn-primary h-10 px-4 text-sm bg-gradient-to-r from-orange-500 to-orange-600">
          <Zap className="w-4 h-4" /> Dijkstra
        </button>

        <div className="w-px h-6 bg-[var(--border)]" />

        {/* Edit controls */}
        <div className="flex items-center gap-2 bg-[var(--bg-tertiary)] px-2 py-1 rounded-lg border border-[var(--border)]">
          <input value={newNodeLabel} onChange={e => setNewNodeLabel(e.target.value.slice(0, 2).toUpperCase())}
            placeholder="Label" maxLength={2}
            className="w-16 bg-transparent outline-none text-sm text-[var(--text-primary)] font-mono" />
          <button onClick={handleAddNode} disabled={isRunning}
            className="px-2 py-1 rounded text-xs font-semibold bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition-colors">
            <Plus className="w-3.5 h-3.5 inline" /> Node
          </button>
        </div>

        <button onClick={() => { setEditMode(m => m === "addEdge" ? "none" : "addEdge"); setEdgeSrc(null); }} disabled={isRunning}
          className={`h-10 px-4 text-sm btn-secondary gap-2 ${editMode === "addEdge" ? "border-[var(--accent-blue)] text-[var(--accent-blue)] bg-blue-500/10" : ""}`}>
          <Link className="w-4 h-4" /> {editMode === "addEdge" ? (edgeSrc !== null ? "Pick 2nd node" : "Pick 1st node") : "Add Edge"}
        </button>

        <button onClick={() => setEditMode(m => m === "removeNode" ? "none" : "removeNode")} disabled={isRunning}
          className={`h-10 px-4 text-sm btn-secondary gap-2 ${editMode === "removeNode" ? "border-red-500/60 text-red-400 bg-red-500/10" : ""}`}>
          <Trash2 className="w-4 h-4" /> {editMode === "removeNode" ? "Click a node" : "Remove Node"}
        </button>

        <button onClick={resetAll} disabled={isRunning} className="btn-secondary h-10 px-4 text-sm ml-auto">
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Edit mode hint */}
      {editMode !== "none" && (
        <div className={`px-4 py-2 rounded-lg text-xs font-semibold border ${editMode === "addEdge" ? "border-blue-500/40 bg-blue-500/10 text-blue-400" : "border-red-500/40 bg-red-500/10 text-red-400"}`}>
          {editMode === "addEdge"
            ? edgeSrc !== null
              ? `Source: "${nodes.find(n => n.id === edgeSrc)?.label}" — now click the destination node`
              : "Click the source node on the graph below"
            : "Click a node on the graph to remove it"}
        </div>
      )}

      {/* Message */}
      {message && (
        <div className="px-4 py-2.5 bg-[var(--bg-tertiary)] rounded-xl border border-[var(--border)] text-sm font-medium text-[var(--text-secondary)]">
          {message}
        </div>
      )}

      {/* Canvas */}
      <div className="w-full bg-[#080d1a] rounded-xl border border-white/5 shadow-inner overflow-x-auto">
        <svg width="100%" viewBox={`0 0 ${W} ${H}`} className="min-w-[400px]"
          style={{ cursor: editMode !== "none" ? "crosshair" : "default" }}>
          {/* Edges */}
          {edges.map((e, i) => {
            const fn = nodes.find(n => n.id === e.from);
            const tn = nodes.find(n => n.id === e.to);
            if (!fn || !tn) return null;
            return (
              <line key={i}
                x1={px(fn.x)} y1={py(fn.y)} x2={px(tn.x)} y2={py(tn.y)}
                stroke={getEdgeColor(e)} strokeWidth={getEdgeColor(e) !== "rgba(255,255,255,0.12)" ? 2.5 : 1.5}
                className="transition-all duration-300" />
            );
          })}

          {/* Nodes */}
          {nodes.map(n => {
            const col = getNodeColor(n.id);
            const cx = px(n.x), cy = py(n.y);
            const isEdgeSrc = n.id === edgeSrc;
            return (
              <g key={n.id} onClick={() => handleNodeClick(n.id)}
                style={{ cursor: editMode !== "none" ? "pointer" : "default" }}>
                <circle cx={cx} cy={cy} r={22}
                  fill={col.fill} stroke={col.stroke} strokeWidth={isEdgeSrc ? 3 : 2}
                  style={{ filter: n.id === activeNode ? "drop-shadow(0 0 12px rgba(250,204,21,0.7))" : n.id === edgeSrc ? "drop-shadow(0 0 10px rgba(168,85,247,0.6))" : "none" }}
                  className="transition-all duration-300" />
                <text x={cx} y={cy + 5} textAnchor="middle" fill={col.text}
                  fontSize="13" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                  {n.label}
                </text>
                {editMode === "removeNode" && (
                  <text x={cx + 16} y={cy - 16} fill="#EF4444" fontSize="14" fontWeight="bold">×</text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Path display */}
      {pathNodes.length > 0 && (
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wide shrink-0">Path:</span>
          <div className="flex gap-1.5 flex-wrap">
            {pathNodes.map((id, i) => (
              <React.Fragment key={i}>
                <div className="px-3 h-8 bg-emerald-500/20 border border-emerald-500/50 rounded-lg flex items-center justify-center text-emerald-400 font-mono text-xs font-bold">
                  {nodes.find(n => n.id === id)?.label}
                </div>
                {i < pathNodes.length - 1 && <span className="text-slate-600 self-center">→</span>}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-5 text-xs text-[var(--text-muted)]">
        {[
          { fill: "#1E3A8A", stroke: "#3B82F6", label: "Unvisited" },
          { fill: "#FACC15", stroke: "#FDE68A", label: "Current" },
          { fill: "#3B82F6", stroke: "#60A5FA", label: "Visited" },
          { fill: "#10B981", stroke: "#34D399", label: "Shortest Path" },
          { fill: "#A855F7", stroke: "#C084FC", label: "Edge Source" },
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
