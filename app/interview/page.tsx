"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getAllProblems, ProblemWithTopic, allTopics } from "@/lib/data/topics";
import { useUserStore } from "@/lib/store";
import Link from "next/link";
import { Clock, Shuffle, ArrowLeft, Play, Target } from "lucide-react";

export default function InterviewPage() {
  const router = useRouter();
  const { setMode } = useUserStore();
  const [difficulty, setDifficulty]   = useState<"Easy" | "Medium" | "Tough" | "All">("All");
  const [topicFilter, setTopicFilter] = useState("All");
  const [timeLimit, setTimeLimit]     = useState(45);
  const [isReady, setIsReady]         = useState(false);
  const [selectedProblem, setSelectedProblem] = useState<ProblemWithTopic | null>(null);
  const [approachText, setApproachText] = useState("");
  const [approachDone, setApproachDone] = useState(false);

  const topics      = Object.values(allTopics);
  const allProblems = getAllProblems();

  const filteredProblems = allProblems.filter(p => {
    if (difficulty !== "All" && p.difficulty !== difficulty)  return false;
    if (topicFilter !== "All" && p.topicSlug !== topicFilter) return false;
    return true;
  });

  const startInterview = () => {
    if (filteredProblems.length === 0) {
      alert("No problems match your filters. Try adjusting the criteria.");
      return;
    }
    setSelectedProblem(filteredProblems[Math.floor(Math.random() * filteredProblems.length)]);
    setIsReady(true);
    setApproachDone(false);
    setApproachText("");
  };

  const goToWorkspace = () => {
    if (selectedProblem) {
      setMode("practice"); // Force practice mode for interviews
      const params = new URLSearchParams({
        problem: selectedProblem.name,
        difficulty: selectedProblem.difficulty,
        topic: selectedProblem.topicTitle,
        platform: selectedProblem.platform,
        link: selectedProblem.link,
        time: timeLimit.toString(),
      });
      router.push(`/workspace?${params}`);
    }
  };

  const diffOptions = ["All", "Easy", "Medium", "Tough"] as const;

  const diffBtnStyle = (d: string) => ({
    padding: "8px var(--space-md)",
    borderRadius: "var(--radius-md)",
    fontSize: 14,
    fontWeight: 500,
    border: "1px solid",
    cursor: "pointer",
    transition: "all 0.15s ease",
    borderColor: difficulty === d ? "var(--accent-blue)"   : "var(--card-border)",
    background:  difficulty === d ? "var(--accent-blue)"   : "var(--bg-tertiary)",
    color:        difficulty === d ? "#ffffff"              : "var(--text-secondary)",
  });

  return (
    <div style={{ maxWidth: "var(--content-max-w)", margin: "0 auto", padding: "var(--space-xl) var(--content-px)" }}>

      {/* Back */}
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 text-sm font-medium transition-colors"
        style={{ color: "var(--text-muted)", marginBottom: "var(--space-xl)" }}
        onMouseEnter={e => (e.currentTarget.style.color = "var(--accent-blue)")}
        onMouseLeave={e => (e.currentTarget.style.color = "var(--text-muted)")}
      >
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </Link>

      {/* Page Header */}
      <div style={{ marginBottom: "var(--space-xl)", textAlign: "center" }}>
        <h1 className="page-title">Interview Mode</h1>
        <p className="page-subtitle">Simulate a real coding interview with timed challenges</p>
      </div>

      {/* Panel */}
      <div style={{ maxWidth: 600, margin: "0 auto" }}>
        {!isReady ? (
          <div className="card" style={{ padding: "var(--space-xl)" }}>
            <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: "var(--space-xl)", color: "var(--text-primary)" }}>
              Configure Your Interview
            </h2>

            {/* Difficulty */}
            <div style={{ marginBottom: "var(--space-lg)" }}>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "var(--text-secondary)", marginBottom: "var(--space-sm)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Difficulty
              </label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-sm)" }}>
                {diffOptions.map(d => (
                  <button key={d} onClick={() => setDifficulty(d)} style={diffBtnStyle(d)}>
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Topic */}
            <div style={{ marginBottom: "var(--space-lg)" }}>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "var(--text-secondary)", marginBottom: "var(--space-sm)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Topic Filter
              </label>
              <select
                value={topicFilter}
                onChange={e => setTopicFilter(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px var(--space-md)",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--card-border)",
                  background: "var(--bg-tertiary)",
                  color: "var(--text-primary)",
                  fontSize: 14,
                  outline: "none",
                  fontFamily: "inherit",
                  cursor: "pointer",
                }}
              >
                <option value="All">All Topics</option>
                {topics.map(t => (
                  <option key={t.slug} value={t.slug}>{t.title}</option>
                ))}
              </select>
            </div>

            {/* Time Limit */}
            <div style={{ marginBottom: "var(--space-xl)" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "var(--space-xs)", fontSize: 13, fontWeight: 600, color: "var(--text-secondary)", marginBottom: "var(--space-sm)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                <Clock className="w-3.5 h-3.5" /> Time Limit: {timeLimit} minutes
              </label>
              <input
                type="range" min={15} max={90} step={15}
                value={timeLimit}
                onChange={e => setTimeLimit(parseInt(e.target.value))}
                style={{ width: "100%", accentColor: "var(--accent-blue)" }}
              />
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>
                {[15, 30, 45, 60, 90].map(t => <span key={t}>{t}m</span>)}
              </div>
            </div>

            {/* Pool count */}
            <div
              style={{
                padding: "var(--space-md)",
                borderRadius: "var(--radius-md)",
                background: "var(--bg-tertiary)",
                border: "1px solid var(--card-border)",
                marginBottom: "var(--space-xl)",
                textAlign: "center",
                fontSize: 14,
                color: "var(--text-secondary)",
              }}
            >
              <strong style={{ color: "var(--accent-blue)" }}>{filteredProblems.length}</strong>{" "}
              problems match your criteria
            </div>

            <button
              onClick={startInterview}
              disabled={filteredProblems.length === 0}
              className="btn-primary"
              style={{ width: "100%", height: 48, justifyContent: "center", fontSize: 15 }}
            >
              <Shuffle className="w-5 h-5" /> Start Interview
            </button>
          </div>
        ) : (
          /* Problem reveal & Approach */
          <div className="card" style={{ padding: "var(--space-xl)", textAlign: "center" }}>
            <div style={{ marginBottom: "var(--space-xl)" }}>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "var(--space-xs)",
                  padding: "4px 14px",
                  borderRadius: "var(--radius-full)",
                  background: "rgba(217,119,6,0.1)",
                  color: "var(--warning)",
                  fontSize: 13,
                  fontWeight: 600,
                  marginBottom: "var(--space-lg)",
                }}
              >
                <Clock className="w-3.5 h-3.5" /> {timeLimit} Minutes
              </span>

              <h2 style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em", marginBottom: "var(--space-md)", color: "var(--text-primary)" }}>
                {selectedProblem?.name}
              </h2>

              <div style={{ display: "flex", justifyContent: "center", gap: "var(--space-sm)", alignItems: "center", flexWrap: "wrap" }}>
                <span className={`badge ${selectedProblem?.difficulty === "Easy" ? "badge-green" : selectedProblem?.difficulty === "Medium" ? "badge-yellow" : "badge-red"}`}>
                  {selectedProblem?.difficulty}
                </span>
                <span style={{ fontSize: 13, color: "var(--text-muted)" }}>{selectedProblem?.platform}</span>
              </div>
            </div>

            {!approachDone ? (
              <div style={{ textAlign: "left", marginBottom: "var(--space-xl)" }}>
                <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 14, fontWeight: 700, color: "var(--text-primary)", marginBottom: "var(--space-sm)" }}>
                  <Target className="w-4 h-4 text-[var(--accent-blue)]" /> Explain your approach before coding
                </label>
                <p style={{ fontSize: 12, color: "var(--text-secondary)", marginBottom: "var(--space-md)", lineHeight: 1.5 }}>
                  In a real interview, you should communicate your intuition and steps before writing a single line of code. What is your Brute Force idea? How can you optimize it?
                </p>
                <textarea
                  value={approachText}
                  onChange={e => setApproachText(e.target.value)}
                  placeholder="I will start by..."
                  style={{
                    width: "100%",
                    height: 120,
                    padding: "12px var(--space-md)",
                    borderRadius: "var(--radius-md)",
                    border: "1px solid var(--card-border)",
                    background: "var(--bg-tertiary)",
                    color: "var(--text-primary)",
                    fontSize: 14,
                    outline: "none",
                    fontFamily: "inherit",
                    resize: "none"
                  }}
                />
                <button 
                  onClick={() => setApproachDone(true)}
                  disabled={approachText.trim().length < 20}
                  className="btn-primary" 
                  style={{ width: "100%", height: 44, justifyContent: "center", fontSize: 14, marginTop: "var(--space-md)", opacity: approachText.trim().length < 20 ? 0.5 : 1 }}
                >
                  Confirm Approach
                </button>
              </div>
            ) : (
              <>
                <div
                  style={{
                    padding: "var(--space-md)",
                    borderRadius: "var(--radius-md)",
                    background: "var(--success)",
                    color: "#fff",
                    marginBottom: "var(--space-xl)",
                    fontSize: 14,
                    fontWeight: 600,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8
                  }}
                >
                  <Target className="w-4 h-4" /> Approach Locked. Time to code!
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-sm)" }}>
                  <button onClick={goToWorkspace} className="btn-primary" style={{ width: "100%", height: 48, justifyContent: "center", fontSize: 15 }}>
                    <Play className="w-5 h-5" /> Start Solving (Practice Mode)
                  </button>
                </div>
              </>
            )}

            {!approachDone && (
              <button
                onClick={() => { setIsReady(false); setSelectedProblem(null); setApproachText(""); }}
                className="btn-secondary"
                style={{ width: "100%", height: 44, justifyContent: "center", marginTop: "var(--space-md)" }}
              >
                <Shuffle className="w-4 h-4" /> Choose Different Problem
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
