"use client";

import Link from "next/link";
import { ThemeToggle } from "../ThemeToggle";
import { Code2, Menu, Search, Bell } from "lucide-react";
import { useState, useEffect } from "react";
import { SearchModal } from "@/components/search/SearchModal";
import { useUserStore } from "@/lib/store";

export function Navbar() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { level } = useUserStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handler = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setIsSearchOpen(o => !o);
      }
      if (e.key === "Escape") setIsSearchOpen(false);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  return (
    <nav className="navbar">
      <div
        style={{
          maxWidth: "calc(100vw - var(--sidebar-width))",
          marginLeft: "auto",
          height: "100%",
          padding: "0 var(--content-px)",
          display: "flex",
          alignItems: "center",
          gap: "var(--space-md)",
        }}
      >
        {/* Mobile: Logo (only visible on mobile) */}
        <div className="md:hidden flex items-center gap-3">
          <button
            className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] transition-colors"
            aria-label="Menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link href="/" className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white"
              style={{ background: "var(--accent-blue)" }}
            >
              <Code2 className="w-4 h-4" />
            </div>
            <span className="font-bold text-sm tracking-tight text-[var(--text-primary)]">
              DSA Mastery
            </span>
          </Link>
        </div>

        {/* Center: Search bar (desktop) */}
        <div className="hidden md:flex flex-1" style={{ maxWidth: 480 }}>
          <button
            onClick={() => setIsSearchOpen(true)}
            aria-label="Open search"
            style={{
              width: "100%",
              height: 36,
              display: "flex",
              alignItems: "center",
              gap: "var(--space-sm)",
              paddingLeft: 10,
              paddingRight: "var(--space-md)",
              borderRadius: "var(--radius-full)",
              border: "1px solid var(--search-border)",
              background: "var(--bg-tertiary)",
              cursor: "pointer",
              transition: "all 0.15s ease",
              color: "var(--text-muted)",
              fontSize: 13,
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--border-focus)";
              (e.currentTarget as HTMLButtonElement).style.background = "var(--bg-hover)";
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--search-border)";
              (e.currentTarget as HTMLButtonElement).style.background = "var(--bg-tertiary)";
            }}
          >
            <Search className="w-3.5 h-3.5 shrink-0" />
            <span style={{ flex: 1, textAlign: "left" }}>Search topics, patterns...</span>
            <kbd
              style={{
                fontSize: 11,
                padding: "1px 6px",
                borderRadius: "var(--radius-sm)",
                border: "1px solid var(--card-border)",
                background: "var(--card-bg)",
                color: "var(--text-muted)",
                fontFamily: "inherit",
                lineHeight: 1.8,
              }}
            >
              ⌘K
            </kbd>
          </button>
        </div>

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Right: Actions */}
        <div className="flex items-center" style={{ gap: "var(--space-sm)" }}>
          {/* Mobile search icon */}
          <button
            onClick={() => setIsSearchOpen(true)}
            className="md:hidden p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] transition-colors"
          >
            <Search className="w-4.5 h-4.5" />
          </button>

          {/* Notifications (placeholder — no fake dot) */}
          <button
            className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
          </button>

          <ThemeToggle />

          {/* Divider */}
          <div
            className="hidden sm:block"
            style={{ width: 1, height: 24, background: "var(--card-border)" }}
          />

          {/* User Avatar */}
          <Link
            href="/dashboard"
            className="flex items-center hover:opacity-80 transition-opacity"
            style={{ gap: "var(--space-sm)" }}
          >
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold relative shrink-0"
              style={{ background: "linear-gradient(135deg, var(--accent-purple), var(--accent-indigo))" }}
            >
              JD
              {mounted && (
                <span
                  className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center text-white font-black border-2"
                  style={{
                    fontSize: 8,
                    background: "var(--warning)",
                    borderColor: "var(--navbar-bg)",
                  }}
                >
                  {level}
                </span>
              )}
            </div>
            <div className="hidden lg:block text-left">
              <p className="text-sm font-semibold text-[var(--text-primary)] leading-tight">John Doe</p>
              <p className="text-xs text-[var(--text-muted)] leading-tight">Dashboard</p>
            </div>
          </Link>
        </div>
      </div>

      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </nav>
  );
}
