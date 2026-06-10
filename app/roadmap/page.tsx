"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

const stages = [
  {
    id: 1,
    title: "Foundations",
    description: "Master algorithms, math, complexity analysis, and recursion.",
    color: "var(--accent-blue)",
    bg: "rgba(37,99,235,0.08)",
    topics: [
      { name: "Time Complexity",          slug: "time-complexity"      },
      { name: "Space Complexity",         slug: "space-complexity"     },
      { name: "Big O / Omega / Theta",    slug: "asymptotic-notation"  },
      { name: "Recursion Basics",         slug: "recursion"            },
      { name: "Math for CP",              slug: "math"                 },
      { name: "Bit Manipulation",         slug: "bit-manipulation"     },
    ],
  },
  {
    id: 2,
    title: "Core Data Structures",
    description: "Learn the building blocks used in every interview.",
    color: "var(--accent-cyan)",
    bg: "rgba(8,145,178,0.08)",
    topics: [
      { name: "Arrays",       slug: "arrays"      },
      { name: "Strings",      slug: "strings"     },
      { name: "HashMap",      slug: "hashmap"     },
      { name: "HashSet",      slug: "hashset"     },
      { name: "Stack",        slug: "stack"       },
      { name: "Queue",        slug: "queue"       },
      { name: "Deque",        slug: "deque"       },
      { name: "Linked List",  slug: "linked-list" },
    ],
  },
  {
    id: 3,
    title: "Problem Solving Patterns",
    description: "Master reusable techniques for algorithm problems.",
    color: "var(--accent-purple)",
    bg: "rgba(124,58,237,0.08)",
    topics: [
      { name: "Two Pointer",    slug: "two-pointer"    },
      { name: "Sliding Window", slug: "sliding-window" },
      { name: "Prefix Sum",     slug: "prefix-sum"     },
      { name: "Binary Search",  slug: "binary-search"  },
      { name: "Sorting",        slug: "sorting"        },
      { name: "Greedy",         slug: "greedy"         },
    ],
  },
  {
    id: 4,
    title: "Trees & Graphs",
    description: "Conquer hierarchical and network-based data structures.",
    color: "var(--success)",
    bg: "rgba(22,163,74,0.08)",
    topics: [
      { name: "Binary Tree",       slug: "binary-tree"      },
      { name: "BST",               slug: "bst"              },
      { name: "Heap / PriorityQ",  slug: "heap"             },
      { name: "Trie",              slug: "trie"             },
      { name: "Graph Basics",      slug: "graph-basics"     },
      { name: "BFS",               slug: "bfs"              },
      { name: "DFS",               slug: "dfs"              },
      { name: "Topological Sort",  slug: "topological-sort" },
      { name: "DSU",               slug: "dsu"              },
    ],
  },
  {
    id: 5,
    title: "Advanced Algorithms",
    description: "Tackle the hardest problems asked at top companies.",
    color: "var(--danger)",
    bg: "rgba(220,38,38,0.08)",
    topics: [
      { name: "Dynamic Programming", slug: "dp"             },
      { name: "Backtracking",        slug: "backtracking"   },
      { name: "Segment Tree",        slug: "segment-tree"   },
      { name: "Fenwick Tree",        slug: "fenwick-tree"   },
      { name: "Shortest Path",       slug: "shortest-path"  },
      { name: "MST",                 slug: "mst"            },
      { name: "KMP",                 slug: "kmp"            },
      { name: "Rabin Karp",          slug: "rabin-karp"     },
    ],
  },
];

export default function RoadmapPage() {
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
        <span className="section-tag">Structured Curriculum</span>
        <h1
          style={{
            fontSize: "clamp(26px, 4vw, 40px)",
            fontWeight: 800,
            letterSpacing: "-0.03em",
            marginBottom: "var(--space-sm)",
          }}
        >
          DSA Mastery <span className="gradient-text">Roadmap</span>
        </h1>
        <p
          style={{
            fontSize: 15,
            color: "var(--text-secondary)",
            maxWidth: 520,
            margin: "0 auto",
            lineHeight: 1.6,
          }}
        >
          A step-by-step guide to mastering Data Structures & Algorithms in Java —
          from fundamentals to interview-ready.
        </p>
      </div>

      {/* Stages — clean vertical list */}
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-lg)" }}>
        {stages.map((stage, i) => (
          <motion.div
            key={stage.id}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.35, delay: i * 0.05 }}
            className="card"
            style={{ padding: "var(--space-xl)", overflow: "hidden", position: "relative" }}
          >
            {/* Left accent */}
            <div
              style={{
                position: "absolute",
                top: 0, left: 0, bottom: 0,
                width: 4,
                background: stage.color,
                borderRadius: "var(--radius-lg) 0 0 var(--radius-lg)",
              }}
            />

            <div style={{ paddingLeft: "var(--space-md)" }}>
              {/* Stage header */}
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "var(--space-md)",
                  marginBottom: "var(--space-md)",
                }}
              >
                {/* Step number */}
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: "var(--radius-md)",
                    background: stage.bg,
                    color: stage.color,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 16,
                    fontWeight: 800,
                    flexShrink: 0,
                  }}
                >
                  {stage.id}
                </div>

                <div style={{ flex: 1 }}>
                  <h2
                    style={{
                      fontSize: 17,
                      fontWeight: 700,
                      color: "var(--text-primary)",
                      marginBottom: 4,
                    }}
                  >
                    {stage.title}
                  </h2>
                  <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                    {stage.description}
                  </p>
                </div>

                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    padding: "3px 10px",
                    borderRadius: "var(--radius-full)",
                    background: stage.bg,
                    color: stage.color,
                    border: `1px solid ${stage.color}30`,
                    flexShrink: 0,
                  }}
                >
                  {stage.topics.length} topics
                </span>
              </div>

              {/* Topic chips */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-xs)" }}>
                {stage.topics.map((topic) => (
                  <Link
                    key={topic.slug}
                    href={`/topic/${topic.slug}`}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                      fontSize: 12,
                      fontWeight: 500,
                      padding: "4px 10px",
                      borderRadius: "var(--radius-sm)",
                      border: "1px solid var(--card-border)",
                      background: "var(--bg-tertiary)",
                      color: "var(--text-secondary)",
                      textDecoration: "none",
                      transition: "all 0.15s ease",
                    }}
                    onMouseEnter={e => {
                      (e.currentTarget as HTMLAnchorElement).style.borderColor = stage.color;
                      (e.currentTarget as HTMLAnchorElement).style.color = stage.color;
                      (e.currentTarget as HTMLAnchorElement).style.background = stage.bg;
                    }}
                    onMouseLeave={e => {
                      (e.currentTarget as HTMLAnchorElement).style.borderColor = "var(--card-border)";
                      (e.currentTarget as HTMLAnchorElement).style.color = "var(--text-secondary)";
                      (e.currentTarget as HTMLAnchorElement).style.background = "var(--bg-tertiary)";
                    }}
                  >
                    {topic.name}
                    <ChevronRight className="w-3 h-3" />
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
