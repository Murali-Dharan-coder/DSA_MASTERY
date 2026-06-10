"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { CheckCircle2, Circle } from "lucide-react";
import { useState, useEffect } from "react";

import { useUserStore } from "@/lib/store";

interface Topic {
  name: string;
  slug: string;
}

interface Stage {
  id: number;
  title: string;
  description: string;
  topics: Topic[];
  color: string;
}

export function RoadmapStage({ stage, isEven }: { stage: Stage; isEven: boolean }) {
  const { completedTopics } = useUserStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className={`mb-16 relative flex items-center w-full ${isEven ? 'md:justify-start' : 'md:justify-end'}`}>
      
      {/* Timeline Node */}
      <div 
        className="absolute left-[-9px] md:left-1/2 md:-ml-[9px] w-4 h-4 rounded-full border-4 border-[var(--bg-primary)] z-10"
        style={{ backgroundColor: stage.color }}
      />

      {/* Content Box */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.5 }}
        className={`w-full pl-8 md:pl-0 md:w-[calc(50%-40px)] ${isEven ? 'md:pr-10' : 'md:pl-10'}`}
      >
        <div className="glass-card p-6 relative overflow-hidden group">
          {/* Subtle colored accent top border */}
          <div 
            className="absolute top-0 left-0 right-0 h-1"
            style={{ backgroundColor: stage.color }}
          />

          <div className="flex justify-between items-start mb-2">
            <h2 className="text-2xl font-bold text-[var(--text-primary)]">
              Stage {stage.id}: {stage.title}
            </h2>
            <span 
              className="text-xs font-bold px-2 py-1 rounded-full bg-opacity-10 border"
              style={{ 
                color: stage.color, 
                backgroundColor: `${stage.color}15`,
                borderColor: `${stage.color}30`
              }}
            >
              {stage.topics.length} Topics
            </span>
          </div>
          
          <p className="text-[var(--text-secondary)] text-sm mb-6">
            {stage.description}
          </p>

          <div className="flex flex-col gap-2">
            {stage.topics.map((topic) => {
              const isCompleted = completedTopics.includes(topic.slug);
              return (
                <Link 
                  key={topic.slug} 
                  href={`/topic/${topic.slug}`}
                  className="flex items-center justify-between p-3 rounded-lg border border-[var(--border)] bg-[var(--bg-tertiary)]/50 hover:bg-[var(--glass-bg)] hover:border-[var(--accent-blue)] transition-all group/link"
                >
                  <span className="text-sm font-medium text-[var(--text-primary)] group-hover/link:text-[var(--accent-blue)] transition-colors">
                    {topic.name}
                  </span>
                  {isCompleted ? (
                    <CheckCircle2 className="w-4 h-4 text-[var(--success)]" />
                  ) : (
                    <Circle className="w-4 h-4 text-[var(--text-muted)] group-hover/link:text-[var(--accent-blue)] transition-colors" />
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </motion.div>
      
    </div>
  );
}
