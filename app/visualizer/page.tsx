"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { PlayCircle, Database, GitBranch, Share2, Layers, AlignJustify, Hash, ArrowRight } from "lucide-react";

const visualizers = [
  {
    id: "arrays",
    title: "Array Operations",
    description: "Two Pointers, Sliding Window, Linear & Binary Search with animated array state.",
    icon: Database,
    color: "var(--accent-blue)",
    bg: "rgba(37,99,235,0.08)",
    href: "/visualizer/arrays",
  },
  {
    id: "linked-list",
    title: "Linked List",
    description: "Visualize node connections, pointer rewiring, reversal, and cycle detection.",
    icon: Share2,
    color: "var(--accent-cyan)",
    bg: "rgba(8,145,178,0.08)",
    href: "/visualizer/linked-list",
  },
  {
    id: "stack-queue",
    title: "Stack & Queue",
    description: "LIFO vs FIFO. Push, Pop, Enqueue, Dequeue with overflow/underflow handling.",
    icon: Layers,
    color: "var(--accent-purple)",
    bg: "rgba(124,58,237,0.08)",
    href: "/visualizer/stack-queue",
  },
  {
    id: "sorting",
    title: "Sorting Algorithms",
    description: "Bubble, Selection, and Insertion sort with real-time comparison counters.",
    icon: AlignJustify,
    color: "var(--danger)",
    bg: "rgba(220,38,38,0.08)",
    href: "/visualizer/sorting",
  },
  {
    id: "trees",
    title: "Trees (BST)",
    description: "Interactive Binary Search Tree with Inorder, Preorder, Postorder, Level-Order traversals.",
    icon: GitBranch,
    color: "var(--success)",
    bg: "rgba(22,163,74,0.08)",
    href: "/visualizer/trees",
  },
  {
    id: "graphs",
    title: "Graph Algorithms",
    description: "Build graphs interactively. Watch BFS, DFS, and Dijkstra animate in real time.",
    icon: Hash,
    color: "var(--warning)",
    bg: "rgba(217,119,6,0.08)",
    href: "/visualizer/graphs",
  },
];

export default function VisualizerHubPage() {
  return (
    <div
      style={{
        maxWidth: "var(--content-max-w)",
        margin: "0 auto",
        padding: "var(--space-xl) var(--content-px)",
      }}
    >
      {/* Header */}
      <div style={{ marginBottom: "var(--space-2xl)", textAlign: "center" }}>
        <span className="section-tag">
          <PlayCircle className="w-3.5 h-3.5" style={{ display: "inline", marginRight: 4 }} />
          Interactive Learning
        </span>
        <h1
          style={{
            fontSize: "clamp(24px, 4vw, 38px)",
            fontWeight: 800,
            letterSpacing: "-0.03em",
            marginBottom: "var(--space-sm)",
          }}
        >
          Algorithm <span className="gradient-text">Visualizer</span> Hub
        </h1>
        <p
          style={{
            fontSize: 15,
            color: "var(--text-secondary)",
            maxWidth: 480,
            margin: "0 auto",
            lineHeight: 1.6,
          }}
        >
          Stop memorizing. Watch algorithms animate step-by-step and understand how they work.
        </p>
      </div>

      {/* Visualizer grid — 3 columns */}
      <div className="grid-3">
        {visualizers.map((viz, i) => {
          const Icon = viz.icon;
          return (
            <motion.div
              key={viz.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: i * 0.06 }}
            >
              <Link
                href={viz.href}
                className="card-interactive"
                style={{
                  display: "block",
                  padding: "var(--space-xl)",
                  textDecoration: "none",
                  height: "100%",
                }}
              >
                {/* Icon */}
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: "var(--radius-md)",
                    background: viz.bg,
                    color: viz.color,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: "var(--space-md)",
                    flexShrink: 0,
                  }}
                >
                  <Icon className="w-5 h-5" />
                </div>

                <h3
                  style={{
                    fontSize: 15,
                    fontWeight: 700,
                    color: "var(--text-primary)",
                    marginBottom: "var(--space-xs)",
                  }}
                >
                  {viz.title}
                </h3>

                <p
                  style={{
                    fontSize: 13,
                    color: "var(--text-secondary)",
                    lineHeight: 1.6,
                    marginBottom: "var(--space-md)",
                  }}
                >
                  {viz.description}
                </p>

                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                    fontSize: 12,
                    fontWeight: 600,
                    color: viz.color,
                  }}
                >
                  Launch <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
