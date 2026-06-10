"use client";

import Link from "next/link";
import { corePatterns } from "@/lib/data/patterns";
import { BookOpen, AlertCircle, Clock, Lightbulb, ChevronRight, Target } from "lucide-react";
import { motion } from "framer-motion";

export default function PatternsHubPage() {
  const patterns = Object.values(corePatterns);

  return (
    <div className="max-w-[var(--content-max-w)] mx-auto px-[var(--content-px)] py-[var(--space-2xl)]">
      {/* Header */}
      <div className="text-center mb-[var(--space-2xl)]">
        <span className="section-tag flex items-center gap-2 mx-auto justify-center w-fit mb-[var(--space-sm)]">
          <Lightbulb className="w-4 h-4" /> The "How to Think" Guide
        </span>
        <h1 className="text-4xl font-extrabold text-[var(--text-primary)] mb-4 tracking-tight">
          Algorithm <span className="text-[var(--accent-purple)]">Patterns</span>
        </h1>
        <p className="text-[var(--text-secondary)] max-w-2xl mx-auto leading-relaxed">
          Stop memorizing solutions. Learn the underlying patterns that govern 90% of interview questions. 
          Master these, and you can solve problems you've never seen before.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-[var(--space-lg)]">
        {patterns.map((pattern, idx) => (
          <motion.div 
            key={pattern.slug}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: idx * 0.1 }}
            className="card flex flex-col"
          >
            {/* Header */}
            <div className="p-[var(--space-lg)] border-b border-[var(--border)] bg-[var(--bg-tertiary)] flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-[var(--text-primary)] mb-2 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-[var(--accent-purple)]/10 text-[var(--accent-purple)] flex items-center justify-center text-sm shrink-0">
                    {idx + 1}
                  </span>
                  {pattern.name}
                </h2>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-sm border ${
                    pattern.difficulty === 'Beginner' ? 'bg-green-500/10 text-[var(--success)] border-green-500/20' :
                    pattern.difficulty === 'Intermediate' ? 'bg-yellow-500/10 text-[var(--warning)] border-yellow-500/20' :
                    'bg-red-500/10 text-[var(--danger)] border-red-500/20'
                  }`}>
                    {pattern.difficulty}
                  </span>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="p-[var(--space-lg)] flex-1 flex flex-col gap-[var(--space-lg)]">
              
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2 flex items-center gap-2">
                  <Target className="w-4 h-4 text-[var(--accent-blue)]" /> When to Use
                </h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed bg-[var(--accent-blue)]/5 p-3 rounded-lg border border-[var(--accent-blue)]/10">
                  {pattern.whenToUse}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2 flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-[var(--warning)]" /> The Intuition
                </h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {pattern.intuition}
                </p>
              </div>

              <div className="mt-auto pt-[var(--space-md)]">
                <Link 
                  href={`/sheet?pattern=${pattern.slug}`} 
                  className="btn-secondary w-full justify-between h-10 px-4 text-sm"
                >
                  View Problems for this Pattern <ChevronRight className="w-4 h-4" />
                </Link>
              </div>

            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
