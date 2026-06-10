"use client";

import { JavaCodeBlock } from "@/components/topic/JavaCodeBlock";
import { ComplexityTable } from "@/components/topic/ComplexityTable";
import { allTopics } from "@/lib/data/topics";
import { ArrowLeft, BookOpen, AlertCircle, Lightbulb, Target, ExternalLink, PlayCircle, CheckCircle, Save, CheckCircle2, Circle } from "lucide-react";
import Link from "next/link";
import { useUserStore } from "@/lib/store";
import { useState, useEffect, use } from "react";

export default function TopicPage({ params }: { params: Promise<{ slug: string }> }) {
  const unwrappedParams = use(params);
  const slug = unwrappedParams.slug;
  const topic = allTopics[slug];
  
  const { 
    completedTopics, 
    markTopicComplete, 
    notes, 
    saveNote,
    solvedProblems,
    markProblemSolved,
    updateStreak,
    checkAchievements
  } = useUserStore();

  const [localNote, setLocalNote] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setLocalNote(notes[slug] || "");
    updateStreak();
  }, [notes, slug, updateStreak]);

  if (!topic) {
    const title = slug
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

    return (
      <div className="max-w-3xl mx-auto px-4 py-10 md:py-16">
        <Link href="/roadmap" className="inline-flex items-center text-sm font-medium text-[var(--text-muted)] hover:text-[var(--accent-blue)] mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Roadmap
        </Link>
        <div className="glass-card p-8 md:p-10 border-l-4 border-l-[var(--warning)]">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--warning)]/10 text-[var(--warning)] text-sm font-bold border border-[var(--warning)]/25 mb-5">
            <AlertCircle className="w-4 h-4" /> Coming Soon
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-[var(--text-primary)] mb-3">{title}</h1>
          <p className="text-[var(--text-secondary)] leading-relaxed mb-6">
            This roadmap node is available for navigation, but its full lesson, patterns, and problem set are still being prepared.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/roadmap" className="btn-secondary">Return to Roadmap</Link>
            <Link href="/problems" className="btn-primary">Practice Problems</Link>
          </div>
        </div>
      </div>
    );
  }

  const isCompleted = completedTopics.includes(slug);

  const handleComplete = () => {
    markTopicComplete(slug);
    checkAchievements();
  };

  const handleSaveNote = () => {
    saveNote(slug, localNote);
  };

  return (
    <div style={{ maxWidth: "var(--content-max-w)", margin: "0 auto", padding: "var(--space-xl) var(--content-px)" }}>
      <Link href="/roadmap" className="inline-flex items-center text-sm font-medium text-[var(--text-muted)] hover:text-[var(--accent-blue)] mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Roadmap
      </Link>

      {/* 1. Title + Metadata */}
      <div className="mb-8">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <div className="badge badge-blue">
            <BookOpen className="w-3.5 h-3.5 mr-1.5" /> {topic.category}
          </div>
          <div className={`badge ${
            topic.difficulty === 'Easy' ? 'badge-green' :
            topic.difficulty === 'Medium' ? 'badge-yellow' : 'badge-red'
          }`}>
            Difficulty: {topic.difficulty}
          </div>
        </div>
        
        <h1 className="page-title">{topic.title}</h1>
        
        {mounted && (
          <button 
            onClick={handleComplete}
            disabled={isCompleted}
            className={`btn-primary shadow-none h-10 px-6 ${isCompleted ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 opacity-90 cursor-default' : ''}`}
          >
            {isCompleted ? (
              <><CheckCircle className="w-4 h-4" /> Topic Completed</>
            ) : (
              <><CheckCircle className="w-4 h-4" /> Mark as Complete (+20 XP)</>
            )}
          </button>
        )}
      </div>

      {/* 2. Description */}
      <section className="section">
        <p className="text-[15px] text-[var(--text-secondary)] leading-relaxed mb-6">
          {topic.description}
        </p>
        <div className="card" style={{ background: "var(--bg-tertiary)", border: "none", boxShadow: "none" }}>
          <p className="text-[14px] leading-relaxed italic color-[var(--text-muted)]">
            "{topic.whatIsIt}"
          </p>
        </div>
      </section>

      {/* 3. Why / When to use */}
      <div className="grid-2 section">
        <div className="card">
          <h3 className="section-title" style={{ fontSize: 16, marginBottom: 8 }}>Why use it?</h3>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{topic.whyUseIt}</p>
        </div>
        <div className="card">
          <h3 className="section-title" style={{ fontSize: 16, marginBottom: 8 }}>When to use it?</h3>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{topic.whenToUseIt}</p>
        </div>
      </div>

      {/* 4. Base Implementation */}
      <section className="section">
        <h2 className="section-title flex items-center gap-2">
          <span className="w-7 h-7 rounded bg-[var(--accent-blue)]/10 text-[var(--accent-blue)] flex items-center justify-center text-xs font-bold">1</span>
          Base Implementation
        </h2>
        <JavaCodeBlock code={topic.baseCode} />
      </section>

      {/* 5. Patterns */}
      <section className="section">
        <h2 className="section-title flex items-center gap-2">
          <span className="w-7 h-7 rounded bg-[var(--accent-blue)]/10 text-[var(--accent-blue)] flex items-center justify-center text-xs font-bold">2</span>
          Common Patterns
        </h2>
        <div className="space-y-4">
          {topic.patterns.map((pattern, idx) => (
            <div key={idx} className="card p-0 overflow-hidden">
              <div className="px-5 py-3 border-b border-[var(--border)] bg-[var(--bg-primary)]">
                <h3 className="font-bold text-[15px]">{pattern.name}</h3>
                <p className="text-xs text-[var(--text-muted)] mt-1">{pattern.description}</p>
              </div>
              <JavaCodeBlock code={pattern.codeSnippet} />
            </div>
          ))}
        </div>
      </section>

      {/* 6. Problems */}
      <section className="section">
        <h2 className="section-title flex items-center gap-2">
          <span className="w-7 h-7 rounded bg-[var(--accent-blue)]/10 text-[var(--accent-blue)] flex items-center justify-center text-xs font-bold">3</span>
          Practice Problems
        </h2>
        <div className="grid gap-3">
          {topic.problems.map((problem, i) => {
            const isSolved = solvedProblems.includes(problem.name);
            return (
              <div key={i} className="card p-4 flex flex-col sm:flex-row sm:items-center justify-between hover:border-[var(--accent-blue)]/50 group transition-all gap-4">
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => {
                      markProblemSolved(problem.name, problem.difficulty);
                      checkAchievements();
                    }}
                    className="hover:scale-110 transition-transform"
                  >
                    {isSolved ? (
                      <CheckCircle2 className="w-5 h-5 text-[var(--success)]" />
                    ) : (
                      <Circle className="w-5 h-5 text-[var(--text-muted)] hover:text-[var(--success)] transition-colors" />
                    )}
                  </button>
                  <div className="flex flex-col">
                    <a href={problem.link} target="_blank" rel="noopener noreferrer" className="font-bold text-[14px] hover:text-[var(--accent-blue)] transition-colors flex items-center gap-2">
                      {problem.name} <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </a>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">{problem.platform}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <span className={`badge ${
                    problem.difficulty === 'Easy' ? 'badge-green' :
                    problem.difficulty === 'Medium' ? 'badge-yellow' : 'badge-red'
                  }`}>
                    {problem.difficulty}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Notes & Analysis (Secondary) */}
      <div className="divider" />
      
      <div className="grid-2 section">
        <section>
          <h3 className="section-title" style={{ fontSize: 16 }}>Complexity</h3>
          <ComplexityTable {...topic.complexity} />
        </section>
        
        <section>
          <h3 className="section-title" style={{ fontSize: 16 }}>Mistakes & Tips</h3>
          <div className="space-y-4">
            <div className="p-4 rounded-xl border border-[var(--danger)]/20 bg-red-500/5">
              <p className="text-xs font-bold text-[var(--danger)] uppercase mb-2">Common Mistakes</p>
              <ul className="space-y-2">
                {topic.commonMistakes.map((m, i) => <li key={i} className="text-xs text-[var(--text-secondary)]">• {m}</li>)}
              </ul>
            </div>
            <div className="p-4 rounded-xl border border-[var(--warning)]/20 bg-yellow-500/5">
              <p className="text-xs font-bold text-[var(--warning)] uppercase mb-2">Interview Tips</p>
              <ul className="space-y-2">
                {topic.interviewTips.map((t, i) => <li key={i} className="text-xs text-[var(--text-secondary)]">★ {t}</li>)}
              </ul>
            </div>
          </div>
        </section>
      </div>

      <section className="section">
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title" style={{ marginBottom: 0 }}>My Notes</h2>
          <button onClick={handleSaveNote} className="btn-secondary h-8 px-3 text-xs">Save</button>
        </div>
        <textarea
          value={localNote}
          onChange={(e) => setLocalNote(e.target.value)}
          placeholder={`Personal notes for ${topic.title}...`}
          className="w-full h-32 bg-[var(--bg-tertiary)] border border-[var(--border)] rounded-xl p-4 text-sm focus:outline-none focus:border-[var(--accent-blue)] resize-y"
        />
      </section>
    </div>
  );
}
