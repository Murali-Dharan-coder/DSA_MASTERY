"use client";

import { useState } from "react";
import Link from "next/link";
import { useUserStore } from "@/lib/store";
import { striverSheet } from "@/lib/data/sheet";
import { corePatterns } from "@/lib/data/patterns";
import { CheckCircle2, Circle, Lock, PlayCircle, ExternalLink, Target } from "lucide-react";
import { motion } from "framer-motion";

export default function SheetPage() {
  const { solvedProblems, patternStats, markTopicComplete } = useUserStore(); // markTopicComplete is just a placeholder, actually we don't need it.
  const [activePattern, setActivePattern] = useState<string | null>(null);

  // Group problems by pattern
  const grouped = striverSheet.reduce((acc, prob) => {
    if (!acc[prob.patternSlug]) acc[prob.patternSlug] = [];
    acc[prob.patternSlug].push(prob);
    return acc;
  }, {} as Record<string, typeof striverSheet>);

  // Sort groups by order of the first problem
  const sortedPatterns = Object.keys(grouped).sort((a, b) => {
    return grouped[a][0].order - grouped[b][0].order;
  });

  const totalProblems = striverSheet.length;
  const solvedCount = striverSheet.filter(p => solvedProblems.includes(p.id)).length;
  const progressPct = Math.round((solvedCount / totalProblems) * 100) || 0;

  return (
    <div className="max-w-[var(--content-max-w)] mx-auto px-[var(--content-px)] py-[var(--space-2xl)]">
      {/* Header */}
      <div className="text-center mb-[var(--space-2xl)]">
        <span className="section-tag flex items-center gap-2 mx-auto justify-center w-fit mb-[var(--space-sm)]">
          <Target className="w-4 h-4" /> The 150 Core Patterns
        </span>
        <h1 className="text-4xl font-extrabold text-[var(--text-primary)] mb-4 tracking-tight">
          DSA <span className="text-[var(--accent-blue)]">Mastery Sheet</span>
        </h1>
        <p className="text-[var(--text-secondary)] max-w-2xl mx-auto leading-relaxed">
          The only 150 problems you need to solve to recognize any interview pattern. 
          Grouped by pattern, ordered by difficulty. Don't just solve—master the intuition.
        </p>
      </div>

      {/* Progress Bar */}
      <div className="card p-[var(--space-lg)] mb-[var(--space-xl)] flex flex-col sm:flex-row items-center gap-[var(--space-lg)] justify-between">
        <div className="w-full">
          <div className="flex justify-between items-end mb-2">
            <span className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wide">Overall Progress</span>
            <span className="text-2xl font-black text-[var(--accent-blue)]">{progressPct}%</span>
          </div>
          <div className="h-3 w-full bg-[var(--bg-tertiary)] rounded-full overflow-hidden border border-[var(--border)]">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="h-full bg-[var(--accent-blue)]"
            />
          </div>
          <p className="text-xs text-[var(--text-muted)] mt-2 font-medium">
            {solvedCount} of {totalProblems} core problems mastered
          </p>
        </div>
        <div className="shrink-0">
          <Link href="/patterns" className="btn-secondary h-10 px-5 text-sm">
            Study Patterns
          </Link>
        </div>
      </div>

      {/* Pattern Groups */}
      <div className="space-y-[var(--space-xl)]">
        {sortedPatterns.map((patternSlug, idx) => {
          const patternInfo = corePatterns[patternSlug];
          const problems = grouped[patternSlug].sort((a, b) => a.order - b.order);
          const solvedInPattern = problems.filter(p => solvedProblems.includes(p.id)).length;
          const isComplete = solvedInPattern === problems.length;
          
          const pStat = patternStats[patternSlug];
          const mastery = pStat ? pStat.accuracy : 0;

          let hasUnsolvedPrevious = false;

          return (
            <div key={patternSlug} className="card overflow-hidden">
              {/* Group Header */}
              <div 
                className="p-[var(--space-md)] sm:p-[var(--space-lg)] bg-[var(--bg-tertiary)] border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer hover:bg-[var(--bg-hover)] transition-colors"
                onClick={() => setActivePattern(activePattern === patternSlug ? null : patternSlug)}
              >
                <div>
                  <h2 className="text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
                    <span className="w-6 h-6 rounded-md bg-[var(--accent-blue)]/10 text-[var(--accent-blue)] flex items-center justify-center text-xs">
                      {idx + 1}
                    </span>
                    {patternInfo ? patternInfo.name : patternSlug}
                    {isComplete && <CheckCircle2 className="w-5 h-5 text-[var(--success)] ml-2" />}
                  </h2>
                  {patternInfo && (
                    <p className="text-sm text-[var(--text-secondary)] mt-1">{patternInfo.whenToUse}</p>
                  )}
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-semibold px-3 py-1 rounded-full bg-[var(--bg-secondary)] border border-[var(--border)] text-[var(--text-muted)] flex items-center gap-2">
                    {solvedInPattern} / {problems.length}
                    <span className="w-1 h-1 rounded-full bg-[var(--border-focus)] block"></span>
                    {mastery}% Mastery
                  </span>
                </div>
              </div>

              {/* Group Problems List */}
              {(activePattern === patternSlug || activePattern === null) && (
                <div className="divide-y divide-[var(--border)]">
                  {problems.map((prob) => {
                    const solved = solvedProblems.includes(prob.id);
                    
                    const isLocked = !solved && (prob.difficulty === 'Medium' || prob.difficulty === 'Tough') && (hasUnsolvedPrevious || mastery < 60);
                    
                    if (!solved) hasUnsolvedPrevious = true;

                    return (
                      <div 
                        key={prob.id} 
                        className={`px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                          isLocked 
                            ? "opacity-40 bg-[var(--bg-tertiary)]/50 pointer-events-none select-none" 
                            : "hover:bg-[var(--bg-hover)]/40"
                        }`}
                      >
                        
                        <div className="flex items-center gap-4">
                          <div className="shrink-0">
                            {solved 
                              ? <CheckCircle2 className="w-5 h-5 text-[var(--success)]" /> 
                              : isLocked
                                ? <Lock className="w-4 h-4 text-[var(--text-muted)]" />
                                : <Circle className="w-5 h-5 text-[var(--text-muted)]" />
                            }
                          </div>
                          <div>
                            <h3 className={`text-[14px] font-bold ${isLocked ? "text-[var(--text-muted)]" : "text-[var(--text-primary)]"}`}>
                              {prob.order}. {prob.title}
                            </h3>
                            <div className="flex items-center gap-2 mt-1">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-sm border ${
                                prob.difficulty === 'Easy' ? 'badge-green' :
                                prob.difficulty === 'Medium' ? 'badge-yellow' : 'badge-red'
                              }`} style={{ background: "transparent" }}>
                                {prob.difficulty}
                              </span>
                              <span className="text-[11px] text-[var(--text-muted)]">
                                {prob.platform}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 sm:w-48 justify-end">
                          {prob.isCore && (
                            <span className="text-[10px] font-bold text-[var(--accent-purple)] bg-[var(--accent-purple)]/5 px-2 py-1 rounded border border-[var(--accent-purple)]/10 whitespace-nowrap">
                              Core
                            </span>
                          )}
                          
                          {isLocked ? (
                            <div className="w-20 text-center text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider">
                              Locked
                            </div>
                          ) : (
                            <Link href={`/workspace?problem=${prob.id}`} className="btn-primary h-8 px-5 text-xs w-20 justify-center">
                              Solve
                            </Link>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
