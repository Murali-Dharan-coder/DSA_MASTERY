export type Difficulty = "Easy" | "Medium" | "Tough" | "easy" | "medium" | "hard";

export interface TestCase {
  input: string;
  expected: string;
  hidden: boolean;
}

export interface SolutionStep {
  name: string;      // e.g. "Brute Force", "Better", "Optimal"
  time: string;
  space: string;
  code: string;
}

export interface SheetProblem {
  id: string;        // "two-sum"
  title: string;     // "Two Sum"
  difficulty: Difficulty;
  patternSlug: string; 
  subPattern?: string;
  order: number;
  isCore: boolean;
  link: string;
  platform: string;
  
  tags: string[];
  companies?: string[];
  frequency: "high" | "medium" | "low";
  hints: string[];
  variants?: string[]; // Related problem IDs
  
  description: string;
  starterCode: string;
  driverCode?: string;
  
  testCases: TestCase[];
  
  // Full solution breakdown (can be optional for placeholders)
  solutions?: {
    brute?: SolutionStep;
    better?: SolutionStep;
    optimal?: SolutionStep;
    explanation?: string;
  };
}

export const striverSheet: SheetProblem[] = [
  // ─── PATTERN: Two Pointer ──────────────────────────────────────────
  {
    id: "two-sum",
    title: "Two Sum",
    difficulty: "Easy",
    patternSlug: "two-pointer",
    order: 1,
    isCore: true,
    link: "https://leetcode.com/problems/two-sum/",
    platform: "LeetCode",
    tags: ["Array", "Hash Table"],
    frequency: "high",
    companies: ["Amazon", "Google", "Microsoft"],
    hints: [
      "Use a HashMap to store the complement of each number.",
      "Check if the complement (target - current) exists in the map while iterating."
    ],
    description: "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.",
    starterCode: `class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Your code here\n        return new int[]{};\n    }\n}`,
    testCases: [
      { input: "4\n2 7 11 15\n9", expected: "0 1", hidden: false }, // Format: size \n elements \n target -> handled by Judge0 wrapper later
      { input: "3\n3 2 4\n6", expected: "1 2", hidden: false },
      { input: "2\n3 3\n6", expected: "0 1", hidden: true }
    ],
    driverCode: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int t = sc.nextInt();\n        Solution sol = new Solution();\n        while(t-- > 0) {\n            int n = sc.nextInt();\n            int[] nums = new int[n];\n            for(int i=0; i<n; i++) nums[i] = sc.nextInt();\n            int target = sc.nextInt();\n            int[] res = sol.twoSum(nums, target);\n            if (res == null || res.length == 0) System.out.println("");\n            else {\n                for(int i=0; i<res.length; i++) {\n                    System.out.print(res[i] + (i == res.length-1 ? "" : " "));\n                }\n                System.out.println();\n            }\n            System.out.println("===TC_END===");\n        }\n    }\n}`,
    solutions: {
      brute: {
        name: "Brute Force",
        time: "O(N^2)", space: "O(1)",
        code: `class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        for (int i = 0; i < nums.length; i++) {\n            for (int j = i + 1; j < nums.length; j++) {\n                if (nums[i] + nums[j] == target) {\n                    return new int[]{i, j};\n                }\n            }\n        }\n        return new int[]{};\n    }\n}`
      },
      better: {
        name: "Two Pass HashMap",
        time: "O(N)", space: "O(N)",
        code: `import java.util.HashMap;\nclass Solution {\n    public int[] twoSum(int[] nums, int target) {\n        HashMap<Integer, Integer> map = new HashMap<>();\n        for (int i = 0; i < nums.length; i++) {\n            map.put(nums[i], i);\n        }\n        for (int i = 0; i < nums.length; i++) {\n            int complement = target - nums[i];\n            if (map.containsKey(complement) && map.get(complement) != i) {\n                return new int[]{i, map.get(complement)};\n            }\n        }\n        return new int[]{};\n    }\n}`
      },
      optimal: {
        name: "One Pass HashMap",
        time: "O(N)", space: "O(N)",
        code: `import java.util.HashMap;\nclass Solution {\n    public int[] twoSum(int[] nums, int target) {\n        HashMap<Integer, Integer> map = new HashMap<>();\n        for (int i = 0; i < nums.length; i++) {\n            int complement = target - nums[i];\n            if (map.containsKey(complement)) {\n                return new int[]{map.get(complement), i};\n            }\n            map.put(nums[i], i);\n        }\n        return new int[]{};\n    }\n}`
      },
      explanation: "We can trade space for time. Instead of searching the array for the complement, we store seen elements in a HashMap. As we iterate, if target - currentElement exists in the map, we found our pair."
    }
  },
  {
    id: "three-sum",
    title: "3Sum",
    difficulty: "Medium",
    patternSlug: "two-pointer",
    order: 2,
    isCore: true,
    link: "https://leetcode.com/problems/3sum/",
    platform: "LeetCode",
    tags: ["Array", "Two Pointers", "Sorting"],
    frequency: "high",
    companies: ["Amazon", "Google", "Facebook"],
    hints: ["Sort the array first to handle duplicates easily.", "Use Two Pointers to find a pair that sums to -nums[i]."],
    description: "Given an integer array nums, return all the triplets [nums[i], nums[j], nums[k]] such that i != j, i != k, and j != k, and nums[i] + nums[j] + nums[k] == 0. Notice that the solution set must not contain duplicate triplets.",
    starterCode: `import java.util.*;\nclass Solution {\n    public List<List<Integer>> threeSum(int[] nums) {\n        \n        return new ArrayList<>();\n    }\n}`,
    testCases: [
      { input: "6\n-1 0 1 2 -1 -4", expected: "-1 -1 2\n-1 0 1", hidden: false }
    ],
    driverCode: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if(!sc.hasNextInt()) return;\n        int t = sc.nextInt();\n        Solution sol = new Solution();\n        while(t-- > 0) {\n            int n = sc.nextInt();\n            int[] nums = new int[n];\n            for(int i=0; i<n; i++) nums[i] = sc.nextInt();\n            List<List<Integer>> res = sol.threeSum(nums);\n            if(res == null || res.size() == 0) System.out.println("");\n            else {\n                for(List<Integer> list : res) {\n                    for(int i=0; i<list.size(); i++) {\n                        System.out.print(list.get(i) + (i == list.size()-1 ? "" : " "));\n                    }\n                    System.out.println();\n                }\n            }\n            System.out.println("===TC_END===");\n        }\n    }\n}`,
    solutions: {
      optimal: {
        name: "Sort + Two Pointers",
        time: "O(N^2)", space: "O(1) auxiliary",
        code: `import java.util.*;\nclass Solution {\n    public List<List<Integer>> threeSum(int[] nums) {\n        List<List<Integer>> res = new ArrayList<>();\n        Arrays.sort(nums);\n        for(int i=0; i<nums.length-2; i++) {\n            if(i>0 && nums[i] == nums[i-1]) continue; // skip duplicates\n            int left = i+1, right = nums.length-1;\n            while(left < right) {\n                int sum = nums[i] + nums[left] + nums[right];\n                if(sum == 0) {\n                    res.add(Arrays.asList(nums[i], nums[left], nums[right]));\n                    left++; right--;\n                    while(left < right && nums[left] == nums[left-1]) left++;\n                    while(left < right && nums[right] == nums[right+1]) right--;\n                } else if (sum < 0) {\n                    left++;\n                } else {\n                    right--;\n                }\n            }\n        }\n        return res;\n    }\n}`
      },
      explanation: "Sorting the array first makes it easy to skip duplicates and allows us to use the Two Pointer technique on the remaining part of the array to find pairs that sum to -nums[i]."
    }
  },

  // ─── PATTERN: Sliding Window ──────────────────────────────────────────
  {
    id: "max-consecutive-ones-iii",
    title: "Max Consecutive Ones III",
    difficulty: "Medium",
    patternSlug: "sliding-window",
    order: 3,
    isCore: true,
    link: "https://leetcode.com/problems/max-consecutive-ones-iii/",
    platform: "LeetCode",
    tags: ["Array", "Sliding Window"],
    frequency: "medium",
    companies: ["Amazon", "Google"],
    hints: ["Maintain a window with at most k zeros.", "Expand the right boundary and shrink the left when zeros > k."],
    description: "Given a binary array nums and an integer k, return the maximum number of consecutive 1's in the array if you can flip at most k 0's.",
    starterCode: `class Solution {\n    public int longestOnes(int[] nums, int k) {\n        \n        return 0;\n    }\n}`,
    testCases: [
      { input: "11\n1 1 1 0 0 0 1 1 1 1 0\n2", expected: "6", hidden: false },
      { input: "19\n0 0 1 1 0 0 1 1 1 0 1 1 0 0 0 1 1 1 1\n3", expected: "10", hidden: false }
    ],
    driverCode: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if(!sc.hasNextInt()) return;\n        int t = sc.nextInt();\n        Solution sol = new Solution();\n        while(t-- > 0) {\n            int n = sc.nextInt();\n            int[] nums = new int[n];\n            for(int i=0; i<n; i++) nums[i] = sc.nextInt();\n            int k = sc.nextInt();\n            System.out.println(sol.longestOnes(nums, k));\n            System.out.println("===TC_END===");\n        }\n    }\n}`,
    solutions: {
      optimal: {
        name: "Variable Sliding Window",
        time: "O(N)", space: "O(1)",
        code: `class Solution {\n    public int longestOnes(int[] nums, int k) {\n        int left = 0, right = 0, zeros = 0, maxLen = 0;\n        while (right < nums.length) {\n            if (nums[right] == 0) zeros++;\n            while (zeros > k) {\n                if (nums[left] == 0) zeros--;\n                left++;\n            }\n            maxLen = Math.max(maxLen, right - left + 1);\n            right++;\n        }\n        return maxLen;\n    }\n}`
      },
      explanation: "Maintain a sliding window [left, right]. As right expands, if it encounters a 0, increment a counter. If the counter exceeds k, we must shrink the window from the left until the counter is valid again. Update the max length at each valid step."
    }
  },

  // ─── PATTERN: DP 1D ──────────────────────────────────────────
  {
    id: "climbing-stairs",
    title: "Climbing Stairs",
    difficulty: "Easy",
    patternSlug: "dp-1d",
    order: 4,
    isCore: true,
    link: "https://leetcode.com/problems/climbing-stairs/",
    platform: "LeetCode",
    tags: ["DP", "Math"],
    frequency: "high",
    companies: ["Amazon", "Google", "Microsoft"],
    hints: ["To reach step n, you can come from n-1 or n-2.", "This is similar to the Fibonacci sequence."],
    description: "You are climbing a staircase. It takes n steps to reach the top. Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?",
    starterCode: `class Solution {\n    public int climbStairs(int n) {\n        \n        return 0;\n    }\n}`,
    testCases: [
      { input: "2", expected: "2", hidden: false },
      { input: "3", expected: "3", hidden: false },
      { input: "4", expected: "5", hidden: true },
      { input: "45", expected: "1836311903", hidden: true }
    ],
    driverCode: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if(!sc.hasNextInt()) return;\n        int t = sc.nextInt();\n        Solution sol = new Solution();\n        while(t-- > 0) {\n            int n = sc.nextInt();\n            System.out.println(sol.climbStairs(n));\n            System.out.println("===TC_END===");\n        }\n    }\n}`,
    solutions: {
      brute: {
        name: "Pure Recursion",
        time: "O(2^N)", space: "O(N)",
        code: `class Solution {\n    public int climbStairs(int n) {\n        if (n <= 2) return n;\n        return climbStairs(n - 1) + climbStairs(n - 2);\n    }\n}`
      },
      better: {
        name: "Memoization (Top-Down)",
        time: "O(N)", space: "O(N)",
        code: `class Solution {\n    public int climbStairs(int n) {\n        int[] memo = new int[n + 1];\n        return helper(n, memo);\n    }\n    private int helper(int n, int[] memo) {\n        if (n <= 2) return n;\n        if (memo[n] != 0) return memo[n];\n        memo[n] = helper(n - 1, memo) + helper(n - 2, memo);\n        return memo[n];\n    }\n}`
      },
      optimal: {
        name: "Space-Optimized Iterative",
        time: "O(N)", space: "O(1)",
        code: `class Solution {\n    public int climbStairs(int n) {\n        if (n <= 2) return n;\n        int prev2 = 1, prev1 = 2;\n        for (int i = 3; i <= n; i++) {\n            int curr = prev1 + prev2;\n            prev2 = prev1;\n            prev1 = curr;\n        }\n        return prev1;\n    }\n}`
      },
      explanation: "Since to reach step N you must come from step N-1 or N-2, ways(N) = ways(N-1) + ways(N-2). We don't need a full array to store history, just the last two values."
    }
  },

  // --- Placeholders for remaining Striver Sheet ---
  {
    id: "longest-substring-without-repeating-characters",
    title: "Longest Substring Without Repeats",
    difficulty: "Medium",
    patternSlug: "sliding-window",
    order: 5,
    isCore: false,
    link: "https://leetcode.com/problems/longest-substring-without-repeating-characters/",
    platform: "LeetCode",
    tags: ["String", "Sliding Window", "Hash Table"],
    frequency: "high",
    companies: ["Amazon", "Google", "Facebook"],
    hints: ["Use a sliding window and a set to track seen characters.", "Update the left boundary when a duplicate is found."],
    description: "Given a string s, find the length of the longest substring without repeating characters.",
    starterCode: `class Solution {\n    public int lengthOfLongestSubstring(String s) {\n        return 0;\n    }\n}`,
    testCases: [],
  },
  {
    id: "container-with-most-water",
    title: "Container With Most Water",
    difficulty: "Medium",
    patternSlug: "two-pointer",
    order: 6,
    isCore: false,
    link: "https://leetcode.com/problems/container-with-most-water/",
    platform: "LeetCode",
    tags: ["Array", "Two Pointers"],
    frequency: "high",
    companies: ["Amazon", "Google", "Adobe"],
    hints: ["Use two pointers starting at both ends.", "Move the pointer pointing to the shorter line to potentially find a taller one."],
    description: "Find two lines that together with the x-axis form a container, such that the container contains the most water.",
    starterCode: `class Solution {\n    public int maxArea(int[] height) {\n        return 0;\n    }\n}`,
    testCases: [],
  },
  {
    id: "capacity-to-ship-packages",
    title: "Capacity To Ship Packages Within D Days",
    difficulty: "Medium",
    patternSlug: "binary-search-answer",
    order: 7,
    isCore: false,
    link: "https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/",
    platform: "LeetCode",
    tags: ["Array", "Binary Search"],
    frequency: "medium",
    companies: ["Google", "Amazon"],
    hints: ["Binary search on the capacity range [max(weights), sum(weights)].", "For a middle capacity, check if it's possible to ship within D days."],
    description: "Find the minimum capacity required to ship all packages within D days.",
    starterCode: `class Solution {\n    public int shipWithinDays(int[] weights, int days) {\n        return 0;\n    }\n}`,
    testCases: [],
  },
  // ─── PATTERN: Trees ──────────────────────────────────────────
  {
    id: "max-depth-binary-tree",
    title: "Maximum Depth of Binary Tree",
    difficulty: "Easy",
    patternSlug: "binary-tree",
    order: 8,
    isCore: true,
    link: "https://leetcode.com/problems/maximum-depth-of-binary-tree/",
    platform: "LeetCode",
    tags: ["Tree", "DFS", "Binary Tree"],
    frequency: "high",
    companies: ["Amazon", "Google", "Microsoft"],
    hints: ["The max depth is 1 + max(left_depth, right_depth).", "Use recursion or level-order traversal."],
    description: "Given the root of a binary tree, return its maximum depth. A binary tree's maximum depth is the number of nodes along the longest path from the root node down to the farthest leaf node.",
    starterCode: `/**\n * Definition for a binary tree node.\n * public class TreeNode {\n *     int val;\n *     TreeNode left;\n *     TreeNode right;\n *     TreeNode() {}\n *     TreeNode(int val) { this.val = val; }\n *     TreeNode(int val, TreeNode left, TreeNode right) {\n *         this.val = val;\n *         this.left = left;\n *         this.right = right;\n *     }\n * }\n */\nclass Solution {\n    public int maxDepth(TreeNode root) {\n        return 0;\n    }\n}`,
    testCases: [],
  },
  {
    id: "binary-tree-level-order",
    title: "Binary Tree Level Order Traversal",
    difficulty: "Medium",
    patternSlug: "binary-tree",
    order: 9,
    isCore: true,
    link: "https://leetcode.com/problems/binary-tree-level-order-traversal/",
    platform: "LeetCode",
    tags: ["Tree", "BFS", "Binary Tree"],
    frequency: "high",
    companies: ["Amazon", "Google", "Facebook"],
    hints: ["Use a queue for level-order traversal.", "In each step, process all nodes currently in the queue."],
    description: "Given the root of a binary tree, return the level order traversal of its nodes' values. (i.e., from left to right, level by level).",
    starterCode: `import java.util.*;\nclass Solution {\n    public List<List<Integer>> levelOrder(TreeNode root) {\n        return new ArrayList<>();\n    }\n}`,
    testCases: [],
  },
  {
    id: "validate-bst",
    title: "Validate Binary Search Tree",
    difficulty: "Medium",
    patternSlug: "bst",
    order: 10,
    isCore: true,
    link: "https://leetcode.com/problems/validate-binary-search-tree/",
    platform: "LeetCode",
    tags: ["Tree", "DFS", "Binary Search Tree"],
    frequency: "high",
    companies: ["Amazon", "Google", "Microsoft"],
    hints: ["A BST is valid if all nodes in the left subtree are less and all nodes in right subtree are greater.", "Pass min and max bounds during recursion."],
    description: "Given the root of a binary tree, determine if it is a valid binary search tree (BST).",
    starterCode: `class Solution {\n    public boolean isValidBST(TreeNode root) {\n        return true;\n    }\n}`,
    testCases: [],
  },
  {
    id: "lowest-common-ancestor-tree",
    title: "Lowest Common Ancestor of a Binary Tree",
    difficulty: "Medium",
    patternSlug: "binary-tree",
    order: 11,
    isCore: true,
    link: "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/",
    platform: "LeetCode",
    tags: ["Tree", "DFS", "Binary Tree"],
    frequency: "high",
    companies: ["Amazon", "Facebook", "Microsoft"],
    hints: ["If current node is p or q, return it.", "Recurse on left and right subtrees. If both return non-null, current node is LCA."],
    description: "Given a binary tree, find the lowest common ancestor (LCA) of two given nodes in the tree.",
    starterCode: `class Solution {\n    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {\n        return root;\n    }\n}`,
    testCases: [],
  },

  // ─── PATTERN: Arrays (+5) ──────────────────────────────────────────
  {
    id: "contains-duplicate",
    title: "Contains Duplicate",
    difficulty: "Easy",
    patternSlug: "arrays",
    order: 101,
    isCore: true,
    link: "https://leetcode.com/problems/contains-duplicate/",
    platform: "LeetCode",
    tags: ["Array", "Hash Table"],
    frequency: "high",
    companies: ["Amazon", "Google", "Microsoft"],
    hints: ["Try using a HashSet to track seen elements.", "If the set already contains the number, return true."],
    description: "Given an integer array nums, return true if any value appears at least twice in the array, and return false if every element is distinct.",
    starterCode: `class Solution {\n    public boolean containsDuplicate(int[] nums) {\n        // Your code here\n        return false;\n    }\n}`,
    testCases: [
      { input: "4\n1 2 3 1", expected: "true", hidden: false },
      { input: "4\n1 2 3 4", expected: "false", hidden: false },
      { input: "10\n1 1 1 3 3 4 3 2 4 2", expected: "true", hidden: true }
    ],
    solutions: {
      optimal: {
        name: "HashSet Approach",
        time: "O(n)",
        space: "O(n)",
        code: `public boolean containsDuplicate(int[] nums) {\n    Set<Integer> set = new HashSet<>();\n    for (int x : nums) {\n        if (!set.add(x)) return true;\n    }\n    return false;\n}`
      },
      explanation: "We iterate through the array and store each element in a HashSet. If we find an element already in the set, we've found a duplicate."
    }
  },
  {
    id: "valid-anagram",
    title: "Valid Anagram",
    difficulty: "Easy",
    patternSlug: "arrays",
    order: 102,
    isCore: false,
    link: "https://leetcode.com/problems/valid-anagram/",
    platform: "LeetCode",
    tags: ["String", "Hash Table"],
    frequency: "high",
    companies: ["Google", "Uber"],
    hints: ["Count characters in both strings.", "Check if character counts match exactly."],
    description: "Given two strings s and t, return true if t is an anagram of s, and false otherwise.",
    starterCode: `class Solution {\n    public boolean isAnagram(String s, String t) {\n        // Your code here\n        return false;\n    }\n}`,
    testCases: [
      { input: "anagram\nnagaram", expected: "true", hidden: false },
      { input: "rat\ncar", expected: "false", hidden: false }
    ]
  },
  {
    id: "group-anagrams",
    title: "Group Anagrams",
    difficulty: "Medium",
    patternSlug: "arrays",
    order: 103,
    isCore: true,
    link: "https://leetcode.com/problems/group-anagrams/",
    platform: "LeetCode",
    tags: ["Array", "String", "Hash Table"],
    frequency: "medium",
    companies: ["Amazon", "Microsoft"],
    hints: ["Use a sorted string as a key in a HashMap.", "The value should be a list of original strings."],
    description: "Given an array of strings, group the anagrams together. You can return the answer in any order.",
    starterCode: `class Solution {\n    public List<List<String>> groupAnagrams(String[] strs) {\n        // Your code here\n        return new ArrayList<>();\n    }\n}`,
    testCases: [
      { input: "6\neat tea tan ate nat bat", expected: "[[\"eat\",\"tea\",\"ate\"],[\"tan\",\"nat\"],[\"bat\"]]", hidden: false }
    ]
  },
  {
    id: "top-k-frequent",
    title: "Top K Frequent Elements",
    difficulty: "Medium",
    patternSlug: "arrays",
    order: 104,
    isCore: true,
    link: "https://leetcode.com/problems/top-k-frequent-elements/",
    platform: "LeetCode",
    tags: ["Array", "Heap", "Bucket Sort"],
    frequency: "high",
    companies: ["Amazon", "Bloomberg"],
    hints: ["Count frequencies using a map.", "Use a min-priority queue of size K or bucket sort."],
    description: "Given an integer array nums and an integer k, return the k most frequent elements. You may return the answer in any order.",
    starterCode: `class Solution {\n    public int[] topKFrequent(int[] nums, int k) {\n        // Your code here\n        return new int[]{};\n    }\n}`,
    testCases: [
      { input: "6\n1 1 1 2 2 3\n2", expected: "1 2", hidden: false }
    ]
  },
  {
    id: "product-except-self",
    title: "Product of Array Except Self",
    difficulty: "Medium",
    patternSlug: "arrays",
    order: 105,
    isCore: true,
    link: "https://leetcode.com/problems/product-of-array-except-self/",
    platform: "LeetCode",
    tags: ["Array", "Prefix Sum"],
    frequency: "high",
    companies: ["Amazon", "Facebook", "Apple"],
    hints: ["Use prefix and suffix products.", "Try to do it in O(1) extra space excluding result."],
    description: "Given an integer array nums, return an array answer such that answer[i] is equal to the product of all the elements of nums except nums[i]. Must run in O(n) time without division.",
    starterCode: `class Solution {\n    public int[] productExceptSelf(int[] nums) {\n        // Your code here\n        return new int[]{};\n    }\n}`,
    testCases: [
      { input: "4\n1 2 3 4", expected: "24 12 8 6", hidden: false }
    ]
  },

  // ─── PATTERN: Sliding Window (+5) ──────────────────────────────────
  {
    id: "buy-sell-stock",
    title: "Best Time to Buy and Sell Stock",
    difficulty: "Easy",
    patternSlug: "sliding-window",
    order: 201,
    isCore: true,
    link: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock/",
    platform: "LeetCode",
    tags: ["Array", "Dynamic Programming"],
    frequency: "high",
    companies: ["Amazon", "Google", "Goldman Sachs"],
    hints: ["Keep track of the minimum price seen so far.", "Update max profit if (current price - min price) is larger."],
    description: "You are given an array prices where prices[i] is the price of a given stock on the i-th day. Return the maximum profit you can achieve.",
    starterCode: `class Solution {\n    public int maxProfit(int[] prices) {\n        // Your code here\n        return 0;\n    }\n}`,
    testCases: [
      { input: "6\n7 1 5 3 6 4", expected: "5", hidden: false },
      { input: "5\n7 6 4 3 1", expected: "0", hidden: false }
    ]
  },
  {
    id: "longest-substring",
    title: "Longest Substring Without Repeating Characters",
    difficulty: "Medium",
    patternSlug: "sliding-window",
    order: 202,
    isCore: true,
    link: "https://leetcode.com/problems/longest-substring-without-repeating-characters/",
    platform: "LeetCode",
    tags: ["Hash Table", "String", "Sliding Window"],
    frequency: "high",
    companies: ["Google", "Amazon", "Adobe"],
    hints: ["Use a sliding window with two pointers.", "Store character indices in a map to jump the left pointer."],
    description: "Given a string s, find the length of the longest substring without repeating characters.",
    starterCode: `class Solution {\n    public int lengthOfLongestSubstring(String s) {\n        // Your code here\n        return 0;\n    }\n}`,
    testCases: [
      { input: "abcabcbb", expected: "3", hidden: false },
      { input: "bbbbb", expected: "1", hidden: false },
      { input: "pwwkew", expected: "3", hidden: true }
    ]
  },
  {
    id: "longest-repeating-replacement",
    title: "Longest Repeating Character Replacement",
    difficulty: "Medium",
    patternSlug: "sliding-window",
    order: 203,
    isCore: false,
    link: "https://leetcode.com/problems/longest-repeating-character-replacement/",
    platform: "LeetCode",
    tags: ["Hash Table", "String", "Sliding Window"],
    frequency: "medium",
    companies: ["Google", "Amazon"],
    hints: ["Window size - max frequency count <= k.", "Expand window right and shrink from left when condition fails."],
    description: "You are given a string s and an integer k. You can choose any character of the string and change it to any other uppercase English character. Return the length of the longest substring containing the same letter you can get after performing k replacements.",
    starterCode: `class Solution {\n    public int characterReplacement(String s, int k) {\n        // Your code here\n        return 0;\n    }\n}`,
    testCases: [
      { input: "ABAB\n2", expected: "4", hidden: false },
      { input: "AABABBA\n1", expected: "4", hidden: false }
    ]
  },
  {
    id: "permutation-in-string",
    title: "Permutation in String",
    difficulty: "Medium",
    patternSlug: "sliding-window",
    order: 204,
    isCore: false,
    link: "https://leetcode.com/problems/permutation-in-string/",
    platform: "LeetCode",
    tags: ["Hash Table", "Two Pointers", "String", "Sliding Window"],
    frequency: "medium",
    companies: ["Microsoft", "Amazon"],
    hints: ["The window size must be equal to s1 length.", "Maintain character counts and compare with s1 count."],
    description: "Given two strings s1 and s2, return true if s2 contains a permutation of s1, or false otherwise.",
    starterCode: `class Solution {\n    public boolean checkInclusion(String s1, String s2) {\n        // Your code here\n        return false;\n    }\n}`,
    testCases: [
      { input: "ab\neidbaooo", expected: "true", hidden: false },
      { input: "ab\neidboaoo", expected: "false", hidden: false }
    ]
  },
  {
    id: "min-window-substring",
    title: "Minimum Window Substring",
    difficulty: "Tough",
    patternSlug: "sliding-window",
    order: 205,
    isCore: true,
    link: "https://leetcode.com/problems/minimum-window-substring/",
    platform: "LeetCode",
    tags: ["Hash Table", "String", "Sliding Window"],
    frequency: "high",
    companies: ["Facebook", "LinkedIn", "Airbnb"],
    hints: ["Use a frequency map for t characters.", "Maintain a 'satisfied' counter to check if the current window is valid."],
    description: "Given two strings s and t of lengths m and n, return the minimum window substring of s such that every character in t (including duplicates) is included in the window.",
    starterCode: `class Solution {\n    public String minWindow(String s, String t) {\n        // Your code here\n        return \"\";\n    }\n}`,
    testCases: [
      { input: "ADOBECODEBANC\nABC", expected: "BANC", hidden: false },
      { input: "a\na", expected: "a", hidden: false }
    ]
  },

  // ─── PATTERN: Two Pointer (+4) ─────────────────────────────────────
  {
    id: "valid-palindrome",
    title: "Valid Palindrome",
    difficulty: "Easy",
    patternSlug: "two-pointer",
    order: 301,
    isCore: false,
    link: "https://leetcode.com/problems/valid-palindrome/",
    platform: "LeetCode",
    tags: ["Two Pointers", "String"],
    frequency: "high",
    companies: ["Facebook", "Microsoft"],
    hints: ["Clean the string (lowercase, remove non-alphanumeric).", "Use two pointers starting at ends and moving inward."],
    description: "A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward.",
    starterCode: `class Solution {\n    public boolean isPalindrome(String s) {\n        // Your code here\n        return false;\n    }\n}`,
    testCases: [
      { input: "A man, a plan, a canal: Panama", expected: "true", hidden: false },
      { input: "race a car", expected: "false", hidden: false }
    ]
  },
  {
    id: "three-sum",
    title: "3Sum",
    difficulty: "Medium",
    patternSlug: "two-pointer",
    order: 302,
    isCore: true,
    link: "https://leetcode.com/problems/3sum/",
    platform: "LeetCode",
    tags: ["Array", "Two Pointers", "Sorting"],
    frequency: "high",
    companies: ["Amazon", "Facebook", "Microsoft"],
    hints: ["Sort the array first.", "Fix one number and use Two Sum II pattern for the remaining two."],
    description: "Given an integer array nums, return all the triplets [nums[i], nums[j], nums[k]] such that i != j, i != k, and j != k, and nums[i] + nums[j] + nums[k] == 0.",
    starterCode: `class Solution {\n    public List<List<Integer>> threeSum(int[] nums) {\n        // Your code here\n        return new ArrayList<>();\n    }\n}`,
    testCases: [
      { input: "6\n-1 0 1 2 -1 -4", expected: "[[-1,-1,2],[-1,0,1]]", hidden: false }
    ]
  },
  {
    id: "container-water",
    title: "Container With Most Water",
    difficulty: "Medium",
    patternSlug: "two-pointer",
    order: 303,
    isCore: true,
    link: "https://leetcode.com/problems/container-with-most-water/",
    platform: "LeetCode",
    tags: ["Array", "Two Pointers", "Greedy"],
    frequency: "high",
    companies: ["Google", "Amazon", "Adobe"],
    hints: ["Use two pointers at the ends.", "Always move the pointer pointing to the shorter line."],
    description: "You are given an integer array height of length n. Find two lines that together with the x-axis form a container, such that the container contains the most water.",
    starterCode: `class Solution {\n    public int maxArea(int[] height) {\n        // Your code here\n        return 0;\n    }\n}`,
    testCases: [
      { input: "9\n1 8 6 2 5 4 8 3 7", expected: "49", hidden: false }
    ]
  },
  {
    id: "trapping-rain-water",
    title: "Trapping Rain Water",
    difficulty: "Tough",
    patternSlug: "two-pointer",
    order: 304,
    isCore: true,
    link: "https://leetcode.com/problems/trapping-rain-water/",
    platform: "LeetCode",
    tags: ["Array", "Two Pointers", "Stack", "Dynamic Programming"],
    frequency: "high",
    companies: ["Amazon", "Google", "Facebook"],
    hints: ["Water trapped at i = min(max_left, max_right) - height[i].", "Use two pointers to keep track of max_left and max_right efficiently."],
    description: "Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.",
    starterCode: `class Solution {\n    public int trap(int[] height) {\n        // Your code here\n        return 0;\n    }\n}`,
    testCases: [
      { input: "12\n0 1 0 2 1 0 1 3 2 1 2 1", expected: "6", hidden: false }
    ]
  },

  // ─── PATTERN: Binary Search (+5) ───────────────────────────────────
  {
    id: "search-2d-matrix",
    title: "Search a 2D Matrix",
    difficulty: "Medium",
    patternSlug: "binary-search",
    order: 401,
    isCore: false,
    link: "https://leetcode.com/problems/search-a-2d-matrix/",
    platform: "LeetCode",
    tags: ["Array", "Binary Search", "Matrix"],
    frequency: "medium",
    companies: ["Amazon", "Microsoft"],
    hints: ["Treat the 2D matrix as a sorted 1D array.", "Use index / cols and index % cols to map back to 2D."],
    description: "Write an efficient algorithm that searches for a value target in an m x n integer matrix matrix. The matrix is sorted row by row.",
    starterCode: `class Solution {\n    public boolean searchMatrix(int[][] matrix, int target) {\n        // Your code here\n        return false;\n    }\n}`,
    testCases: [
      { input: "3 4\n1 3 5 7\n10 11 16 20\n23 30 34 60\n3", expected: "true", hidden: false },
      { input: "3 4\n1 3 5 7\n10 11 16 20\n23 30 34 60\n13", expected: "false", hidden: false }
    ]
  },
  {
    id: "koko-eating-bananas",
    title: "Koko Eating Bananas",
    difficulty: "Medium",
    patternSlug: "binary-search",
    order: 402,
    isCore: true,
    link: "https://leetcode.com/problems/koko-eating-bananas/",
    platform: "LeetCode",
    tags: ["Array", "Binary Search"],
    frequency: "medium",
    companies: ["Google", "Airbnb"],
    hints: ["Binary search on the possible speed k [1, max(piles)].", "For a given k, calculate the total hours and compare with h."],
    description: "Koko loves to eat bananas. There are n piles of bananas. Return the minimum integer k such that she can eat all the bananas within h hours.",
    starterCode: `class Solution {\n    public int minEatingSpeed(int[] piles, int h) {\n        // Your code here\n        return 0;\n    }\n}`,
    testCases: [
      { input: "4\n3 6 7 11\n8", expected: "4", hidden: false }
    ]
  },
  {
    id: "search-rotated-array",
    title: "Search in Rotated Sorted Array",
    difficulty: "Medium",
    patternSlug: "binary-search",
    order: 403,
    isCore: true,
    link: "https://leetcode.com/problems/search-in-rotated-sorted-array/",
    platform: "LeetCode",
    tags: ["Array", "Binary Search"],
    frequency: "high",
    companies: ["Amazon", "Facebook", "Microsoft"],
    hints: ["Identify which half of the rotated array is sorted.", "Check if target lies within the sorted half."],
    description: "Given the array nums after it is rotated at an unknown pivot, return the index of target if it is in nums, or -1 if it is not in nums.",
    starterCode: `class Solution {\n    public int search(int[] nums, int target) {\n        // Your code here\n        return -1;\n    }\n}`,
    testCases: [
      { input: "7\n4 5 6 7 0 1 2\n0", expected: "4", hidden: false }
    ]
  },
  {
    id: "find-min-rotated",
    title: "Find Minimum in Rotated Sorted Array",
    difficulty: "Medium",
    patternSlug: "binary-search",
    order: 404,
    isCore: false,
    link: "https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/",
    platform: "LeetCode",
    tags: ["Array", "Binary Search"],
    frequency: "medium",
    companies: ["Amazon", "Goldman Sachs"],
    hints: ["The minimum is the only element smaller than its left neighbor.", "Use binary search to find the inflection point."],
    description: "Suppose an array of length n sorted in ascending order is rotated between 1 and n times. Find the minimum element of this array.",
    starterCode: `class Solution {\n    public int findMin(int[] nums) {\n        // Your code here\n        return 0;\n    }\n}`,
    testCases: [
      { input: "5\n3 4 5 1 2", expected: "1", hidden: false }
    ]
  },
  {
    id: "median-two-sorted",
    title: "Median of Two Sorted Arrays",
    difficulty: "Tough",
    patternSlug: "binary-search",
    order: 405,
    isCore: true,
    link: "https://leetcode.com/problems/median-of-two-sorted-arrays/",
    platform: "LeetCode",
    tags: ["Array", "Binary Search", "Divide and Conquer"],
    frequency: "high",
    companies: ["Google", "Amazon", "Microsoft"],
    hints: ["Binary search on the partition of the smaller array.", "Ensure the left half size is (m+n+1)/2."],
    description: "Given two sorted arrays nums1 and nums2 of size m and n respectively, return the median of the two sorted arrays.",
    starterCode: `class Solution {\n    public double findMedianSortedArrays(int[] nums1, int[] nums2) {\n        // Your code here\n        return 0.0;\n    }\n}`,
    testCases: [
      { input: "2\n1 3\n1\n2", expected: "2.0", hidden: false },
      { input: "2\n1 2\n2\n3 4", expected: "2.5", hidden: false }
    ]
  },

  // ─── PATTERN: Stack / Queue (+5) ───────────────────────────────────
  {
    id: "valid-parentheses",
    title: "Valid Parentheses",
    difficulty: "Easy",
    patternSlug: "stack",
    order: 501,
    isCore: true,
    link: "https://leetcode.com/problems/valid-parentheses/",
    platform: "LeetCode",
    tags: ["String", "Stack"],
    frequency: "high",
    companies: ["Amazon", "Microsoft", "Facebook"],
    hints: ["Use a stack to keep track of opening brackets.", "When a closing bracket appears, check if it matches the top of the stack."],
    description: "Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.",
    starterCode: `class Solution {\n    public boolean isValid(String s) {\n        // Your code here\n        return false;\n    }\n}`,
    testCases: [
      { input: "()", expected: "true", hidden: false },
      { input: "()[]{}", expected: "true", hidden: false },
      { input: "(]", expected: "false", hidden: false }
    ]
  },
  {
    id: "min-stack",
    title: "Min Stack",
    difficulty: "Medium",
    patternSlug: "stack",
    order: 502,
    isCore: false,
    link: "https://leetcode.com/problems/min-stack/",
    platform: "LeetCode",
    tags: ["Stack", "Design"],
    frequency: "medium",
    companies: ["Amazon", "Bloomberg", "Google"],
    hints: ["Maintain a second stack to store the minimum value at each state.", "Or store pairs of (value, current_min) in a single stack."],
    description: "Design a stack that supports push, pop, top, and retrieving the minimum element in constant time.",
    starterCode: `class MinStack {\n    public MinStack() {}\n    public void push(int val) {}\n    public void pop() {}\n    public int top() { return 0; }\n    public int getMin() { return 0; }\n}`,
    testCases: [
      { input: "push -2\npush 0\npush -3\ngetMin\npop\ntop\ngetMin", expected: "-3 -2", hidden: false }
    ]
  },
  {
    id: "generate-parentheses",
    title: "Generate Parentheses",
    difficulty: "Medium",
    patternSlug: "stack",
    order: 503,
    isCore: true,
    link: "https://leetcode.com/problems/generate-parentheses/",
    platform: "LeetCode",
    tags: ["String", "Backtracking"],
    frequency: "medium",
    companies: ["Google", "Amazon", "Microsoft"],
    hints: ["Use backtracking to build the string.", "Only add '(' if open < n; only add ')' if close < open."],
    description: "Given n pairs of parentheses, write a function to generate all combinations of well-formed parentheses.",
    starterCode: `class Solution {\n    public List<String> generateParenthesis(int n) {\n        // Your code here\n        return new ArrayList<>();\n    }\n}`,
    testCases: [
      { input: "3", expected: "[\"((()))\",\"(()())\",\"(())()\",\"()(())\",\"()()()\"]", hidden: false }
    ]
  },
  {
    id: "daily-temperatures",
    title: "Daily Temperatures",
    difficulty: "Medium",
    patternSlug: "stack",
    order: 504,
    isCore: true,
    link: "https://leetcode.com/problems/daily-temperatures/",
    platform: "LeetCode",
    tags: ["Array", "Stack", "Monotonic Stack"],
    frequency: "medium",
    companies: ["Google", "Amazon", "Facebook"],
    hints: ["Use a monotonic decreasing stack to store indices.", "When current temp > stack top temp, pop and calculate difference."],
    description: "Given an array of integers temperatures represents the daily temperatures, return an array answer such that answer[i] is the number of days you have to wait after the i-th day to get a warmer temperature.",
    starterCode: `class Solution {\n    public int[] dailyTemperatures(int[] temperatures) {\n        // Your code here\n        return new int[]{};\n    }\n}`,
    testCases: [
      { input: "8\n73 74 75 71 69 72 76 73", expected: "1 1 4 2 1 1 0 0", hidden: false }
    ]
  },
  {
    id: "largest-histogram",
    title: "Largest Rectangle in Histogram",
    difficulty: "Tough",
    patternSlug: "stack",
    order: 505,
    isCore: true,
    link: "https://leetcode.com/problems/largest-rectangle-in-histogram/",
    platform: "LeetCode",
    tags: ["Array", "Stack", "Monotonic Stack"],
    frequency: "high",
    companies: ["Amazon", "Google", "Microsoft"],
    hints: ["For each bar, find the first smaller bar to its left and right.", "Use a monotonic stack to find these boundaries in O(n)."],
    description: "Given an array of integers heights representing the histogram's bar height where the width of each bar is 1, return the area of the largest rectangle in the histogram.",
    starterCode: `class Solution {\n    public int largestRectangleArea(int[] heights) {\n        // Your code here\n        return 0;\n    }\n}`,
    testCases: [
      { input: "6\n2 1 5 6 2 3", expected: "10", hidden: false }
    ]
  },

  // ─── PATTERN: Linked List (+4) ─────────────────────────────────────
  {
    id: "reverse-linked-list",
    title: "Reverse Linked List",
    difficulty: "Easy",
    patternSlug: "linked-list",
    order: 601,
    isCore: true,
    link: "https://leetcode.com/problems/reverse-linked-list/",
    platform: "LeetCode",
    tags: ["Linked List", "Recursion"],
    frequency: "high",
    companies: ["Amazon", "Google", "Microsoft", "Facebook"],
    hints: ["Keep track of the previous and current nodes.", "In each step, point current.next to previous."],
    description: "Given the head of a singly linked list, reverse the list, and return the reversed list.",
    starterCode: `class Solution {\n    public ListNode reverseList(ListNode head) {\n        // Your code here\n        return head;\n    }\n}`,
    testCases: [
      { input: "5\n1 2 3 4 5", expected: "5 4 3 2 1", hidden: false }
    ]
  },
  {
    id: "merge-sorted-lists",
    title: "Merge Two Sorted Lists",
    difficulty: "Easy",
    patternSlug: "linked-list",
    order: 602,
    isCore: true,
    link: "https://leetcode.com/problems/merge-two-sorted-lists/",
    platform: "LeetCode",
    tags: ["Linked List", "Recursion"],
    frequency: "high",
    companies: ["Amazon", "Microsoft", "Google"],
    hints: ["Use a dummy head node to simplify the merge logic.", "Iterate through both lists and pick the smaller value."],
    description: "You are given the heads of two sorted linked lists list1 and list2. Merge the two lists into one sorted list.",
    starterCode: `class Solution {\n    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {\n        // Your code here\n        return null;\n    }\n}`,
    testCases: [
      { input: "3\n1 2 4\n3\n1 3 4", expected: "1 1 2 3 4 4", hidden: false }
    ]
  },
  {
    id: "reorder-list",
    title: "Reorder List",
    difficulty: "Medium",
    patternSlug: "linked-list",
    order: 603,
    isCore: false,
    link: "https://leetcode.com/problems/reorder-list/",
    platform: "LeetCode",
    tags: ["Linked List", "Two Pointers", "Stack", "Recursion"],
    frequency: "medium",
    companies: ["Amazon", "Facebook"],
    hints: ["Find the middle of the list.", "Reverse the second half.", "Merge the two halves alternately."],
    description: "You are given the head of a singly linked-list. The list can be represented as: L0 → L1 → … → Ln - 1 → Ln. Reorder the list to be: L0 → Ln → L1 → Ln - 1 → L2 → Ln - 2 → …",
    starterCode: `class Solution {\n    public void reorderList(ListNode head) {\n        // Your code here\n    }\n}`,
    testCases: [
      { input: "4\n1 2 3 4", expected: "1 4 2 3", hidden: false }
    ]
  },
  {
    id: "remove-nth-from-end",
    title: "Remove Nth Node From End of List",
    difficulty: "Medium",
    patternSlug: "linked-list",
    order: 604,
    isCore: true,
    link: "https://leetcode.com/problems/remove-nth-node-from-end-of-list/",
    platform: "LeetCode",
    tags: ["Linked List", "Two Pointers"],
    frequency: "high",
    companies: ["Amazon", "Google", "Facebook"],
    hints: ["Use two pointers with a gap of n.", "When the fast pointer reaches the end, the slow pointer will be at the node before the target."],
    description: "Given the head of a linked list, remove the nth node from the end of the list and return its head.",
    starterCode: `class Solution {\n    public ListNode removeNthFromEnd(ListNode head, int n) {\n        // Your code here\n        return head;\n    }\n}`,
    testCases: [
      { input: "5\n1 2 3 4 5\n2", expected: "1 2 3 5", hidden: false }
    ]
  },

  // ─── PATTERN: Trees (+6) ───────────────────────────────────────────
  {
    id: "invert-binary-tree",
    title: "Invert Binary Tree",
    difficulty: "Easy",
    patternSlug: "binary-tree",
    order: 701,
    isCore: true,
    link: "https://leetcode.com/problems/invert-binary-tree/",
    platform: "LeetCode",
    tags: ["Tree", "Depth-First Search", "Breadth-First Search", "Binary Tree"],
    frequency: "high",
    companies: ["Google", "Amazon", "Facebook"],
    hints: ["Swap left and right children recursively.", "Think about what the base case for the recursion should be."],
    description: "Given the root of a binary tree, invert the tree, and return its root.",
    starterCode: `class Solution {\n    public TreeNode invertTree(TreeNode root) {\n        // Your code here\n        return root;\n    }\n}`,
    testCases: [
      { input: "7\n4 2 7 1 3 6 9", expected: "4 7 2 9 6 3 1", hidden: false }
    ]
  },
  {
    id: "max-depth-tree",
    title: "Maximum Depth of Binary Tree",
    difficulty: "Easy",
    patternSlug: "binary-tree",
    order: 702,
    isCore: false,
    link: "https://leetcode.com/problems/maximum-depth-of-binary-tree/",
    platform: "LeetCode",
    tags: ["Tree", "Depth-First Search", "Breadth-First Search", "Binary Tree"],
    frequency: "high",
    companies: ["Amazon", "Microsoft", "Google"],
    hints: ["Depth = 1 + max(left_depth, right_depth).", "Use recursion or level-order traversal."],
    description: "Given the root of a binary tree, return its maximum depth.",
    starterCode: `class Solution {\n    public int maxDepth(TreeNode root) {\n        // Your code here\n        return 0;\n    }\n}`,
    testCases: [
      { input: "5\n3 9 20 null null 15 7", expected: "3", hidden: false }
    ]
  },
  {
    id: "diameter-tree",
    title: "Diameter of Binary Tree",
    difficulty: "Easy",
    patternSlug: "binary-tree",
    order: 703,
    isCore: true,
    link: "https://leetcode.com/problems/diameter-of-binary-tree/",
    platform: "LeetCode",
    tags: ["Tree", "Depth-First Search", "Binary Tree"],
    frequency: "medium",
    companies: ["Amazon", "Google", "Facebook"],
    hints: ["Diameter at a node is height(left) + height(right).", "The overall diameter might not pass through the root."],
    description: "Given the root of a binary tree, return the length of the diameter of the tree.",
    starterCode: `class Solution {\n    public int diameterOfBinaryTree(TreeNode root) {\n        // Your code here\n        return 0;\n    }\n}`,
    testCases: [
      { input: "5\n1 2 3 4 5", expected: "3", hidden: false }
    ]
  },
  {
    id: "balanced-tree",
    title: "Balanced Binary Tree",
    difficulty: "Easy",
    patternSlug: "binary-tree",
    order: 704,
    isCore: false,
    link: "https://leetcode.com/problems/balanced-binary-tree/",
    platform: "LeetCode",
    tags: ["Tree", "Depth-First Search", "Binary Tree"],
    frequency: "medium",
    companies: ["Amazon", "Microsoft"],
    hints: ["A tree is balanced if heights of left/right subtrees differ by at most 1 and subtrees are balanced.", "Return -1 from height function to indicate imbalance."],
    description: "Given a binary tree, determine if it is height-balanced.",
    starterCode: `class Solution {\n    public boolean isBalanced(TreeNode root) {\n        // Your code here\n        return true;\n    }\n}`,
    testCases: [
      { input: "5\n3 9 20 null null 15 7", expected: "true", hidden: false }
    ]
  },
  {
    id: "same-tree",
    title: "Same Tree",
    difficulty: "Easy",
    patternSlug: "binary-tree",
    order: 705,
    isCore: false,
    link: "https://leetcode.com/problems/same-tree/",
    platform: "LeetCode",
    tags: ["Tree", "Depth-First Search", "Breadth-First Search", "Binary Tree"],
    frequency: "medium",
    companies: ["Google", "Amazon"],
    hints: ["Check if current nodes are equal, then recurse for left and right.", "Handle null cases carefully."],
    description: "Given the roots of two binary trees p and q, write a function to check if they are the same or not.",
    starterCode: `class Solution {\n    public boolean isSameTree(TreeNode p, TreeNode q) {\n        // Your code here\n        return true;\n    }\n}`,
    testCases: [
      { input: "3\n1 2 3\n3\n1 2 3", expected: "true", hidden: false }
    ]
  },
  {
    id: "subtree-another-tree",
    title: "Subtree of Another Tree",
    difficulty: "Easy",
    patternSlug: "binary-tree",
    order: 706,
    isCore: false,
    link: "https://leetcode.com/problems/subtree-of-another-tree/",
    platform: "LeetCode",
    tags: ["Tree", "Depth-First Search", "String Matching", "Binary Tree"],
    frequency: "medium",
    companies: ["Amazon", "Facebook"],
    hints: ["Use the isSameTree helper function.", "Check isSameTree(root, subRoot) OR isSubtree(root.left, subRoot) OR isSubtree(root.right, subRoot)."],
    description: "Given the roots of two binary trees root and subRoot, return true if there is a subtree of root with the same structure and node values of subRoot.",
    starterCode: `class Solution {\n    public boolean isSubtree(TreeNode root, TreeNode subRoot) {\n        // Your code here\n        return false;\n    }\n}`,
    testCases: [
      { input: "5\n3 4 5 1 2\n3\n4 1 2", expected: "true", hidden: false }
    ]
  },

  // ─── PATTERN: Graphs (+5) ──────────────────────────────────────────
  {
    id: "number-of-islands",
    title: "Number of Islands",
    difficulty: "Medium",
    patternSlug: "graphs",
    order: 801,
    isCore: true,
    link: "https://leetcode.com/problems/number-of-islands/",
    platform: "LeetCode",
    tags: ["Array", "Depth-First Search", "Breadth-First Search", "Union Find", "Matrix"],
    frequency: "high",
    companies: ["Amazon", "Google", "Microsoft", "Facebook"],
    hints: ["Iterate through the grid. When you find '1', start a DFS/BFS to visit the entire island.", "Mark visited cells as '0' or use a boolean array."],
    description: "Given an m x n 2D binary grid grid which represents a map of '1's (land) and '0's (water), return the number of islands.",
    starterCode: `class Solution {\n    public int numIslands(char[][] grid) {\n        // Your code here\n        return 0;\n    }\n}`,
    testCases: [
      { input: "4 5\n1 1 1 1 0\n1 1 0 1 0\n1 1 0 0 0\n0 0 0 0 0", expected: "1", hidden: false }
    ]
  },
  {
    id: "max-area-island",
    title: "Max Area of Island",
    difficulty: "Medium",
    patternSlug: "graphs",
    order: 802,
    isCore: false,
    link: "https://leetcode.com/problems/max-area-of-island/",
    platform: "LeetCode",
    tags: ["Array", "Depth-First Search", "Breadth-First Search", "Union Find", "Matrix"],
    frequency: "medium",
    companies: ["Amazon", "Google"],
    hints: ["Similar to Number of Islands, but return the size of each DFS/BFS traversal.", "Keep track of the global maximum area."],
    description: "You are given an m x n binary matrix grid. An island is a group of 1's (representing land) connected 4-directionally. Return the maximum area of an island in grid.",
    starterCode: `class Solution {\n    public int maxAreaOfIsland(int[][] grid) {\n        // Your code here\n        return 0;\n    }\n}`,
    testCases: [
      { input: "4 5\n0 0 1 0 0\n0 0 0 0 0\n0 0 0 1 1\n0 0 0 1 1", expected: "4", hidden: false }
    ]
  },
  {
    id: "clone-graph",
    title: "Clone Graph",
    difficulty: "Medium",
    patternSlug: "graphs",
    order: 803,
    isCore: true,
    link: "https://leetcode.com/problems/clone-graph/",
    platform: "LeetCode",
    tags: ["Hash Table", "Linked List", "Depth-First Search", "Breadth-First Search", "Graph"],
    frequency: "medium",
    companies: ["Facebook", "Microsoft", "Amazon"],
    hints: ["Use a HashMap to store the mapping from original node to cloned node.", "Traverse the graph using DFS or BFS and build the clone recursively."],
    description: "Given a reference of a node in a connected undirected graph, return a deep copy (clone) of the graph.",
    starterCode: `class Solution {\n    public Node cloneGraph(Node node) {\n        // Your code here\n        return null;\n    }\n}`,
    testCases: [
      { input: "[[2,4],[1,3],[2,4],[1,3]]", expected: "[[2,4],[1,3],[2,4],[1,3]]", hidden: false }
    ]
  },
  {
    id: "pacific-atlantic",
    title: "Pacific Atlantic Water Flow",
    difficulty: "Medium",
    patternSlug: "graphs",
    order: 804,
    isCore: false,
    link: "https://leetcode.com/problems/pacific-atlantic-water-flow/",
    platform: "LeetCode",
    tags: ["Array", "Depth-First Search", "Breadth-First Search", "Matrix"],
    frequency: "medium",
    companies: ["Google", "Amazon"],
    hints: ["Start DFS/BFS from the edges (Pacific and Atlantic) and move inland.", "Find cells that can be reached from both oceans."],
    description: "Return a 2D list of grid coordinates where rain water can flow to both the Pacific and Atlantic oceans.",
    starterCode: `class Solution {\n    public List<List<Integer>> pacificAtlantic(int[][] heights) {\n        // Your code here\n        return new ArrayList<>();\n    }\n}`,
    testCases: [
      { input: "5 5\n1 2 2 3 5\n3 2 3 4 4\n2 4 5 3 1\n6 7 1 4 5\n5 1 1 2 4", expected: "[[0,4],[1,3],[1,4],[2,2],[3,0],[3,1],[4,0]]", hidden: false }
    ]
  },
  {
    id: "course-schedule",
    title: "Course Schedule",
    difficulty: "Medium",
    patternSlug: "graphs",
    order: 805,
    isCore: true,
    link: "https://leetcode.com/problems/course-schedule/",
    platform: "LeetCode",
    tags: ["Depth-First Search", "Breadth-First Search", "Graph", "Topological Sort"],
    frequency: "high",
    companies: ["Amazon", "Google", "Facebook", "Microsoft"],
    hints: ["This is a cycle detection problem in a directed graph.", "Use Kahn's algorithm (BFS) or DFS with a 'recursion stack' boolean array."],
    description: "There are a total of numCourses courses you have to take, labeled from 0 to numCourses - 1. Return true if you can finish all courses.",
    starterCode: `class Solution {\n    public boolean canFinish(int numCourses, int[][] prerequisites) {\n        // Your code here\n        return true;\n    }\n}`,
    testCases: [
      { input: "2\n[[1,0]]", expected: "true", hidden: false },
      { input: "2\n[[1,0],[0,1]]", expected: "false", hidden: false }
    ]
  },

  // ─── PATTERN: Dynamic Programming (+6) ─────────────────────────────
  {
    id: "climbing-stairs",
    title: "Climbing Stairs",
    difficulty: "Easy",
    patternSlug: "dp",
    order: 901,
    isCore: true,
    link: "https://leetcode.com/problems/climbing-stairs/",
    platform: "LeetCode",
    tags: ["Math", "Dynamic Programming", "Memoization"],
    frequency: "high",
    companies: ["Amazon", "Google", "Microsoft"],
    hints: ["To reach step n, you can come from n-1 or n-2.", "This is similar to the Fibonacci sequence."],
    description: "You are climbing a staircase. It takes n steps to reach the top. Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?",
    starterCode: `class Solution {\n    public int climbStairs(int n) {\n        // Your code here\n        return 0;\n    }\n}`,
    testCases: [
      { input: "2", expected: "2", hidden: false },
      { input: "3", expected: "3", hidden: false }
    ]
  },
  {
    id: "house-robber",
    title: "House Robber",
    difficulty: "Medium",
    patternSlug: "dp",
    order: 902,
    isCore: true,
    link: "https://leetcode.com/problems/house-robber/",
    platform: "LeetCode",
    tags: ["Array", "Dynamic Programming"],
    frequency: "medium",
    companies: ["Amazon", "Google", "Microsoft"],
    hints: ["For house i, you either rob it (i-2 + val) or skip it (i-1).", "Use two variables to store previous results for O(1) space."],
    description: "You are a professional robber planning to rob houses along a street. Each house has a certain amount of money stashed. Return the maximum amount of money you can rob tonight without alerting the police.",
    starterCode: `class Solution {\n    public int rob(int[] nums) {\n        // Your code here\n        return 0;\n    }\n}`,
    testCases: [
      { input: "4\n1 2 3 1", expected: "4", hidden: false }
    ]
  },
  {
    id: "longest-palindromic-substring",
    title: "Longest Palindromic Substring",
    difficulty: "Medium",
    patternSlug: "dp",
    order: 903,
    isCore: true,
    link: "https://leetcode.com/problems/longest-palindromic-substring/",
    platform: "LeetCode",
    tags: ["String", "Dynamic Programming"],
    frequency: "high",
    companies: ["Amazon", "Google", "Microsoft"],
    hints: ["Expand around center for each character (odd and even lengths).", "Or use DP to store if s[i..j] is a palindrome."],
    description: "Given a string s, return the longest palindromic substring in s.",
    starterCode: `class Solution {\n    public String longestPalindrome(String s) {\n        // Your code here\n        return \"\";\n    }\n}`,
    testCases: [
      { input: "babad", expected: "bab", hidden: false }
    ]
  },
  {
    id: "word-break",
    title: "Word Break",
    difficulty: "Medium",
    patternSlug: "dp",
    order: 904,
    isCore: false,
    link: "https://leetcode.com/problems/word-break/",
    platform: "LeetCode",
    tags: ["Hash Table", "String", "Dynamic Programming", "Memoization"],
    frequency: "medium",
    companies: ["Amazon", "Facebook", "Google"],
    hints: ["Use a DP array where dp[i] is true if s[0..i] can be segmented.", "Check all substrings s[j..i] and see if they exist in the dictionary."],
    description: "Given a string s and a dictionary of strings wordDict, return true if s can be segmented into a space-separated sequence of one or more dictionary words.",
    starterCode: `class Solution {\n    public boolean wordBreak(String s, List<String> wordDict) {\n        // Your code here\n        return false;\n    }\n}`,
    testCases: [
      { input: "leetcode\n2\nleet code", expected: "true", hidden: false }
    ]
  },
  {
    id: "lis",
    title: "Longest Increasing Subsequence",
    difficulty: "Medium",
    patternSlug: "dp",
    order: 905,
    isCore: true,
    link: "https://leetcode.com/problems/longest-increasing-subsequence/",
    platform: "LeetCode",
    tags: ["Array", "Binary Search", "Dynamic Programming"],
    frequency: "high",
    companies: ["Amazon", "Google", "Microsoft"],
    hints: ["O(n^2) approach: dp[i] = 1 + max(dp[j]) for all j < i and nums[j] < nums[i].", "O(n log n) approach: Use binary search to maintain the smallest tail for subsequences."],
    description: "Given an integer array nums, return the length of the longest strictly increasing subsequence.",
    starterCode: `class Solution {\n    public int lengthOfLIS(int[] nums) {\n        // Your code here\n        return 0;\n    }\n}`,
    testCases: [
      { input: "8\n10 9 2 5 3 7 101 18", expected: "4", hidden: false }
    ]
  },
  {
    id: "palindromic-substrings",
    title: "Palindromic Substrings",
    difficulty: "Medium",
    patternSlug: "dp",
    order: 906,
    isCore: false,
    link: "https://leetcode.com/problems/palindromic-substrings/",
    platform: "LeetCode",
    tags: ["String", "Dynamic Programming"],
    frequency: "medium",
    companies: ["Google", "Facebook"],
    hints: ["Similar to Longest Palindromic Substring, but count all instead of finding the max.", "Expand around center is very efficient here."],
    description: "Given a string s, return the number of palindromic substrings in it.",
    starterCode: `class Solution {\n    public int countSubstrings(String s) {\n        // Your code here\n        return 0;\n    }\n}`,
    testCases: [
      { input: "abc", expected: "3", hidden: false },
      { input: "aaa", expected: "6", hidden: false }
    ]
  },

  // ─── PATTERN: Greedy (+3) ──────────────────────────────────────────
  {
    id: "gas-station",
    title: "Gas Station",
    difficulty: "Medium",
    patternSlug: "greedy",
    order: 1001,
    isCore: false,
    link: "https://leetcode.com/problems/gas-station/",
    platform: "LeetCode",
    tags: ["Array", "Greedy"],
    frequency: "medium",
    companies: ["Amazon", "Google"],
    hints: ["If total gas < total cost, return -1.", "Start at 0 and move until tank < 0. Then set new start to i + 1."],
    description: "There are n gas stations along a circular route. Return the starting gas station's index if you can travel around the circuit once, otherwise return -1.",
    starterCode: `class Solution {\n    public int canCompleteCircuit(int[] gas, int[] cost) {\n        // Your code here\n        return -1;\n    }\n}`,
    testCases: [
      { input: "5\n1 2 3 4 5\n5\n3 4 5 1 2", expected: "3", hidden: false }
    ]
  },
  {
    id: "hand-of-straights",
    title: "Hand of Straights",
    difficulty: "Medium",
    patternSlug: "greedy",
    order: 1002,
    isCore: false,
    link: "https://leetcode.com/problems/hand-of-straights/",
    platform: "LeetCode",
    tags: ["Array", "Hash Table", "Greedy", "Sorting"],
    frequency: "low",
    companies: ["Google"],
    hints: ["Use a TreeMap to store character frequencies.", "Pick the smallest card and try to form a straight of length groupSize."],
    description: "Alice has a hand of cards, given as an array of integers. She wants to rearrange the cards into groups so that each group is of size groupSize, and consists of groupSize consecutive cards.",
    starterCode: `class Solution {\n    public boolean isNStraightHand(int[] hand, int groupSize) {\n        // Your code here\n        return false;\n    }\n}`,
    testCases: [
      { input: "9\n1 2 3 6 2 3 4 7 8\n3", expected: "true", hidden: false }
    ]
  },
  {
    id: "merge-triplets",
    title: "Merge Triplets to Form Target",
    difficulty: "Medium",
    patternSlug: "greedy",
    order: 1003,
    isCore: false,
    link: "https://leetcode.com/problems/merge-triplets-to-form-target-triplet/",
    platform: "LeetCode",
    tags: ["Array", "Greedy"],
    frequency: "low",
    companies: ["Google"],
    hints: ["Filter out triplets where any element exceeds the target's corresponding element.", "Check if the union of remaining triplets covers all target elements."],
    description: "Return true if it is possible to form the target triplet [x, y, z] by merging any number of triplets using the max(a, b) operation.",
    starterCode: `class Solution {\n    public boolean mergeTriplets(int[][] triplets, int[] target) {\n        // Your code here\n        return false;\n    }\n}`,
    testCases: [
      { input: "[[2,5,3],[1,8,4],[1,7,5]]\n[2,7,5]", expected: "true", hidden: false }
    ]
  },

  // ─── PATTERN: Backtracking (+2) ────────────────────────────────────
  {
    id: "combination-sum",
    title: "Combination Sum",
    difficulty: "Medium",
    patternSlug: "backtracking",
    order: 1101,
    isCore: true,
    link: "https://leetcode.com/problems/combination-sum/",
    platform: "LeetCode",
    tags: ["Array", "Backtracking"],
    frequency: "high",
    companies: ["Amazon", "Google", "Facebook"],
    hints: ["Use backtracking to explore all combinations.", "You can reuse the same element, so don't increment the index immediately in the recursive call."],
    description: "Given an array of distinct integers candidates and a target integer target, return a list of all unique combinations of candidates where the chosen numbers sum to target.",
    starterCode: `class Solution {\n    public List<List<Integer>> combinationSum(int[] candidates, int target) {\n        // Your code here\n        return new ArrayList<>();\n    }\n}`,
    testCases: [
      { input: "4\n2 3 6 7\n7", expected: "[ [2,2,3], [7] ]", hidden: false }
    ]
  },
  {
    id: "word-search",
    title: "Word Search",
    difficulty: "Medium",
    patternSlug: "backtracking",
    order: 1102,
    isCore: true,
    link: "https://leetcode.com/problems/word-search/",
    platform: "LeetCode",
    tags: ["Array", "Backtracking", "Matrix"],
    frequency: "high",
    companies: ["Amazon", "Google", "Facebook", "Microsoft"],
    hints: ["Use backtracking with DFS to explore all paths in the grid.", "Temporarily mark visited cells with a special character (e.g., '#') to avoid reuse."],
    description: "Given an m x n grid of characters board and a string word, return true if word exists in the grid.",
    starterCode: `class Solution {\n    public boolean exist(char[][] board, String word) {\n        // Your code here\n        return false;\n    }\n}`,
    testCases: [
      { input: "3 4\nA B C E\nS F C S\nA D E E\nABCCED", expected: "true", hidden: false }
    ]
  }
];

