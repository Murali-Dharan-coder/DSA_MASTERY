"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { VisualizerShell } from "@/components/visualizers/VisualizerShell";
import { ARRAY_CODE_SNIPPETS, ARRAY_COMPLEXITY } from "@/components/visualizers/ArraysVisualizer";

const ArraysVisualizer = dynamic(
  () => import("@/components/visualizers/ArraysVisualizer").then(m => m.ArraysVisualizer),
  { ssr: false }
);

export default function ArraysVisualizerPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
      <Link href="/visualizer" className="inline-flex items-center text-sm font-medium text-[var(--text-muted)] hover:text-[var(--accent-blue)] mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Visualizers
      </Link>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">Array Operations Visualizer</h1>
        <p className="text-[var(--text-secondary)]">
          Insert, delete, update elements and run searching algorithms with step-by-step animation.
        </p>
      </div>
      <VisualizerShell codeSnippets={ARRAY_CODE_SNIPPETS} complexityMap={ARRAY_COMPLEXITY}>
        <ArraysVisualizer />
      </VisualizerShell>
    </div>
  );
}
