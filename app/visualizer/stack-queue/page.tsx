"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { VisualizerShell } from "@/components/visualizers/VisualizerShell";
import { SQ_CODE_SNIPPETS, SQ_COMPLEXITY } from "@/components/visualizers/StackQueueVisualizer";

const StackQueueVisualizer = dynamic(
  () => import("@/components/visualizers/StackQueueVisualizer").then(m => m.StackQueueVisualizer),
  { ssr: false }
);

export default function StackQueueVisualizerPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
      <Link href="/visualizer" className="inline-flex items-center text-sm font-medium text-[var(--text-muted)] hover:text-[var(--accent-blue)] mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Visualizers
      </Link>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">Stack & Queue Visualizer</h1>
        <p className="text-[var(--text-secondary)]">
          LIFO vs FIFO. Push, pop, enqueue, dequeue with overflow/underflow edge-case handling and capacity visualization.
        </p>
      </div>
      <VisualizerShell codeSnippets={SQ_CODE_SNIPPETS} complexityMap={SQ_COMPLEXITY}>
        <StackQueueVisualizer />
      </VisualizerShell>
    </div>
  );
}
