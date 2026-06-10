import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface SubmissionRecord {
  problemId: string;
  attempts: number;
  timeTaken: number;
  result: "Accepted" | "Wrong Answer" | "Error";
  timestamp: number;
}

export interface PatternStat {
  solved: number;
  attempted: number;
  accuracy: number; // 0 to 100
}

export interface UserState {
  completedTopics: string[];
  solvedProblems: string[];
  streakDays: number;
  lastActiveDate: string;
  totalXP: number;
  level: number;
  notes: Record<string, string>;
  achievements: string[];
  
  // Phase 8 Additions
  patternStats: Record<string, PatternStat>;
  submissionHistory: SubmissionRecord[];
  
  // Phase 10 Additions
  revisionQueue: string[]; // Problem IDs
  
  // Kept from previous phases
  mode: "learning" | "practice";
  
  // Actions
  markTopicComplete: (slug: string) => void;
  recordSubmission: (problemId: string, patternSlug: string | undefined, difficulty: "Easy" | "Medium" | "Tough" | "easy" | "medium" | "hard", attempts: number, timeTaken: number, result: "Accepted" | "Wrong Answer" | "Error") => void;
  markProblemSolved: (problemId: string, difficulty: "Easy" | "Medium" | "Tough" | "easy" | "medium" | "hard", patternSlug?: string) => void;
  removeFromRevision: (problemId: string) => void;
  setMode: (mode: "learning" | "practice") => void;
  saveNote: (slug: string, note: string) => void;
  updateStreak: () => void;
  checkAchievements: () => void;
}

const LEVEL_THRESHOLDS = [0, 100, 300, 600, 1000, 2000];

function calculateLevel(xp: number): number {
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_THRESHOLDS[i]) return i + 1;
  }
  return 1;
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      completedTopics: [],
      solvedProblems: [],
      streakDays: 0,
      lastActiveDate: new Date().toISOString().split('T')[0],
      totalXP: 0,
      level: 1,
      notes: {},
      achievements: [],
      
      patternStats: {},
      submissionHistory: [],
      revisionQueue: [],
      mode: "learning",

      setMode: (mode) => set({ mode }),

      recordSubmission: (problemId, patternSlug, difficulty, attempts, timeTaken, result) => set((state) => {
        const now = Date.now();
        const newHistory = [...state.submissionHistory, { problemId, attempts, timeTaken, result, timestamp: now }];
        
        let newSolved = [...state.solvedProblems];
        let newXP = state.totalXP;
        let newPatternStats = { ...state.patternStats };
        let newRevision = [...state.revisionQueue];

        // Handle Pattern Stats Logic
        if (patternSlug) {
          const stats = newPatternStats[patternSlug] || { solved: 0, attempted: 0, accuracy: 0 };
          stats.attempted += 1;
          
          if (result === "Accepted" && !state.solvedProblems.includes(problemId)) {
            stats.solved += 1;
          }
          
          // Accuracy = (solved / attempted) * 100
          stats.accuracy = Math.round((stats.solved / stats.attempted) * 100);
          newPatternStats[patternSlug] = stats;
        }

        // Handle Solving & XP Logic
        if (result === "Accepted" && !state.solvedProblems.includes(problemId)) {
          newSolved.push(problemId);
          
          // Remove from revision queue when solved
          newRevision = newRevision.filter(id => id !== problemId);
          
          let xpGain = 10;
          const diff = difficulty.toLowerCase();
          if (diff === "medium") xpGain = 25;
          if (diff === "tough" || diff === "hard") xpGain = 50;
          newXP += xpGain;
        } else if (result !== "Accepted" && !state.solvedProblems.includes(problemId)) {
          // Add to revision queue if failed and not yet solved
          if (!newRevision.includes(problemId)) {
            newRevision.push(problemId);
          }
        }

        const newLevel = calculateLevel(newXP);
        
        // Inline achievement check logic for the new state
        const newAchievements = [...state.achievements];
        let changed = false;

        if (state.completedTopics.length >= 1 && !newAchievements.includes("First Topic Completed")) {
          newAchievements.push("First Topic Completed");
          changed = true;
        }
        if (state.streakDays >= 5 && !newAchievements.includes("5-Day Streak")) {
          newAchievements.push("5-Day Streak");
          changed = true;
        }
        if (newSolved.length >= 100 && !newAchievements.includes("Centurion (100 Solved)")) {
          newAchievements.push("Centurion (100 Solved)");
          changed = true;
        }
        const hasDP = newSolved.some(p => p.includes("dp") || p.includes("climbing-stairs"));
        if (hasDP && !newAchievements.includes("Dynamic Thinker")) {
          newAchievements.push("Dynamic Thinker");
          changed = true;
        }

        return {
          submissionHistory: newHistory,
          solvedProblems: newSolved,
          totalXP: newXP,
          level: newLevel,
          patternStats: newPatternStats,
          revisionQueue: newRevision,
          achievements: newAchievements
        };
      }),

      markProblemSolved: (problemId, difficulty, patternSlug) => {
        get().recordSubmission(problemId, patternSlug, difficulty, 1, 0, "Accepted");
      },

      removeFromRevision: (problemId) => set((state) => ({
        revisionQueue: state.revisionQueue.filter(id => id !== problemId)
      })),

      markTopicComplete: (slug) => set((state) => {
        if (state.completedTopics.includes(slug)) return state;
        const newXP = state.totalXP + 20;
        const newLevel = calculateLevel(newXP);
        return { 
          completedTopics: [...state.completedTopics, slug], 
          totalXP: newXP,
          level: newLevel 
        };
      }),

      saveNote: (slug, note) => set((state) => ({
        notes: { ...state.notes, [slug]: note }
      })),

      updateStreak: () => set((state) => {
        const today = new Date().toISOString().split('T')[0];
        if (state.lastActiveDate === today) return state;

        const lastActive = new Date(state.lastActiveDate);
        const current = new Date(today);
        const diffTime = Math.abs(current.getTime() - lastActive.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        let newStreak = state.streakDays;
        let xpBonus = 0;

        if (diffDays === 1) {
          newStreak += 1;
          if (newStreak % 7 === 0) xpBonus = 100;
        } else {
          newStreak = 1;
        }

        const newXP = state.totalXP + xpBonus;
        return {
          streakDays: newStreak,
          lastActiveDate: today,
          totalXP: newXP,
          level: calculateLevel(newXP)
        };
      }),

      checkAchievements: () => set((state) => {
        const newAchievements = [...state.achievements];
        let changed = false;

        if (state.completedTopics.length >= 1 && !newAchievements.includes("First Topic Completed")) {
          newAchievements.push("First Topic Completed");
          changed = true;
        }
        if (state.streakDays >= 5 && !newAchievements.includes("5-Day Streak")) {
          newAchievements.push("5-Day Streak");
          changed = true;
        }
        if (state.solvedProblems.length >= 100 && !newAchievements.includes("Centurion (100 Solved)")) {
          newAchievements.push("Centurion (100 Solved)");
          changed = true;
        }
        
        // Find if any DP problem is solved (assume any problem with 'dp' in its ID or pattern)
        const hasDP = state.solvedProblems.some(p => p.includes("dp") || p.includes("climbing-stairs"));
        if (hasDP && !newAchievements.includes("Dynamic Thinker")) {
          newAchievements.push("Dynamic Thinker");
          changed = true;
        }

        if (changed) return { achievements: newAchievements };
        return state;
      })
    }),
    {
      name: 'dsa-mastery-v8', // Wipes old state
    }
  )
);
