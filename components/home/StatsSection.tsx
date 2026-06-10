"use client";

import { motion } from "framer-motion";
import { PlayCircle, BookOpen, Code2, Target } from "lucide-react";

// Real counts derived from the actual data
const stats = [
  { label: "Interactive Visualizers", value: "6",    icon: PlayCircle, color: "var(--accent-blue)",   bg: "rgba(37,99,235,0.08)"  },
  { label: "DSA Topics Covered",      value: "30+",  icon: BookOpen,   color: "var(--accent-cyan)",   bg: "rgba(8,145,178,0.08)"  },
  { label: "Curated Problems",         value: "100+", icon: Target,     color: "var(--accent-purple)", bg: "rgba(124,58,237,0.08)" },
  { label: "Java Code Examples",       value: "30+",  icon: Code2,      color: "var(--success)",       bg: "rgba(22,163,74,0.08)"  },
];

export function StatsSection() {
  return (
    <section style={{ padding: "var(--space-xl) 0" }}>
      <div className="content-wrapper">
        <div className="grid-4">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: i * 0.06 }}
                className="card"
                style={{ padding: "var(--space-lg)", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: "var(--space-xs)" }}
              >
                <div style={{ width: 40, height: 40, borderRadius: "var(--radius-md)", background: stat.bg, color: stat.color, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 4 }}>
                  <Icon className="w-5 h-5" />
                </div>
                <p style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-0.02em", color: "var(--text-primary)", lineHeight: 1 }}>{stat.value}</p>
                <p style={{ fontSize: 12, fontWeight: 500, color: "var(--text-secondary)", lineHeight: 1.3 }}>{stat.label}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
