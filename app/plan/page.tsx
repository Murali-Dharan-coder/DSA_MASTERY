"use client";

import { motion } from "framer-motion";
import { Clock, CheckCircle2 } from "lucide-react";
import { Target } from "lucide-react";

const months = [
  {
    month: 1,
    title: "Arrays, Strings, Hashing",
    status: "in-progress",
    topics: ["Time Complexity", "Arrays", "Two Pointers", "Sliding Window", "Hashing"],
    target: "Solve 50 Easy, 20 Medium problems",
  },
  {
    month: 2,
    title: "Linked List, Stack, Queue, Recursion",
    status: "locked",
    topics: ["Singly Linked List", "Cycle Detection", "Stack basics", "Queue implementation", "Recursion Tree"],
    target: "Solve 30 Easy, 30 Medium problems",
  },
  {
    month: 3,
    title: "Trees, Heap, Binary Search",
    status: "locked",
    topics: ["Binary Tree", "BST", "Tree Traversals", "PriorityQueue", "Binary Search on Answer"],
    target: "Solve 20 Easy, 40 Medium, 5 Hard",
  },
  {
    month: 4,
    title: "Graphs, Greedy, Backtracking",
    status: "locked",
    topics: ["BFS / DFS", "Shortest Path", "Greedy choice", "Subsets / Permutations"],
    target: "Solve 10 Easy, 50 Medium, 10 Hard",
  },
  {
    month: 5,
    title: "Dynamic Programming Advanced",
    status: "locked",
    topics: ["Memoization", "Tabulation", "0/1 Knapsack", "LCS / LIS", "DP on Trees"],
    target: "Solve 40 Medium, 20 Hard problems",
  },
  {
    month: 6,
    title: "Contest Practice + Mock Interviews",
    status: "locked",
    topics: ["Codeforces Div 2/3", "LeetCode Weekly Contests", "System Design Basics", "Mock Interviews"],
    target: "Reach LeetCode Knight / CF Specialist",
  },
];

const statusColor = (s: string) =>
  s === "in-progress" ? "var(--accent-blue)" :
  s === "completed"   ? "var(--success)"     :
  "var(--card-border)";

export default function PlanPage() {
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
        <span className="section-tag">Curriculum</span>
        <h1
          style={{
            fontSize: "clamp(28px, 5vw, 44px)",
            fontWeight: 800,
            letterSpacing: "-0.03em",
            marginBottom: "var(--space-sm)",
          }}
        >
          <span className="gradient-text">6-Month</span> Zero to Hero Plan
        </h1>
        <p style={{ fontSize: 15, color: "var(--text-secondary)", maxWidth: 520, margin: "0 auto", lineHeight: 1.6 }}>
          The exact curriculum to go from writing your first "Hello World" in Java
          to cracking FAANG interviews.
        </p>
      </div>

      {/* Grid */}
      <div className="grid-3">
        {months.map((m, i) => (
          <motion.div
            key={m.month}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.07 }}
            className="card"
            style={{
              padding: "var(--space-lg)",
              borderTop: `3px solid ${statusColor(m.status)}`,
              opacity: m.status === "locked" ? 0.82 : 1,
              position: "relative",
            }}
          >
            {/* Status indicator */}
            <div style={{ position: "absolute", top: "var(--space-md)", right: "var(--space-md)" }}>
              {m.status === "in-progress" && (
                <span style={{ display: "flex", alignItems: "center" }}>
                  <span
                    style={{
                      display: "inline-block",
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      background: "var(--accent-blue)",
                      boxShadow: "0 0 0 3px rgba(37,99,235,0.2)",
                    }}
                  />
                </span>
              )}
              {m.status === "locked" && <Clock className="w-4 h-4" style={{ color: "var(--text-muted)" }} />}
              {m.status === "completed" && <CheckCircle2 className="w-4 h-4" style={{ color: "var(--success)" }} />}
            </div>

            {/* Month label */}
            <p
              style={{
                fontSize: 11,
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.07em",
                color: "var(--text-muted)",
                marginBottom: "var(--space-xs)",
              }}
            >
              Month {m.month}
            </p>

            {/* Title */}
            <h3
              style={{
                fontSize: 15,
                fontWeight: 700,
                color: "var(--text-primary)",
                marginBottom: "var(--space-md)",
                lineHeight: 1.35,
                minHeight: 42,
              }}
            >
              {m.title}
            </h3>

            {/* Topics */}
            <div style={{ marginBottom: "var(--space-md)" }}>
              <p style={{ fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)", marginBottom: "var(--space-xs)" }}>
                Key Topics
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-xs)" }}>
                {m.topics.map(t => (
                  <span
                    key={t}
                    style={{
                      fontSize: 12,
                      padding: "2px 8px",
                      borderRadius: "var(--radius-sm)",
                      background: "var(--bg-tertiary)",
                      border: "1px solid var(--card-border)",
                      color: "var(--text-secondary)",
                    }}
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Target */}
            <div style={{ borderTop: "1px solid var(--card-border)", paddingTop: "var(--space-md)" }}>
              <p
                style={{
                  fontSize: 13,
                  fontWeight: 500,
                  color: "var(--accent-blue)",
                  display: "flex",
                  alignItems: "center",
                  gap: "var(--space-xs)",
                }}
              >
                <Target className="w-3.5 h-3.5" /> {m.target}
              </p>
            </div>

            {m.status === "in-progress" && (
              <button
                className="btn-primary"
                style={{ width: "100%", marginTop: "var(--space-md)", justifyContent: "center", fontSize: 13, height: 36 }}
              >
                Continue Learning
              </button>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
