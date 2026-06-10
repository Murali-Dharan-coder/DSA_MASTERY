export interface CorePattern {
  slug: string;
  name: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  whenToUse: string;
  intuition: string;
  approachSteps: string[];
  commonMistakes: string[];
  complexity: { time: string; space: string };
}

export const corePatterns: Record<string, CorePattern> = {
  "sliding-window": {
    slug: "sliding-window",
    name: "Sliding Window",
    difficulty: "Beginner",
    whenToUse: "When you need to find a subarray, substring, or a continuous sequence that satisfies a certain condition (e.g., max sum, shortest length).",
    intuition: "Instead of recalculating the sum/condition for every overlapping subarray (which takes O(N^2)), maintain a 'window' of elements. Slide the window by adding the next element and removing the oldest, reducing the time to O(N).",
    approachSteps: [
      "Initialize two pointers (left and right) at the start of the array to form a window.",
      "Expand the window by moving 'right' and adding elements to the current state (e.g., sum).",
      "If the window violates the condition (e.g., sum > target), shrink it by moving 'left' until the condition is met.",
      "Update the answer (e.g., max length) during each valid window state."
    ],
    commonMistakes: [
      "Shrinking the window too late or too early.",
      "Updating the answer at the wrong time (e.g., when the window is invalid).",
      "Off-by-one errors when calculating the window length (right - left + 1)."
    ],
    complexity: { time: "O(N)", space: "O(1) or O(K) depending on state tracked" }
  },
  "two-pointer": {
    slug: "two-pointer",
    name: "Two Pointer",
    difficulty: "Beginner",
    whenToUse: "When dealing with sorted arrays/linked lists, or when you need to find pairs, reverse structures, or partition data.",
    intuition: "Use two pointers moving through the data structure in a coordinated way (e.g., opposite ends moving inward, or same end moving at different speeds) to eliminate redundant comparisons.",
    approachSteps: [
      "Identify if the pointers should start at opposite ends or the same end.",
      "Determine the condition for moving each pointer (e.g., if sum < target, move left pointer right).",
      "Loop until the pointers cross or meet.",
      "Process the elements at the pointers during each step."
    ],
    commonMistakes: [
      "Forgetting that the array MUST be sorted for many two-pointer tricks.",
      "Infinite loops if pointers aren't updated correctly.",
      "Missing edge cases like arrays with less than 2 elements."
    ],
    complexity: { time: "O(N)", space: "O(1)" }
  },
  "binary-search-answer": {
    slug: "binary-search-answer",
    name: "Binary Search (on Answer)",
    difficulty: "Intermediate",
    whenToUse: "When you need to find a min/max value that satisfies a monotonic condition (e.g., minimum capacity to ship packages within D days).",
    intuition: "If a condition is true for a value X, and also true for all values > X, then the search space is monotonic. We can binary search the answer directly instead of checking sequentially.",
    approachSteps: [
      "Define the search space: low (best case) and high (worst case).",
      "Write a helper function isValid(mid) that checks if the condition holds for a given answer.",
      "While low <= high, calculate mid.",
      "If isValid(mid) is true, record mid as a potential answer and try to find a better one (e.g., search left).",
      "If false, search the other half (e.g., search right)."
    ],
    commonMistakes: [
      "Incorrect helper function logic.",
      "Setting the initial high value too low.",
      "Off-by-one errors in the while loop condition (low < high vs low <= high)."
    ],
    complexity: { time: "O(N * log(High - Low))", space: "O(1)" }
  },
  "dp-1d": {
    slug: "dp-1d",
    name: "Dynamic Programming (1D)",
    difficulty: "Intermediate",
    whenToUse: "When the problem requires finding optimal substructures or counting ways, and decisions depend only on a single parameter (e.g., index).",
    intuition: "Overlapping subproblems mean recursion will recalculate the same states. Store the results in a 1D array to save time (memoization), or build the array iteratively from the ground up (tabulation).",
    approachSteps: [
      "Define the state: what does dp[i] represent?",
      "Find the recurrence relation: how does dp[i] depend on previous states?",
      "Identify the base cases (e.g., dp[0] and dp[1]).",
      "Decide on memoization (top-down) or tabulation (bottom-up).",
      "Optimize space if possible (e.g., if dp[i] only depends on dp[i-1] and dp[i-2], just use two variables)."
    ],
    commonMistakes: [
      "Incorrect recurrence relation.",
      "Missing base cases leading to ArrayOutOfBounds or infinite recursion.",
      "Not optimizing space when building iteratively."
    ],
    complexity: { time: "O(N)", space: "O(N) or O(1)" }
  }
};
