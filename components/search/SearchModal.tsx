"use client";

import { useState, useEffect, useRef } from "react";
import Fuse from "fuse.js";
import { Search, X, ChevronRight, Hash, BookOpen } from "lucide-react";
import { allTopics } from "@/lib/data/topics";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

// ─── Searchable data ────────────────────────────────────────────────────────
const searchableData = Object.values(allTopics).flatMap(topic => {
  const items: { type: string; title: string; description: string; url: string; tags: string[] }[] = [];
  items.push({ type: "topic",   title: topic.title, description: topic.description, url: `/topic/${topic.slug}`, tags: [topic.category, topic.difficulty] });
  topic.patterns.forEach(p => items.push({ type: "pattern", title: p.name, description: p.description, url: `/topic/${topic.slug}`, tags: [topic.title] }));
  topic.problems.forEach(p => items.push({ type: "problem", title: p.name, description: `${p.platform} · ${p.difficulty}`, url: p.link, tags: [topic.title, p.difficulty] }));
  return items;
});

const fuse = new Fuse(searchableData, { keys: ["title", "description", "tags"], threshold: 0.3 });

const typeConfig = {
  topic:   { icon: BookOpen, label: "Topic",   color: "var(--accent-blue)",   bg: "rgba(37,99,235,0.1)"  },
  pattern: { icon: Hash,     label: "Pattern", color: "var(--accent-purple)", bg: "rgba(124,58,237,0.1)" },
  problem: { icon: Search,   label: "Problem", color: "var(--success)",       bg: "rgba(22,163,74,0.1)"  },
};

// ─── Component ───────────────────────────────────────────────────────────────
export function SearchModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [query, setQuery]   = useState("");
  const inputRef            = useRef<HTMLInputElement>(null);
  const router              = useRouter();

  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 80);
    else        setQuery("");
  }, [isOpen]);

  const results = query ? fuse.search(query).slice(0, 8) : [];

  const handleSelect = (url: string, type: string) => {
    onClose();
    type === "problem" ? window.open(url, "_blank") : router.push(url);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          style={{
            position: "fixed", inset: 0, zIndex: 400,
            display: "flex", alignItems: "flex-start", justifyContent: "center",
            padding: "96px var(--content-px) var(--content-px)",
          }}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.4)" }}
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -12 }}
            transition={{ duration: 0.15 }}
            style={{
              position: "relative",
              width: "100%",
              maxWidth: 600,
              background: "var(--card-bg)",
              border: "1px solid var(--card-border)",
              borderRadius: "var(--radius-xl)",
              boxShadow: "var(--shadow-lg)",
              overflow: "hidden",
            }}
          >
            {/* Input row */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "var(--space-md)",
                padding: "0 var(--space-md)",
                borderBottom: "1px solid var(--card-border)",
              }}
            >
              <Search
                style={{ width: 18, height: 18, color: "var(--text-muted)", flexShrink: 0 }}
              />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search topics, patterns, problems..."
                style={{
                  flex: 1,
                  height: 52,
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  fontSize: 15,
                  color: "var(--text-primary)",
                  fontFamily: "inherit",
                }}
              />
              <button
                onClick={onClose}
                style={{
                  padding: "4px 8px",
                  borderRadius: "var(--radius-sm)",
                  border: "1px solid var(--card-border)",
                  background: "var(--bg-tertiary)",
                  color: "var(--text-muted)",
                  cursor: "pointer",
                  fontSize: 11,
                  fontFamily: "inherit",
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                <X className="w-3 h-3" /> Esc
              </button>
            </div>

            {/* Results */}
            <div style={{ maxHeight: "50vh", overflowY: "auto", padding: "var(--space-sm)" }}>
              {query && results.length === 0 && (
                <div style={{ padding: "var(--space-xl)", textAlign: "center", color: "var(--text-muted)", fontSize: 14 }}>
                  No results found for "{query}"
                </div>
              )}
              {!query && (
                <div style={{ padding: "var(--space-xl)", textAlign: "center", color: "var(--text-muted)", fontSize: 13 }}>
                  Start typing to search across all topics, patterns, and problems…
                </div>
              )}

              {results.map(({ item }, idx) => {
                const cfg  = typeConfig[item.type as keyof typeof typeConfig] ?? typeConfig.topic;
                const Icon = cfg.icon;
                return (
                  <button
                    key={idx}
                    onClick={() => handleSelect(item.url, item.type)}
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "var(--space-md)",
                      padding: "10px var(--space-md)",
                      borderRadius: "var(--radius-md)",
                      border: "none",
                      background: "transparent",
                      cursor: "pointer",
                      textAlign: "left",
                      transition: "background 0.1s ease",
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = "var(--bg-tertiary)")}
                    onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-md)" }}>
                      <div
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: "var(--radius-sm)",
                          background: cfg.bg,
                          color: cfg.color,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <p style={{ fontSize: 14, fontWeight: 500, color: "var(--text-primary)" }}>{item.title}</p>
                        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-xs)", marginTop: 2 }}>
                          <span style={{ fontSize: 11, fontWeight: 600, textTransform: "capitalize", color: cfg.color }}>{cfg.label}</span>
                          <span style={{ fontSize: 11, color: "var(--text-muted)" }}>·</span>
                          <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{item.description}</span>
                        </div>
                      </div>
                    </div>
                    <ChevronRight style={{ width: 14, height: 14, color: "var(--text-muted)", flexShrink: 0 }} />
                  </button>
                );
              })}
            </div>

            {/* Footer */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-end",
                gap: "var(--space-lg)",
                padding: "var(--space-sm) var(--space-md)",
                borderTop: "1px solid var(--card-border)",
                background: "var(--bg-tertiary)",
              }}
            >
              {[["↵", "select"], ["↑↓", "navigate"], ["Esc", "close"]].map(([key, label]) => (
                <span key={key} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: "var(--text-muted)" }}>
                  <kbd style={{ padding: "1px 6px", borderRadius: "var(--radius-sm)", border: "1px solid var(--card-border)", background: "var(--card-bg)", fontSize: 11, fontFamily: "inherit", lineHeight: 1.7 }}>
                    {key}
                  </kbd>
                  {label}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
