"use client";

import { useState, useEffect, useMemo, useRef, Suspense } from "react";
import { ArrowLeft, Play, Send, RotateCcw, Lightbulb, Clock, ChevronDown, ChevronUp, CheckCircle2, XCircle, Loader2, BookOpen, Brain, Terminal } from "lucide-react";
import Editor from "@monaco-editor/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useUserStore } from "@/lib/store";
import { striverSheet } from "@/lib/data/sheet";
import { allTopics } from "@/lib/data/topics";

const DEFAULT_INPUT = "// Enter test input here\n// Example: 4\n// 2 7 11 15\n// 9";

type RunResult = {
  stdout: string | null;
  stderr: string | null;
  compile: string | null;
  status: string;
  time: string | null;
  testCaseResults?: {
    total: number;
    passed: number;
    firstFailed?: {
      input: string;
      expected: string;
      actual: string;
      hidden: boolean;
    };
  };
};

function WorkspaceContent() {
  const searchParams = useSearchParams();
  const { solvedProblems, mode, setMode, recordSubmission } = useUserStore();

  const problemId = searchParams.get("problem") ?? "two-sum";
  const isSheetProblem = striverSheet.some(p => p.id === problemId);
  const sheetProblem = striverSheet.find(p => p.id === problemId);
  
  // Fallback for non-sheet problems (from old topics.ts system)
  const legacyTopic = searchParams.get("topic") ?? "arrays";
  const legacyName = searchParams.get("problem") ?? "Two Sum";

  const problem = useMemo(() => {
    if (sheetProblem) {
      return {
        id: sheetProblem.id,
        name: sheetProblem.title,
        difficulty: sheetProblem.difficulty,
        topicSlug: sheetProblem.patternSlug,
        topicTitle: sheetProblem.patternSlug,
        platform: sheetProblem.platform,
        link: sheetProblem.link,
        timeSec: 0,
        description: sheetProblem.description,
        starterCode: sheetProblem.starterCode,
        testCases: sheetProblem.testCases,
        solutions: sheetProblem.solutions,
        hints: sheetProblem.hints
      };
    }
    return {
      id: `${legacyTopic}:${legacyName}`,
      name: legacyName,
      difficulty: searchParams.get("difficulty") ?? "Easy",
      topicSlug: legacyTopic,
      topicTitle: allTopics[legacyTopic]?.title ?? legacyTopic,
      platform: searchParams.get("platform") ?? "LeetCode",
      link: searchParams.get("link") ?? "#",
      timeSec: 0,
      description: "Read the problem description on the original platform.",
      starterCode: "class Solution {\n    // Your code here\n}",
      testCases: [],
      solutions: undefined,
      hints: []
    };
  }, [sheetProblem, legacyTopic, legacyName, searchParams]);

  const alreadySolved = solvedProblems.includes(problem.id);

  // ── State ──
  const [code, setCode] = useState(problem.starterCode);
  const [stdin, setStdin] = useState(problem.testCases?.[0]?.input ?? DEFAULT_INPUT);
  const [result, setResult] = useState<RunResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [hintIndex, setHintIndex] = useState(0);

  const handleShowHint = () => {
    if (!showHint) {
      setShowHint(true);
      setHintIndex(0);
    } else if (problem.hints && hintIndex < problem.hints.length - 1) {
      setHintIndex(prev => prev + 1);
    } else {
      setShowHint(false);
    }
  };
  const [xpEarned, setXpEarned] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState<"correct" | "wrong" | null>(null);
  
  const [leftTab, setLeftTab] = useState<"problem" | "solutions">("problem");
  const [solTab, setSolTab] = useState<"brute" | "better" | "optimal" | "explanation">("optimal");

  const urlTime = searchParams.get("time");
  const initialTime = urlTime ? parseInt(urlTime) * 60 : null;
  const [timeLeft, setTimeLeft] = useState<number | null>(initialTime);
  const [showFeedback, setShowFeedback] = useState(false);

  const sessionStart = useRef(Date.now());
  const [localAttempts, setLocalAttempts] = useState(0);

  // Reset state when problem changes
  useEffect(() => {
    setCode(problem.starterCode);
    setStdin(problem.testCases?.[0]?.input ?? DEFAULT_INPUT);
    setResult(null);
    setSubmitted(null);
    setXpEarned(null);
    setLocalAttempts(0);
    sessionStart.current = Date.now();
    setShowHint(false);
  }, [problem.id]);

  // Adaptive Hint Timer (15 mins)
  useEffect(() => {
    const interval = setInterval(() => {
      if (Date.now() - sessionStart.current > 15 * 60 * 1000) {
        setShowHint(true);
      }
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  // Interview Timer
  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0 || alreadySolved) return;
    const timer = setInterval(() => {
      setTimeLeft(t => {
        if (t && t <= 1) {
          clearInterval(timer);
          setShowFeedback(true);
          return 0;
        }
        return t ? t - 1 : 0;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, alreadySolved]);

  const execute = async (execMode: "run" | "submit") => {
    const setter = execMode === "run" ? setIsRunning : setIsSubmitting;
    setter(true);
    setConsoleOpen(true);
    setResult(null);
    setSubmitted(null);
    setXpEarned(null);

    let currentAttempts = localAttempts;
    if (execMode === "submit") {
      currentAttempts += 1;
      setLocalAttempts(currentAttempts);
      if (currentAttempts >= 3) {
        setShowHint(true); // Adaptive Hint Trigger
      }
    }

    try {
      const payload = execMode === "submit" && isSheetProblem
        ? { code, problemId: problem.id }
        : { code, stdin }; // Run mode or legacy just runs code with standard stdin

      const res = await fetch("/api/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as RunResult;
      
      // If run mode, we just show output. If submit mode, we evaluate.
      if (execMode === "submit") {
        const timeTaken = Math.floor((Date.now() - sessionStart.current) / 1000);
        const resultStatus = data.status === "Accepted" ? "Accepted" : data.compile || data.stderr ? "Error" : "Wrong Answer";
        
        recordSubmission(problem.id, problem.topicSlug, problem.difficulty as any, currentAttempts, timeTaken, resultStatus);

        if (data.status === "Accepted") {
          setSubmitted("correct");
          if (!alreadySolved) {
            setXpEarned(problem.difficulty === "Easy" ? 10 : problem.difficulty === "Medium" ? 25 : 50);
          }
          if (initialTime) setShowFeedback(true); // Show feedback if in interview mode
        } else {
          setSubmitted("wrong");
        }
      }
      setResult(data);
    } catch {
      setResult({ stdout: null, stderr: "Network error — is the dev server running?", compile: null, status: "Error", time: null });
    } finally {
      setter(false);
    }
  };

  const diffColor = problem.difficulty === "Easy" ? "badge-green" : problem.difficulty === "Medium" ? "badge-yellow" : "badge-red";
  const CONSOLE_H = 280;
  const EDITOR_H = consoleOpen ? `calc(100% - ${CONSOLE_H}px - 52px)` : "calc(100% - 52px)";

  const solutionsVisible = mode === "learning" || alreadySolved;

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 300, display: "flex", flexDirection: "column", background: "var(--bg-primary)", fontFamily: "Inter, sans-serif" }}>

      {/* ── Top bar ── */}
      <div style={{ height: 52, background: "var(--card-bg)", borderBottom: "1px solid var(--card-border)", display: "flex", alignItems: "center", padding: "0 var(--space-lg)", gap: "var(--space-lg)", flexShrink: 0, zIndex: 10 }}>
        <Link href="/sheet" style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 500, color: "var(--text-muted)", textDecoration: "none" }}>
          <ArrowLeft className="w-4 h-4" /> Sheet
        </Link>
        <div style={{ width: 1, height: 20, background: "var(--card-border)" }} />
        
        <span style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>{problem.name}</span>
        <span className={`badge ${diffColor}`}>{problem.difficulty}</span>

        {alreadySolved && <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--success)", fontWeight: 600 }}><CheckCircle2 className="w-3.5 h-3.5" /> Solved</span>}

        <div style={{ flex: 1 }} />

        {/* Timer */}
        {timeLeft !== null && (
          <div style={{ display: "flex", alignItems: "center", gap: 6, color: timeLeft < 60 ? "var(--danger)" : "var(--warning)", fontWeight: 700, fontSize: 14, background: "rgba(0,0,0,0.05)", padding: "4px 12px", borderRadius: "var(--radius-full)" }}>
            <Clock className="w-4 h-4" />
            {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, "0")}
          </div>
        )}

        {/* Mode Toggle */}
        <div style={{ display: "flex", background: "var(--bg-tertiary)", padding: 2, borderRadius: 6, border: "1px solid var(--card-border)" }}>
          <button 
            onClick={() => setMode("learning")}
            style={{ padding: "4px 12px", fontSize: 12, fontWeight: 600, borderRadius: 4, background: mode === "learning" ? "var(--card-bg)" : "transparent", color: mode === "learning" ? "var(--text-primary)" : "var(--text-muted)", border: mode === "learning" ? "1px solid var(--card-border)" : "1px solid transparent", cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}
          >
            <BookOpen className="w-3 h-3" /> Learning
          </button>
          <button 
            onClick={() => setMode("practice")}
            style={{ padding: "4px 12px", fontSize: 12, fontWeight: 600, borderRadius: 4, background: mode === "practice" ? "var(--card-bg)" : "transparent", color: mode === "practice" ? "var(--text-primary)" : "var(--text-muted)", border: mode === "practice" ? "1px solid var(--card-border)" : "1px solid transparent", cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}
          >
            <Brain className="w-3 h-3" /> Practice
          </button>
        </div>

        <button onClick={handleShowHint} title="Hint" style={{ height: 32, padding: "0 12px", borderRadius: "var(--radius-md)", border: "1px solid var(--card-border)", background: showHint ? "rgba(217,119,6,0.1)" : "var(--bg-tertiary)", color: "var(--warning)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontSize: 12, fontWeight: 600 }}>
          <Lightbulb className="w-4 h-4" /> {showHint ? `Hint ${hintIndex + 1}` : "Hint"}
        </button>
      </div>

      {/* ── Main split ── */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>

        {/* ── LEFT PANEL ── */}
        <div style={{ width: "40%", minWidth: 350, height: "100%", borderRight: "1px solid var(--card-border)", background: "var(--card-bg)", display: "flex", flexDirection: "column" }}>
          
          {/* Left Tabs */}
          <div style={{ display: "flex", borderBottom: "1px solid var(--card-border)", background: "var(--bg-primary)" }}>
            <button onClick={() => setLeftTab("problem")} style={{ flex: 1, padding: "12px", fontSize: 13, fontWeight: 600, background: leftTab === "problem" ? "var(--card-bg)" : "transparent", color: leftTab === "problem" ? "var(--accent-blue)" : "var(--text-muted)", borderBottom: leftTab === "problem" ? "2px solid var(--accent-blue)" : "2px solid transparent" }}>
              Problem Description
            </button>
            <button onClick={() => setLeftTab("solutions")} style={{ flex: 1, padding: "12px", fontSize: 13, fontWeight: 600, background: leftTab === "solutions" ? "var(--card-bg)" : "transparent", color: leftTab === "solutions" ? "var(--accent-purple)" : "var(--text-muted)", borderBottom: leftTab === "solutions" ? "2px solid var(--accent-purple)" : "2px solid transparent", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
              Solution Breakdown {!solutionsVisible && <span style={{ fontSize: 10, padding: "2px 6px", background: "rgba(239,68,68,0.1)", color: "var(--danger)", borderRadius: 4 }}>Locked</span>}
            </button>
          </div>

          <div style={{ flex: 1, overflowY: "auto", padding: "var(--space-xl)" }}>
            
            {leftTab === "problem" && (
              <>
                <h1 style={{ fontSize: 20, fontWeight: 800, marginBottom: "var(--space-sm)", color: "var(--text-primary)" }}>{problem.name}</h1>
                <div style={{ display: "flex", gap: "var(--space-sm)", alignItems: "center", flexWrap: "wrap", marginBottom: "var(--space-lg)" }}>
                  <span className={`badge ${diffColor}`}>{problem.difficulty}</span>
                  <span style={{ fontSize: 12, color: "var(--accent-blue)", fontWeight: 500 }}>{problem.topicTitle}</span>
                  <span style={{ fontSize: 12, color: "var(--text-muted)" }}>·</span>
                  <a href={problem.link} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: "var(--text-muted)", textDecoration: "none" }}>{problem.platform} ↗</a>
                </div>

                <div style={{ marginBottom: "var(--space-xl)", color: "var(--text-secondary)", fontSize: 14, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
                  {problem.description}
                </div>

                {problem.testCases && problem.testCases.filter(tc => !tc.hidden).length > 0 && (
                  <div style={{ marginBottom: "var(--space-xl)" }}>
                    <h3 style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--text-muted)", marginBottom: "var(--space-sm)" }}>Visible Test Cases</h3>
                    {problem.testCases.filter(tc => !tc.hidden).map((tc, i) => (
                      <div key={i} style={{ marginBottom: "var(--space-sm)", borderRadius: "var(--radius-md)", border: "1px solid var(--card-border)", overflow: "hidden" }}>
                        <div style={{ padding: "10px var(--space-md)", background: "var(--bg-tertiary)" }}>
                          <p style={{ fontSize: 12, fontFamily: "JetBrains Mono, monospace", color: "var(--text-secondary)" }}>
                            <span style={{ color: "var(--text-muted)" }}>Input:</span><br/>{tc.input}
                          </p>
                          <div style={{ height: 1, background: "var(--card-border)", margin: "8px 0" }} />
                          <p style={{ fontSize: 12, fontFamily: "JetBrains Mono, monospace", color: "var(--text-secondary)" }}>
                            <span style={{ color: "var(--text-muted)" }}>Expected: </span><span style={{ color: "var(--success)", fontWeight: 600 }}>{tc.expected}</span>
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {showHint && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-sm)", marginBottom: "var(--space-xl)" }}>
                    {problem.hints && problem.hints.length > 0 ? (
                      problem.hints.slice(0, hintIndex + 1).map((hint, i) => (
                        <div key={i} style={{ padding: "var(--space-md)", borderRadius: "var(--radius-md)", border: "1px solid rgba(217,119,6,0.25)", background: "rgba(217,119,6,0.06)" }}>
                          <p style={{ fontSize: 11, fontWeight: 700, color: "var(--warning)", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                            Hint {i + 1}
                          </p>
                          <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5 }}>
                            {hint}
                          </p>
                        </div>
                      ))
                    ) : (
                      <div style={{ padding: "var(--space-md)", borderRadius: "var(--radius-md)", border: "1px solid rgba(217,119,6,0.25)", background: "rgba(217,119,6,0.06)" }}>
                        <p style={{ fontSize: 11, fontWeight: 700, color: "var(--warning)", marginBottom: 4, textTransform: "uppercase" }}>Hint</p>
                        <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5 }}>
                          {mode === "practice" ? "You are in Practice Mode. Switch to Learning Mode to unlock solutions if you are completely stuck." : "Check the Solution Breakdown tab for step-by-step guidance from Brute Force to Optimal!"}
                        </p>
                      </div>
                    )}
                    {problem.hints && hintIndex < problem.hints.length - 1 && (
                      <button 
                        onClick={handleShowHint}
                        style={{ fontSize: 12, fontWeight: 600, color: "var(--warning)", background: "transparent", border: "none", cursor: "pointer", textAlign: "left", padding: "4px 0" }}
                      >
                        + Reveal Next Hint
                      </button>
                    )}
                  </div>
                )}
              </>
            )}

            {leftTab === "solutions" && (
              <>
                {!solutionsVisible ? (
                  <div style={{ textAlign: "center", padding: "var(--space-3xl) 0" }}>
                    <div style={{ width: 48, height: 48, borderRadius: "50%", background: "rgba(239,68,68,0.1)", color: "var(--danger)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto var(--space-md)" }}>
                      <XCircle className="w-6 h-6" />
                    </div>
                    <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--text-primary)", marginBottom: 8 }}>Solutions Locked</h3>
                    <p style={{ fontSize: 13, color: "var(--text-secondary)", maxWidth: 260, margin: "0 auto var(--space-lg)" }}>
                      You are in Practice Mode. Solve the problem to unlock solutions, or switch to Learning Mode.
                    </p>
                    <button onClick={() => setMode("learning")} className="btn-secondary h-9 px-4 text-xs mx-auto">
                      Switch to Learning Mode
                    </button>
                  </div>
                ) : problem.solutions ? (
                  <div>
                    <div style={{ display: "flex", gap: 8, marginBottom: "var(--space-md)", flexWrap: "wrap" }}>
                      {["brute", "better", "optimal", "explanation"].map((key) => {
                        const sol = (problem.solutions as any)[key];
                        if (!sol) return null;
                        const label = key === "explanation" ? "Explanation" : sol.name;
                        return (
                          <button key={key} onClick={() => setSolTab(key as any)} style={{ padding: "6px 12px", fontSize: 12, fontWeight: 600, borderRadius: 6, border: "1px solid var(--card-border)", background: solTab === key ? "var(--bg-tertiary)" : "transparent", color: solTab === key ? "var(--text-primary)" : "var(--text-muted)" }}>
                            {label}
                          </button>
                        );
                      })}
                    </div>
                    <div style={{ background: "var(--bg-tertiary)", borderRadius: "var(--radius-md)", border: "1px solid var(--card-border)", padding: "var(--space-md)" }}>
                      {solTab === "explanation" ? (
                        <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.6 }}>{(problem.solutions as any)[solTab]}</p>
                      ) : (
                        <>
                          <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
                            <span style={{ fontSize: 11, fontWeight: 700, color: "var(--accent-blue)" }}>Time: {(problem.solutions as any)[solTab].time}</span>
                            <span style={{ fontSize: 11, fontWeight: 700, color: "var(--accent-purple)" }}>Space: {(problem.solutions as any)[solTab].space}</span>
                          </div>
                          <pre style={{ fontSize: 12, fontFamily: "JetBrains Mono", color: "var(--text-secondary)", whiteSpace: "pre-wrap", background: "var(--card-bg)", padding: 12, borderRadius: 6, border: "1px solid var(--card-border)" }}>
                            {(problem.solutions as any)[solTab].code}
                          </pre>
                        </>
                      )}
                    </div>
                  </div>
                ) : (
                  <p style={{ fontSize: 14, color: "var(--text-muted)" }}>Full solution breakdown not available for this problem.</p>
                )}
              </>
            )}

          </div>
        </div>

        {/* ── RIGHT PANEL: Editor + Console ── */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", background: "#1e1e1e", overflow: "hidden" }}>

          {/* Editor toolbar */}
          <div style={{ height: 52, background: "#252526", borderBottom: "1px solid #333", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 var(--space-lg)", flexShrink: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-md)" }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: "#9cdcfe", background: "#0d1117", border: "1px solid #30363d", borderRadius: 4, padding: "2px 10px" }}>Java</span>
              <button onClick={() => { setCode(problem.starterCode); setResult(null); }} style={{ fontSize: 12, color: "#8b949e", background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}>
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-sm)" }}>
              <button onClick={() => execute("run")} disabled={isRunning || isSubmitting} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 600, padding: "6px 16px", borderRadius: 6, border: "1px solid #444", background: "#2d333b", color: "#e6edf3", cursor: "pointer" }}>
                {isRunning ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Terminal className="w-3.5 h-3.5" />} Custom Run
              </button>
              <button onClick={() => execute("submit")} disabled={isRunning || isSubmitting || alreadySolved} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 600, padding: "6px 16px", borderRadius: 6, border: "none", background: alreadySolved ? "#16a34a" : "#238636", color: "#fff", cursor: alreadySolved ? "default" : "pointer" }}>
                {isSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : alreadySolved ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Send className="w-3.5 h-3.5" />} {alreadySolved ? "Solved" : "Submit"}
              </button>
            </div>
          </div>

          <div style={{ height: EDITOR_H, transition: "height 0.2s ease" }}>
            <Editor
              height="100%"
              defaultLanguage="java"
              theme="vs-dark"
              value={code}
              onChange={v => setCode(v ?? "")}
              options={{ minimap: { enabled: false }, fontSize: 14, fontFamily: "'JetBrains Mono'", padding: { top: 16 } }}
            />
          </div>

          <div onClick={() => setConsoleOpen(o => !o)} style={{ height: 36, background: "#1f2428", borderTop: "1px solid #333", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 var(--space-lg)", cursor: "pointer" }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: result?.status === "Accepted" ? "#3fb950" : result?.status ? "#f85149" : "#8b949e" }}>
              {result ? `Console — ${result.status}` : "Console"}
            </span>
            {consoleOpen ? <ChevronDown className="w-4 h-4" style={{ color: "#8b949e" }} /> : <ChevronUp className="w-4 h-4" style={{ color: "#8b949e" }} />}
          </div>

          {consoleOpen && (
            <div style={{ height: CONSOLE_H, background: "#0d1117", borderTop: "1px solid #21262d", display: "flex" }}>
              {/* Left input area */}
              <div style={{ width: "35%", borderRight: "1px solid #21262d", display: "flex", flexDirection: "column" }}>
                <div style={{ padding: "6px var(--space-md)", background: "#161b22", color: "#8b949e", fontSize: 11, fontWeight: 600 }}>CUSTOM INPUT</div>
                <textarea value={stdin} onChange={e => setStdin(e.target.value)} style={{ flex: 1, background: "transparent", border: "none", outline: "none", color: "#e6edf3", padding: "10px", fontSize: 12, fontFamily: "JetBrains Mono" }} spellCheck={false} />
              </div>
              
              {/* Right output area */}
              <div style={{ flex: 1, display: "flex", flexDirection: "column", overflowY: "auto", padding: "16px", fontSize: "13.5px", fontFamily: "JetBrains Mono", lineHeight: 1.6 }}>
                {!result && !isRunning && !isSubmitting && <span style={{ color: "#484f58" }}>Run code to see results...</span>}
                {(isRunning || isSubmitting) && <span style={{ color: "#8b949e" }}>Executing...</span>}
                
                {result && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    {result.compile && (
                      <div style={{ background: "rgba(248,81,73,0.1)", padding: 12, borderRadius: 6, border: "1px solid rgba(248,81,73,0.3)" }}>
                        <span style={{ color: "#f85149", fontWeight: 800, display: "block", marginBottom: 4, fontSize: 11 }}>COMPILE ERROR</span>
                        <pre style={{ color: "#f85149", whiteSpace: "pre-wrap", fontSize: 13 }}>{result.compile}</pre>
                      </div>
                    )}
                    {result.stderr && !result.compile && (
                      <div style={{ background: "rgba(248,81,73,0.1)", padding: 12, borderRadius: 6, border: "1px solid rgba(248,81,73,0.3)" }}>
                        <span style={{ color: "#f85149", fontWeight: 800, display: "block", marginBottom: 4, fontSize: 11 }}>RUNTIME ERROR</span>
                        <pre style={{ color: "#f85149", whiteSpace: "pre-wrap", fontSize: 13 }}>{result.stderr}</pre>
                      </div>
                    )}
                    
                    {/* Multi-TestCase Results */}
                    {result.testCaseResults ? (
                      <div style={{ padding: 16, background: "#161b22", borderRadius: 8, border: "1px solid #30363d", boxShadow: "0 4px 12px rgba(0,0,0,0.2)" }}>
                        <h4 style={{ color: result.status === "Accepted" ? "#3fb950" : "#f85149", fontWeight: 800, fontSize: 15, marginBottom: 8, display: "flex", alignItems: "center", gap: 8 }}>
                          {result.status === "Accepted" ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                          {result.status === "Accepted" ? "All Test Cases Passed!" : "Submission Failed"}
                        </h4>
                        <p style={{ color: "#8b949e", marginBottom: 16, fontSize: 13 }}>
                          Progress: <span style={{ color: "#e6edf3", fontWeight: 600 }}>{result.testCaseResults.passed} / {result.testCaseResults.total}</span> test cases passed.
                        </p>
                        
                        {result.testCaseResults.firstFailed && (
                          <div style={{ background: "#0d1117", padding: 14, borderRadius: 6, border: "1px solid rgba(248,81,73,0.3)" }}>
                            <p style={{ color: "#f85149", fontWeight: 800, marginBottom: 12, fontSize: 11, letterSpacing: "0.05em" }}>FAILED TEST CASE {result.testCaseResults.firstFailed.hidden ? "(HIDDEN)" : ""}</p>
                            
                            <div style={{ display: "grid", gap: 12 }}>
                              {!result.testCaseResults.firstFailed.hidden && (
                                <div>
                                  <p style={{ color: "#8b949e", fontSize: 11, fontWeight: 700, marginBottom: 2 }}>INPUT</p>
                                  <pre style={{ color: "#e6edf3", background: "rgba(255,255,255,0.03)", padding: 8, borderRadius: 4 }}>{result.testCaseResults.firstFailed.input}</pre>
                                </div>
                              )}
                              <div>
                                <p style={{ color: "#8b949e", fontSize: 11, fontWeight: 700, marginBottom: 2 }}>EXPECTED</p>
                                <pre style={{ color: "#3fb950", background: "rgba(63,185,80,0.05)", padding: 8, borderRadius: 4 }}>{result.testCaseResults.firstFailed.expected}</pre>
                              </div>
                              <div>
                                <p style={{ color: "#8b949e", fontSize: 11, fontWeight: 700, marginBottom: 2 }}>ACTUAL</p>
                                <pre style={{ color: "#f85149", background: "rgba(248,81,73,0.05)", padding: 8, borderRadius: 4 }}>{result.testCaseResults.firstFailed.actual || "(empty string)"}</pre>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      result.stdout && (
                        <div style={{ padding: 12, background: "#161b22", borderRadius: 6, border: "1px solid #30363d" }}>
                          <span style={{ color: "#8b949e", fontWeight: 800, display: "block", marginBottom: 8, fontSize: 11 }}>OUTPUT</span>
                          <pre style={{ color: "#e6edf3", whiteSpace: "pre-wrap" }}>{result.stdout}</pre>
                        </div>
                      )
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Post-Feedback Modal */}
      {showFeedback && problem.solutions?.optimal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="card" style={{ width: 400, padding: "var(--space-xl)", textAlign: "center" }}>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: "var(--text-primary)", marginBottom: "var(--space-md)" }}>
              {timeLeft === 0 ? "Time's Up!" : "Interview Feedback"}
            </h2>
            
            <div style={{ background: "var(--bg-tertiary)", padding: "var(--space-md)", borderRadius: "var(--radius-md)", textAlign: "left", marginBottom: "var(--space-lg)" }}>
              <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 8 }}>
                <strong>Expected Complexity:</strong><br/>
                <span style={{ color: "var(--accent-blue)" }}>{problem.solutions.optimal.time}</span> / <span style={{ color: "var(--accent-purple)" }}>{problem.solutions.optimal.space}</span>
              </p>
              <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                <strong>Suggestion:</strong><br/>
                If your approach took longer, consider reading the optimal solution breakdown to master this pattern.
              </p>
            </div>

            <button onClick={() => { setShowFeedback(false); setMode("learning"); setLeftTab("solutions"); }} className="btn-primary" style={{ width: "100%", height: 40, justifyContent: "center" }}>
              Review Solutions
            </button>
            <button onClick={() => setShowFeedback(false)} className="btn-secondary" style={{ width: "100%", height: 40, justifyContent: "center", marginTop: "var(--space-sm)" }}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function WorkspacePage() {
  return (
    <Suspense fallback={<div>Loading Workspace...</div>}>
      <WorkspaceContent />
    </Suspense>
  );
}
