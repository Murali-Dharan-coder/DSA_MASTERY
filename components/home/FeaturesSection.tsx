"use client";

import { motion } from "framer-motion";
import { Code2, PlayCircle, Map as MapIcon, Target } from "lucide-react";

const features = [
  {
    title: "Interactive Visualizations",
    description: "Watch algorithms come to life. Step-by-step animations for Arrays, Trees, Graphs, Sorting, and more.",
    icon: PlayCircle,
    color: "var(--accent-blue)",
    bg: "rgba(37,99,235,0.08)",
  },
  {
    title: "Java-First Approach",
    description: "No more language confusion. 100% of our solutions and explanations are written in clean, production-ready Java.",
    icon: Code2,
    color: "var(--accent-cyan)",
    bg: "rgba(8,145,178,0.08)",
  },
  {
    title: "Structured Roadmap",
    description: "From Big O basics to Advanced DP. Follow our curated 6-month roadmap to guarantee interview readiness.",
    icon: MapIcon,
    color: "var(--accent-purple)",
    bg: "rgba(124,58,237,0.08)",
  },
  {
    title: "Curated Problem Sheets",
    description: "Don't waste time on random questions. Practice hand-picked problems from LeetCode and Codeforces.",
    icon: Target,
    color: "var(--success)",
    bg: "rgba(22,163,74,0.08)",
  },
];

export function FeaturesSection() {
  return (
    <section style={{ padding: "var(--space-2xl) 0" }}>
      <div className="content-wrapper">

        {/* Section Header */}
        <div
          style={{
            textAlign: "center",
            marginBottom: "var(--space-xl)",
          }}
        >
          <span className="section-tag">Why DSA Mastery Hub</span>
          <h2
            style={{
              fontSize: "clamp(24px, 4vw, 36px)",
              fontWeight: 800,
              letterSpacing: "-0.03em",
              marginBottom: "var(--space-sm)",
              color: "var(--text-primary)",
            }}
          >
            Everything to master DSA
          </h2>
          <p
            style={{
              fontSize: 15,
              color: "var(--text-secondary)",
              maxWidth: 480,
              margin: "0 auto",
              lineHeight: 1.6,
            }}
          >
            Packed into one premium, focused learning experience.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid-2">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="card"
                style={{ padding: "var(--space-xl)" }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: "var(--radius-md)",
                    background: f.bg,
                    color: f.color,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: "var(--space-md)",
                  }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <h3
                  style={{
                    fontSize: 16,
                    fontWeight: 700,
                    marginBottom: "var(--space-sm)",
                    color: "var(--text-primary)",
                  }}
                >
                  {f.title}
                </h3>
                <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.6 }}>
                  {f.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
