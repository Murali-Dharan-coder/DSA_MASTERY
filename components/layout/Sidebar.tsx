"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Map as MapIcon, Code2, BookOpen, CalendarDays, Coffee } from "lucide-react";

const navItems = [
  { href: "/",           label: "Home",              icon: Home       },
  { href: "/roadmap",    label: "DSA Roadmap",       icon: MapIcon    },
  { href: "/visualizer", label: "Visualizers",       icon: Code2      },
  { href: "/problems",   label: "Problem Sheet",     icon: BookOpen   },
  { href: "/plan",       label: "6-Month Plan",      icon: CalendarDays },
  { href: "/interview",  label: "Interview Mode",    icon: Coffee     },
];

const topicItems = [
  { href: "/topic/arrays",      label: "Arrays",      color: "var(--accent-blue)"   },
  { href: "/topic/linked-list", label: "Linked List", color: "var(--accent-cyan)"   },
  { href: "/topic/binary-tree", label: "Binary Tree", color: "var(--success)"       },
  { href: "/topic/bst",         label: "BST",         color: "var(--accent-indigo)" },
  { href: "/topic/graphs",      label: "Graphs",      color: "var(--accent-purple)" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar hidden md:flex flex-col" style={{ paddingTop: "var(--navbar-height)" }}>
      <div className="flex-1 overflow-y-auto flex flex-col" style={{ padding: "var(--space-md)" }}>

        {/* Main Nav */}
        <div style={{ marginBottom: "var(--space-lg)" }}>
          <p className="sidebar-section-label" style={{ marginBottom: "var(--space-sm)" }}>Navigation</p>
          <nav className="flex flex-col" style={{ gap: 2 }}>
            {navItems.map(({ href, label, icon: Icon }) => {
              const isActive = pathname === href;
              return (
                <Link key={href} href={href} className={`sidebar-link${isActive ? " active" : ""}`}>
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Quick Topics */}
        <div style={{ marginBottom: "var(--space-lg)" }}>
          <p className="sidebar-section-label" style={{ marginBottom: "var(--space-sm)" }}>Quick Topics</p>
          <nav className="flex flex-col" style={{ gap: 2 }}>
            {topicItems.map(({ href, label, color }) => {
              const isActive = pathname === href;
              return (
                <Link key={href} href={href} className={`sidebar-link${isActive ? " active" : ""}`}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: color, display: "inline-block", flexShrink: 0 }} />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

      </div>

      {/* Bottom progress card */}
      <div style={{ padding: "var(--space-md)", borderTop: "1px solid var(--sidebar-border)" }}>
        <div className="card" style={{ padding: "var(--space-md)", textAlign: "center" }}>
          <p style={{ fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", marginBottom: "var(--space-sm)" }}>
            Track your progress
          </p>
          <Link href="/dashboard" className="btn-primary" style={{ width: "100%", justifyContent: "center", height: 32, fontSize: 12 }}>
            Open Dashboard
          </Link>
        </div>
      </div>
    </aside>
  );
}
