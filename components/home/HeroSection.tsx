"use client";

import Link from "next/link";
import { ArrowRight, PlayCircle, BookOpen, Code2 } from "lucide-react";
import { motion } from "framer-motion";

const pillars = [
  { icon: PlayCircle, label: "6 Interactive Visualizers", sub: "Watch algorithms animate step-by-step" },
  { icon: BookOpen,   label: "50+ DSA Topics",            sub: "Structured from basics to advanced" },
  { icon: Code2,      label: "Java-First Learning",       sub: "Every solution written in clean Java" },
];

export function HeroSection() {
  return (
    <section
      style={{
        paddingTop: "var(--space-3xl)",
        paddingBottom: "var(--space-2xl)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Ambient blobs — very subtle */}
      <div style={{ position: "absolute", top: 60, left: "8%", width: 320, height: 320, background: "var(--accent-blue)", borderRadius: "50%", filter: "blur(120px)", opacity: 0.06, pointerEvents: "none" }} />
      <div style={{ position: "absolute", top: 100, right: "6%", width: 260, height: 260, background: "var(--accent-indigo)", borderRadius: "50%", filter: "blur(100px)", opacity: 0.05, pointerEvents: "none" }} />

      <div className="content-wrapper" style={{ position: "relative", zIndex: 1 }}>
        <div style={{ maxWidth: 680, margin: "0 auto", textAlign: "center" }}>

          {/* Badge */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} style={{ display: "flex", justifyContent: "center", marginBottom: "var(--space-lg)" }}>
            <span className="section-tag">Java DSA — From Zero to Interview-Ready</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.38, delay: 0.06 }}
            style={{ fontSize: "clamp(32px, 5.5vw, 56px)", fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.1, marginBottom: "var(--space-lg)", color: "var(--text-primary)" }}
          >
            Master DSA in Java<br />
            <span className="gradient-text">Visually. Practically.</span>
          </motion.h1>

          {/* Subtext */}
          <motion.p
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.38, delay: 0.12 }}
            style={{ fontSize: 16, color: "var(--text-secondary)", lineHeight: 1.7, marginBottom: "var(--space-xl)", maxWidth: 520, marginLeft: "auto", marginRight: "auto" }}
          >
            Interactive visualizations, curated problem sheets, and a structured roadmap — everything you need to go from beginner to interview-ready.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.38, delay: 0.18 }}
            style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-sm)", justifyContent: "center", marginBottom: "var(--space-2xl)" }}
          >
            <Link href="/roadmap" className="btn-primary" style={{ height: 44, paddingLeft: 24, paddingRight: 24, fontSize: 14 }}>
              Start the Roadmap <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/visualizer" className="btn-secondary" style={{ height: 44, paddingLeft: 24, paddingRight: 24, fontSize: 14 }}>
              <PlayCircle className="w-4 h-4" /> Try Visualizers
            </Link>
          </motion.div>

          {/* Honest pillars — real product value */}
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 0.4 }}
            style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "var(--space-md)" }}
            className="hidden md:grid"
          >
            {pillars.map((p, i) => {
              const Icon = p.icon;
              return (
                <div
                  key={i}
                  style={{
                    padding: "var(--space-md)",
                    borderRadius: "var(--radius-lg)",
                    border: "1px solid var(--card-border)",
                    background: "var(--card-bg)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "var(--space-xs)",
                    textAlign: "center",
                  }}
                >
                  <Icon className="w-5 h-5" style={{ color: "var(--accent-blue)" }} />
                  <p style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)" }}>{p.label}</p>
                  <p style={{ fontSize: 11, color: "var(--text-muted)", lineHeight: 1.4 }}>{p.sub}</p>
                </div>
              );
            })}
          </motion.div>

        </div>
      </div>
    </section>
  );
}
