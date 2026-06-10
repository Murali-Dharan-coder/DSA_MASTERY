"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { VisualizerShell } from "@/components/visualizers/VisualizerShell";
import { SORT_CODE_SNIPPETS, SORT_COMPLEXITY } from "@/components/visualizers/SortingVisualizer";

const SortingVisualizer = dynamic(
  () => import("@/components/visualizers/SortingVisualizer").then(m => m.SortingVisualizer),
  { ssr: false }
);

export default function SortingVisualizerPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
      <Link href="/visualizer" className="inline-flex items-center text-sm font-medium text-[var(--text-muted)] hover:text-[var(--accent-blue)] mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Visualizers
      </Link>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">Sorting Algorithms Visualizer</h1>
        <p className="text-[var(--text-secondary)]">
          Watch Bubble, Selection, and Insertion sort come alive. Use Step Mode to advance one comparison at a time. Live comparisons and swap counters.
        </p>
      </div>
      <VisualizerShell codeSnippets={SORT_CODE_SNIPPETS} complexityMap={SORT_COMPLEXITY}>
        <SortingVisualizer />
      </VisualizerShell>
    </div>
  );
}
