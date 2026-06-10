"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { VisualizerShell } from "@/components/visualizers/VisualizerShell";
import { GRAPH_CODE_SNIPPETS, GRAPH_COMPLEXITY } from "@/components/visualizers/GraphVisualizer";

const GraphVisualizer = dynamic(
  () => import("@/components/visualizers/GraphVisualizer").then(m => m.GraphVisualizer),
  { ssr: false }
);

export default function GraphVisualizerPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
      <Link href="/visualizer" className="inline-flex items-center text-sm font-medium text-[var(--text-muted)] hover:text-[var(--accent-blue)] mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Visualizers
      </Link>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">Graph Algorithm Visualizer</h1>
        <p className="text-[var(--text-secondary)]">
          Add/remove nodes and edges interactively. Run BFS, DFS, and Dijkstra's shortest path with animated traversal.
        </p>
      </div>
      <VisualizerShell codeSnippets={GRAPH_CODE_SNIPPETS} complexityMap={GRAPH_COMPLEXITY}>
        <GraphVisualizer />
      </VisualizerShell>
    </div>
  );
}
