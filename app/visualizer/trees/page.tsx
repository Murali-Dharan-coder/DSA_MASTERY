"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { VisualizerShell } from "@/components/visualizers/VisualizerShell";
import { TREE_CODE_SNIPPETS, TREE_COMPLEXITY } from "@/components/visualizers/TreeVisualizer";

const TreeVisualizer = dynamic(
  () => import("@/components/visualizers/TreeVisualizer").then(m => m.TreeVisualizer),
  { ssr: false }
);

export default function TreeVisualizerPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
      <Link href="/visualizer" className="inline-flex items-center text-sm font-medium text-[var(--text-muted)] hover:text-[var(--accent-blue)] mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Visualizers
      </Link>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">Binary Search Tree Visualizer</h1>
        <p className="text-[var(--text-secondary)]">
          Interactive BST with real insert and delete logic. Run all 4 traversals — Inorder, Preorder, Postorder, Level Order — with step-by-step animation.
        </p>
      </div>
      <VisualizerShell codeSnippets={TREE_CODE_SNIPPETS} complexityMap={TREE_COMPLEXITY}>
        <TreeVisualizer />
      </VisualizerShell>
    </div>
  );
}
