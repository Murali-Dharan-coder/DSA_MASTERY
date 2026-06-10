import { UserState } from "./store";
import { striverSheet, SheetProblem } from "./data/sheet";
import { corePatterns } from "./data/patterns";

export function getNextProblem(state: UserState): SheetProblem | null {
  const { solvedProblems, patternStats, submissionHistory } = state;

  // 1. Identify Weak Patterns
  // A pattern is weak if accuracy < 50% and it has been attempted at least once.
  const weakPatterns = Object.keys(patternStats).filter(
    slug => patternStats[slug].attempted > 0 && patternStats[slug].accuracy < 50
  );

  if (weakPatterns.length > 0) {
    // Sort weak patterns by lowest accuracy
    weakPatterns.sort((a, b) => patternStats[a].accuracy - patternStats[b].accuracy);
    
    // Find the first unsolved problem in the weakest pattern
    for (const slug of weakPatterns) {
      const weakProblem = striverSheet.find(
        p => p.patternSlug === slug && !solvedProblems.includes(p.id)
      );
      if (weakProblem) return weakProblem;
    }
  }

  // 2. Identify Recently Failed Problems
  // Find problems in submission history that were not "Accepted" and are still not solved.
  // Sort by most recent first.
  const failedSubmissions = [...submissionHistory]
    .filter(sub => sub.result !== "Accepted" && !solvedProblems.includes(sub.problemId))
    .sort((a, b) => b.timestamp - a.timestamp);

  if (failedSubmissions.length > 0) {
    const failedProblemId = failedSubmissions[0].problemId;
    const failedProblem = striverSheet.find(p => p.id === failedProblemId);
    if (failedProblem) return failedProblem;
  }

  // 3. Fallback to strict Difficulty Progression & Order
  // The striverSheet is already ordered by difficulty/pattern progression.
  // Just find the first unsolved core problem.
  const nextCore = striverSheet.find(p => p.isCore && !solvedProblems.includes(p.id));
  if (nextCore) return nextCore;

  // If all core problems are solved, find ANY unsolved problem.
  const nextAny = striverSheet.find(p => !solvedProblems.includes(p.id));
  if (nextAny) return nextAny;

  return null; // All mastered!
}
