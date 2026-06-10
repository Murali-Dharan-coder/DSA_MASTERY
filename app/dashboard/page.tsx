"use client";

import { useUserStore } from "@/lib/store";
import { motion } from "framer-motion";
import { Trophy, Flame, Target, BookOpen, Star, Zap, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getNextProblem } from "@/lib/recommendation";
import { allTopics } from "@/lib/data/topics";
import { corePatterns } from "@/lib/data/patterns";

const LEVEL_THRESHOLDS = [0, 100, 300, 600, 1000, 2000];

const getLevelName = (l: number) => {
  const names = ["", "Beginner", "Solver", "Warrior", "Master", "Grandmaster"];
  return names[l] ?? "Grandmaster";
};

export default function DashboardPage() {
  const store = useUserStore();
  const { totalXP, level, streakDays, completedTopics, solvedProblems, achievements, patternStats, submissionHistory } = store;
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  if (!mounted) return null;

  const nextLevelXP     = LEVEL_THRESHOLDS[level] || LEVEL_THRESHOLDS.at(-1)!;
  const currentLevelXP  = LEVEL_THRESHOLDS[level - 1] || 0;
  const progressPercent = Math.min(100, ((totalXP - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100);

  let totalSolvedCount = 0;
  let totalAttemptCount = 0;
  Object.values(patternStats).forEach(s => {
    totalSolvedCount += s.solved;
    totalAttemptCount += s.attempted;
  });
  const globalAccuracy = totalAttemptCount > 0 ? Math.round((totalSolvedCount / totalAttemptCount) * 100) : 0;
  const avgAttempts = totalSolvedCount > 0 ? (totalAttemptCount / totalSolvedCount).toFixed(1) : "0.0";

  const recommended = getNextProblem(store);

  return (
    <div
      style={{
        maxWidth: "var(--content-max-w)",
        margin: "0 auto",
        padding: "var(--space-xl) var(--content-px)",
      }}
    >
      {/* Header */}
      <div style={{ marginBottom: "var(--space-xl)" }}>
        <h1 className="page-title">My Dashboard</h1>
        <p className="page-subtitle" style={{ marginBottom: 0 }}>
          Track your progress and build your daily coding habit.
        </p>
      </div>

      {/* ── XP + Streak row ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr auto",
          gap: "var(--space-lg)",
          marginBottom: "var(--space-lg)",
          alignItems: "stretch",
        }}
      >
        {/* XP Card */}
        <div className="card" style={{ padding: "var(--space-xl)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-lg)", marginBottom: "var(--space-lg)" }}>
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: "var(--radius-xl)",
                background: "linear-gradient(135deg, var(--accent-blue), var(--accent-purple))",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                boxShadow: "var(--shadow-blue)",
              }}
            >
              <span style={{ fontSize: 10, fontWeight: 700, color: "rgba(255,255,255,0.7)", textTransform: "uppercase", letterSpacing: "0.1em" }}>LVL</span>
              <span style={{ fontSize: 28, fontWeight: 900, color: "#fff", lineHeight: 1 }}>{level}</span>
            </div>
            <div>
              <h2 style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em", color: "var(--text-primary)" }}>
                {getLevelName(level)}
              </h2>
              <p style={{ fontSize: 13, color: "var(--text-muted)" }}>Keep solving to level up!</p>
            </div>
          </div>

          {/* Progress bar */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--space-sm)" }}>
              <span style={{ fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)" }}>
                Progress to Level {level + 1}
              </span>
              <span style={{ fontSize: 15, fontWeight: 700, color: "var(--accent-blue)" }}>
                {totalXP} <span style={{ fontSize: 12, fontWeight: 400, color: "var(--text-muted)" }}>/ {nextLevelXP} XP</span>
              </span>
            </div>
            <div className="progress-bar" style={{ height: 8 }}>
              <motion.div
                className="progress-fill"
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-xs)", marginTop: "var(--space-md)", fontSize: 13, color: "var(--text-secondary)" }}>
            <Zap className="w-3.5 h-3.5" style={{ color: "var(--warning)" }} />
            <span>
              Next: earn <strong style={{ color: "var(--text-primary)" }}>{nextLevelXP - totalXP} XP</strong> to reach {getLevelName(level + 1)}
            </span>
          </div>
        </div>

        {/* Streak Card */}
        <div
          className="card"
          style={{
            padding: "var(--space-xl)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            minWidth: 160,
          }}
        >
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: "var(--radius-lg)",
              background: "rgba(249,115,22,0.1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "var(--space-md)",
            }}
          >
            <Flame className="w-6 h-6" style={{ color: "#f97316" }} />
          </div>
          <p style={{ fontSize: 36, fontWeight: 900, lineHeight: 1, color: "var(--text-primary)", letterSpacing: "-0.03em" }}>
            {streakDays}
          </p>
          <p style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", color: "var(--text-secondary)", marginTop: 4 }}>
            Day Streak
          </p>
          <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: "var(--space-xs)" }}>
            Come back tomorrow!
          </p>
        </div>
      </div>

      {/* ── Stats row ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "var(--space-md)",
          marginBottom: "var(--space-xl)",
        }}
      >
        {[
          { icon: Target,   val: `${globalAccuracy}%`, label: "Global Accuracy",  color: "var(--accent-blue)",   bg: "rgba(37,99,235,0.08)"  },
          { icon: Zap,      val: avgAttempts,            label: "Avg Attempts",     color: "var(--warning)",       bg: "rgba(217,119,6,0.08)"  },
          { icon: Trophy,   val: solvedProblems.length,  label: "Problems Solved",  color: "var(--success)",       bg: "rgba(22,163,74,0.08)" },
        ].map(({ icon: Icon, val, label, color, bg }) => (
          <div key={label} className="card" style={{ padding: "var(--space-lg)", display: "flex", alignItems: "center", gap: "var(--space-md)" }}>
            <div style={{ width: 44, height: 44, borderRadius: "var(--radius-md)", background: bg, color, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <p style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-0.02em", color: "var(--text-primary)", lineHeight: 1 }}>{val}</p>
              <p style={{ fontSize: 12, fontWeight: 500, color: "var(--text-secondary)", marginTop: 2 }}>{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Bottom three-col ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: "var(--space-lg)",
        }}
      >
        {/* Recommended */}
        <section>
          <h2 className="section-title" style={{ display: "flex", alignItems: "center", gap: "var(--space-sm)" }}>
            <Zap className="w-4 h-4" style={{ color: "var(--warning)" }} /> Recommended Next
          </h2>
          {recommended ? (
            <div
              className="card"
              style={{
                padding: "var(--space-lg)",
                borderLeft: "3px solid var(--accent-blue)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "var(--space-sm)" }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)" }}>{recommended.title}</h3>
                <span className="badge badge-blue" style={{ flexShrink: 0, marginLeft: "var(--space-sm)" }}>{recommended.difficulty}</span>
              </div>
              <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5, marginBottom: "var(--space-md)", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                {corePatterns[recommended.patternSlug]?.whenToUse || "Practice this core pattern to improve your skills."}
              </p>
              <Link href={`/workspace?problem=${recommended.id}`} className="btn-secondary" style={{ height: 36, fontSize: 13 }}>
                Solve Problem <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="card" style={{ padding: "var(--space-lg)", textAlign: "center", color: "var(--success)", fontSize: 14 }}>
              🎉 You have mastered all patterns!
            </div>
          )}
        </section>

        {/* Pattern Mastery */}
        <section>
          <h2 className="section-title" style={{ display: "flex", alignItems: "center", gap: "var(--space-sm)" }}>
            <Target className="w-4 h-4" style={{ color: "var(--accent-purple)" }} /> Pattern Mastery
          </h2>
          <div className="card" style={{ padding: "var(--space-md)", height: "calc(100% - 36px)" }}>
            {Object.keys(patternStats).length > 0 ? (
              <div className="divide-y divide-[var(--border)]">
                {Object.entries(patternStats).sort((a, b) => b[1].accuracy - a[1].accuracy).slice(0, 4).map(([slug, stat]) => {
                  const pattern = corePatterns[slug];
                  if (!pattern) return null;
                  
                  const status = stat.accuracy < 50 ? "Weak" : stat.accuracy < 80 ? "Average" : "Strong";
                  const color = status === "Weak" ? "var(--danger)" : status === "Average" ? "var(--warning)" : "var(--success)";
                  const bg = status === "Weak" ? "rgba(220,38,38,0.1)" : status === "Average" ? "rgba(217,119,6,0.1)" : "rgba(22,163,74,0.1)";

                  return (
                    <div key={slug} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0" }}>
                      <div>
                        <p style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)" }}>{pattern.name}</p>
                        <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>{stat.accuracy}% Accuracy ({stat.solved}/{stat.attempted})</p>
                      </div>
                      <span style={{ fontSize: 11, fontWeight: 700, padding: "4px 8px", borderRadius: 4, background: bg, color }}>
                        {status}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p style={{ fontSize: 13, color: "var(--text-secondary)", textAlign: "center", padding: "var(--space-lg) 0" }}>
                Solve problems to see your pattern mastery!
              </p>
            )}
          </div>
        </section>

        {/* Achievements */}
        <section>
          <h2 className="section-title" style={{ display: "flex", alignItems: "center", gap: "var(--space-sm)" }}>
            <Star className="w-4 h-4" style={{ color: "var(--accent-cyan)" }} /> Achievements
          </h2>
          <div className="card" style={{ padding: "var(--space-md)", height: "calc(100% - 36px)" }}>
            {achievements.length > 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-sm)" }}>
                {achievements.map(ach => (
                  <div
                    key={ach}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "var(--space-sm)",
                      padding: "var(--space-sm) var(--space-md)",
                      borderRadius: "var(--radius-md)",
                      border: "1px solid var(--card-border)",
                      background: "var(--bg-tertiary)",
                    }}
                  >
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: "50%",
                        background: "linear-gradient(135deg, #facc15, #f97316)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <Star className="w-3.5 h-3.5" style={{ color: "#fff" }} />
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text-primary)", lineHeight: 1.3 }}>{ach}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ fontSize: 13, color: "var(--text-secondary)", textAlign: "center", padding: "var(--space-lg) 0" }}>
                Complete patterns and solve problems to unlock achievements!
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
