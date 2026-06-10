"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { VisualizerShell } from "@/components/visualizers/VisualizerShell";
import { LL_CODE_SNIPPETS, LL_COMPLEXITY } from "@/components/visualizers/LinkedListVisualizer";

const LinkedListVisualizer = dynamic(
  () => import("@/components/visualizers/LinkedListVisualizer").then(m => m.LinkedListVisualizer),
  { ssr: false }
);

export default function LinkedListVisualizerPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
      <Link href="/visualizer" className="inline-flex items-center text-sm font-medium text-[var(--text-muted)] hover:text-[var(--accent-blue)] mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Visualizers
      </Link>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">Linked List Visualizer</h1>
        <p className="text-[var(--text-secondary)]">
          Insert at head, tail, or any position. Delete by value or position. Traverse and reverse with animated pointer rewiring.
        </p>
      </div>
      <VisualizerShell codeSnippets={LL_CODE_SNIPPETS} complexityMap={LL_COMPLEXITY}>
        <LinkedListVisualizer />
      </VisualizerShell>
    </div>
  );
}
