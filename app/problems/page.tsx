"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { getAllProblems } from "@/lib/data/topics";
import { striverSheet } from "@/lib/data/sheet";
import { useUserStore } from "@/lib/store";
import { ArrowLeft, CheckCircle, ExternalLink, Search } from "lucide-react";

export default function ProblemsPage() {
  const { solvedProblems, patternStats } = useUserStore();
  const [difficultyFilter, setDifficultyFilter] = useState("All");
  const [topicFilter, setTopicFilter]           = useState("All");
  const [platformFilter, setPlatformFilter]     = useState("All");
  const [companyFilter, setCompanyFilter]       = useState("All");
  const [patternFilter, setPatternFilter]       = useState("All");
  const [showSolvedOnly, setShowSolvedOnly]     = useState(false);
  const [showWeakOnly, setShowWeakOnly]         = useState(false);
  const [searchQuery, setSearchQuery]           = useState("");

  const allProblems = useMemo(() => {
    const topicProblems = getAllProblems().map(p => ({
      ...p,
      source: "topic",
      patternSlug: p.topicSlug,
      tags: [],
      companies: [],
      frequency: "low" as const,
      id: p.id // use the topic-based ID
    }));
    const sheetProblems = striverSheet.map(p => ({
      ...p,
      name: p.title,
      topicSlug: p.patternSlug,
      topicTitle: p.patternSlug.charAt(0).toUpperCase() + p.patternSlug.slice(1),
      source: "sheet"
    }));
    // Filter out duplicates by name if needed, but here we just merge
    return [...topicProblems, ...sheetProblems];
  }, []);

  const companies = useMemo(() => {
    const set = new Set<string>();
    allProblems.forEach(p => (p as any).companies?.forEach((c: string) => set.add(c)));
    return Array.from(set).sort();
  }, [allProblems]);

  const patterns = useMemo(() => {
    const set = new Set<string>();
    allProblems.forEach(p => set.add((p as any).patternSlug));
    return Array.from(set).sort();
  }, [allProblems]);

  const filtered = useMemo(() => allProblems.filter(p => {
    if (searchQuery && !p.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    
    // Normalize difficulty for comparison
    const pDiff = p.difficulty.toLowerCase();
    const fDiff = difficultyFilter.toLowerCase();
    if (difficultyFilter !== "All" && pDiff !== fDiff) return false;
    
    if (topicFilter !== "All" && p.topicSlug !== topicFilter) return false;
    if (platformFilter !== "All" && p.platform !== platformFilter) return false;
    if (companyFilter !== "All" && !(p as any).companies?.includes(companyFilter)) return false;
    if (patternFilter !== "All" && (p as any).patternSlug !== patternFilter) return false;
    
    if (showSolvedOnly && !solvedProblems.includes(p.id)) return false;
    
    if (showWeakOnly) {
      const stats = patternStats[(p as any).patternSlug];
      const accuracy = stats ? (stats.solved / Math.max(1, stats.attempted)) * 100 : 100;
      if (accuracy >= 50) return false;
    }
    
    return true;
  }), [allProblems, difficultyFilter, topicFilter, platformFilter, companyFilter, patternFilter, showSolvedOnly, showWeakOnly, searchQuery, solvedProblems, patternStats]);

  const diffColor = (d: string) => d === "Easy" ? "badge-green" : d === "Medium" ? "badge-yellow" : "badge-red";

  const selectClass = `
    px-3 py-2 text-sm rounded-lg border outline-none transition-colors
    bg-[var(--bg-tertiary)] text-[var(--text-primary)]
    border-[var(--card-border)] focus:border-[var(--border-focus)]
  `;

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
      <div style={{ marginBottom: "var(--space-xl)" }}>
        <h1 className="page-title">Problem Sheet</h1>
        <p className="page-subtitle">Browse and practice problems across all DSA topics</p>
      </div>

      {/* Search Bar — centered, fixed width */}
      <div className="search-container">
        <Search className="search-icon" />
        <input
          type="text"
          className="search-input"
          placeholder="Search problems by name..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Filter Bar */}
      <div
        className="card"
        style={{
          padding: "var(--space-md)",
          marginBottom: "var(--space-lg)",
          display: "flex",
          flexWrap: "wrap",
          gap: "var(--space-sm)",
          alignItems: "center",
        }}
      >
        <select value={difficultyFilter} onChange={e => setDifficultyFilter(e.target.value)} className={selectClass}>
          <option value="All">All Difficulties</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Tough">Tough</option>
        </select>

        <select value={patternFilter} onChange={e => setPatternFilter(e.target.value)} className={selectClass}>
          <option value="All">All Patterns</option>
          {patterns.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
        </select>

        <select value={companyFilter} onChange={e => setCompanyFilter(e.target.value)} className={selectClass}>
          <option value="All">All Companies</option>
          {companies.map(c => <option key={c} value={c}>{c}</option>)}
        </select>

        <select value={platformFilter} onChange={e => setPlatformFilter(e.target.value)} className={selectClass}>
          <option value="All">All Platforms</option>
          <option value="LeetCode">LeetCode</option>
          <option value="Codeforces">Codeforces</option>
        </select>

        <button
          onClick={() => setShowSolvedOnly(s => !s)}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "var(--space-xs)",
            padding: "8px 14px",
            borderRadius: "var(--radius-md)",
            fontSize: 14,
            fontWeight: 500,
            border: "1px solid",
            cursor: "pointer",
            transition: "all 0.15s ease",
            borderColor: showSolvedOnly ? "var(--success)" : "var(--card-border)",
            background:  showSolvedOnly ? "rgba(22,163,74,0.1)" : "var(--bg-tertiary)",
            color:        showSolvedOnly ? "var(--success)"     : "var(--text-secondary)",
          }}
        >
          <CheckCircle className="w-4 h-4" /> Solved
        </button>

        <button
          onClick={() => setShowWeakOnly(s => !s)}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "var(--space-xs)",
            padding: "8px 14px",
            borderRadius: "var(--radius-md)",
            fontSize: 14,
            fontWeight: 500,
            border: "1px solid",
            cursor: "pointer",
            transition: "all 0.15s ease",
            borderColor: showWeakOnly ? "var(--accent-red)" : "var(--card-border)",
            background:  showWeakOnly ? "rgba(239,68,68,0.1)" : "var(--bg-tertiary)",
            color:        showWeakOnly ? "var(--accent-red)"     : "var(--text-secondary)",
          }}
        >
          Weak Areas
        </button>

        {/* Stats pushed to end */}
        <div style={{ marginLeft: "auto", display: "flex", gap: "var(--space-lg)", fontSize: 13, color: "var(--text-muted)" }}>
          <span>
            Showing <strong style={{ color: "var(--accent-blue)" }}>{filtered.length}</strong> / {allProblems.length}
          </span>
          <span>
            Solved <strong style={{ color: "var(--success)" }}>{solvedProblems.length}</strong>
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--card-border)" }}>
                {["Status", "Problem", "Difficulty", "Pattern", "Companies", "Platform", ""].map(h => (
                  <th
                    key={h}
                    style={{
                      textAlign: "left",
                      padding: "var(--space-md)",
                      fontSize: 12,
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      color: "var(--text-muted)",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: "var(--space-2xl)", textAlign: "center", color: "var(--text-muted)", fontSize: 14 }}>
                    No problems match your filters
                  </td>
                </tr>
              ) : (
                filtered.map(problem => {
                  const solved = solvedProblems.includes(problem.id);
                  const pCompanies = (problem as any).companies || [];
                  return (
                    <tr
                      key={problem.id}
                      style={{
                        borderBottom: "1px solid var(--card-border)",
                        background: solved ? "rgba(22,163,74,0.04)" : "transparent",
                        transition: "background 0.15s ease",
                      }}
                      onMouseEnter={e => { if (!solved) (e.currentTarget as HTMLTableRowElement).style.background = "var(--bg-tertiary)"; }}
                      onMouseLeave={e => { if (!solved) (e.currentTarget as HTMLTableRowElement).style.background = "transparent"; }}
                    >
                      <td style={{ padding: "var(--space-md)" }}>
                        {solved
                          ? <CheckCircle className="w-4 h-4" style={{ color: "var(--success)" }} />
                          : <div style={{ width: 16, height: 16, borderRadius: "50%", border: "2px solid var(--card-border)" }} />
                        }
                      </td>
                      <td style={{ padding: "var(--space-md)" }}>
                        <Link 
                          href={problem.source === "sheet" ? `/workspace?id=${problem.id}` : problem.link}
                          target={problem.source === "sheet" ? "_self" : "_blank"}
                          style={{ fontSize: 14, fontWeight: 500, color: solved ? "var(--success)" : "var(--text-primary)", textDecoration: "none" }}
                          className="hover:text-[var(--accent-blue)] transition-colors"
                        >
                          {problem.name}
                        </Link>
                      </td>
                      <td style={{ padding: "var(--space-md)" }}>
                        <span className={`badge ${diffColor(problem.difficulty)}`}>{problem.difficulty}</span>
                      </td>
                      <td style={{ padding: "var(--space-md)", fontSize: 13, color: "var(--text-secondary)" }}>
                        {problem.topicTitle}
                      </td>
                      <td style={{ padding: "var(--space-md)" }}>
                        <div className="flex flex-wrap gap-1">
                          {pCompanies.slice(0, 2).map((c: string) => (
                            <span key={c} className="px-1.5 py-0.5 rounded bg-[var(--bg-secondary)] text-[var(--text-muted)] text-[10px] font-medium border border-[var(--card-border)]">
                              {c}
                            </span>
                          ))}
                          {pCompanies.length > 2 && <span className="text-[10px] text-[var(--text-muted)]">+{pCompanies.length - 2}</span>}
                        </div>
                      </td>
                      <td style={{ padding: "var(--space-md)", fontSize: 13, color: "var(--text-muted)" }}>
                        {problem.platform}
                      </td>
                      <td style={{ padding: "var(--space-md)" }}>
                        <Link
                          href={problem.source === "sheet" ? `/workspace?id=${problem.id}` : problem.link}
                          target={problem.source === "sheet" ? "_self" : "_blank"}
                          className="inline-flex items-center gap-1 text-sm font-medium transition-colors"
                          style={{ color: "var(--accent-blue)" }}
                        >
                          Solve <ExternalLink className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
