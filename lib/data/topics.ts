export type Difficulty = "Easy" | "Medium" | "Tough";

export interface Problem {
  name: string;
  platform: "LeetCode" | "Codeforces";
  difficulty: Difficulty;
  link: string;
}

export interface Pattern {
  name: string;
  description: string;
  codeSnippet: string;
}

export interface TopicData {
  slug: string;
  title: string;
  difficulty: Difficulty;
  category: "Foundations" | "Core Data Structures" | "Problem Solving Patterns" | "Trees & Graphs" | "Advanced Algorithms";
  description: string;
  whatIsIt: string;
  whyUseIt: string;
  whenToUseIt: string;
  realWorldUse: string;
  baseCode: string;
  complexity: {
    timeAvg: string;
    timeWorst: string;
    space: string;
  };
  patterns: Pattern[];
  commonMistakes: string[];
  interviewTips: string[];
  problems: Problem[];
  visualizerPath?: string; // e.g. "/visualizer/arrays"
}

const conciseTopic = (
  slug: string,
  title: string,
  difficulty: Difficulty,
  category: TopicData["category"],
  description: string,
  patternName: string,
  codeSnippet: string,
  problems: Problem[],
): TopicData => ({
  slug,
  title,
  difficulty,
  category,
  description,
  whatIsIt: `${title} is a core DSA concept used to organize state, reduce brute force work, or model a common interview pattern.`,
  whyUseIt: `It gives you a repeatable way to move from a naive solution to a cleaner solution with predictable time and space costs.`,
  whenToUseIt: `Use it when the input shape, constraints, or keywords match the ${title.toLowerCase()} pattern and a direct simulation would be too slow.`,
  realWorldUse: "Common in search systems, schedulers, compilers, databases, routing engines, and production services that need predictable performance.",
  baseCode: codeSnippet,
  complexity: { timeAvg: "Usually O(n) to O(n log n)", timeWorst: "Depends on implementation and constraints", space: "O(1) to O(n)" },
  patterns: [
    {
      name: patternName,
      description: `The most interview-useful way to recognize and apply ${title}.`,
      codeSnippet,
    },
  ],
  commonMistakes: [
    "Solving the sample only instead of deriving the invariant.",
    "Missing boundary cases such as empty input, duplicates, or one-element input.",
    "Using the right idea but with off-by-one loop bounds.",
  ],
  interviewTips: [
    "State the brute force first, then name the bottleneck you are removing.",
    "Write down the invariant before coding.",
    "Dry-run on a tiny edge case and one normal case before finalizing.",
  ],
  problems,
});

export const allTopics: Record<string, TopicData> = {
  arrays: {
    slug: "arrays",
    title: "Arrays",
    difficulty: "Easy",
    category: "Core Data Structures",
    description: "A fundamental linear data structure storing elements in contiguous memory.",
    whatIsIt: "An array is a collection of items stored at contiguous memory locations. It's the most basic and common data structure, allowing O(1) random access by index.",
    whyUseIt: "Arrays are highly efficient for reading data (O(1) access). They are cache-friendly due to spatial locality, meaning CPU caches prefetch contiguous memory automatically.",
    whenToUseIt: "Use when you know the fixed number of elements, require frequent random access, and do not need to frequently insert/delete from the middle of the collection.",
    realWorldUse: "Implementing matrices for graphics, buffer pools in operating systems, and building blocks for other structures like Hash Tables and Heaps.",
    visualizerPath: "/visualizer/arrays",
    baseCode: `public class ArrayBasics {
    public static void main(String[] args) {
        // Declaration and initialization
        int[] arr = new int[5];
        
        // Direct initialization
        int[] nums = {10, 20, 30, 40, 50};
        
        // Traversal
        for (int i = 0; i < nums.length; i++) {
            System.out.println(nums[i]);
        }
    }
}`,
    complexity: { timeAvg: "O(1) Access, O(n) Search", timeWorst: "O(n)", space: "O(n)" },
    patterns: [
      {
        name: "Two Pointers (Opposite Ends)",
        description: "Use two pointers, one at the beginning and one at the end, moving towards each other to find pairs or reverse arrays.",
        codeSnippet: `public void reverseArray(int[] arr) {
    int left = 0, right = arr.length - 1;
    while (left < right) {
        int temp = arr[left];
        arr[left] = arr[right];
        arr[right] = temp;
        left++; right--;
    }
}`
      }
    ],
    commonMistakes: [
      "ArrayIndexOutOfBoundsException: Trying to access index < 0 or >= length.",
      "Fixed Size: Forgetting Java arrays cannot resize. Use ArrayList for dynamic sizing.",
      "Off-by-one errors in loops (e.g., using i <= arr.length instead of i < arr.length)."
    ],
    interviewTips: [
      "If the array is sorted, immediately consider Binary Search or Two Pointers.",
      "If the problem asks for subarrays, consider Sliding Window or Prefix Sum.",
      "Arrays can be used as simple Hash Maps (Frequency Arrays) if the range of numbers is small."
    ],
problems: [
      { name: "Two Sum", platform: "LeetCode", difficulty: "Easy", link: "https://leetcode.com/problems/two-sum/" },
      { name: "Watermelon", platform: "Codeforces", difficulty: "Easy", link: "https://codeforces.com/problemset/problem/4/A" },
      { name: "Product of Array Except Self", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/product-of-array-except-self/" },
      { name: "Maximum Subarray", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/maximum-subarray/" },
      { name: "Plus One", platform: "LeetCode", difficulty: "Easy", link: "https://leetcode.com/problems/plus-one/" },
      { name: "Rotate Array", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/rotate-array/" },
      { name: "Contains Duplicate", platform: "LeetCode", difficulty: "Easy", link: "https://leetcode.com/problems/contains-duplicate/" },
      { name: "Find the Duplicate Number", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/find-the-duplicate-number/" },
      { name: "Single Number", platform: "LeetCode", difficulty: "Easy", link: "https://leetcode.com/problems/single-number/" },
      { name: "Majority Element", platform: "LeetCode", difficulty: "Easy", link: "https://leetcode.com/problems/majority-element/" }
    ]
  },
  "linked-list": {
    slug: "linked-list",
    title: "Linked List",
    difficulty: "Medium",
    category: "Core Data Structures",
    description: "A linear data structure where elements are not stored contiguously, but rather each element points to the next.",
    whatIsIt: "A Linked List is a sequence of nodes where each node contains data and a reference (link) to the next node in the sequence.",
    whyUseIt: "Allows dynamic memory allocation and O(1) insertions/deletions if the node reference is known. No need to pre-allocate memory.",
    whenToUseIt: "Use when you need constant time insertions/deletions from a known position, and when size is highly unpredictable.",
    realWorldUse: "Browser history (Previous/Next), Undo functionality, implementation of Stacks and Queues.",
    visualizerPath: "/visualizer/linked-list",
    baseCode: `class ListNode {
    int val;
    ListNode next;
    ListNode(int x) { val = x; next = null; }
}

public class LinkedListBasic {
    public static void traverse(ListNode head) {
        ListNode current = head;
        while (current != null) {
            System.out.print(current.val + " -> ");
            current = current.next;
        }
        System.out.println("null");
    }
}`,
    complexity: { timeAvg: "O(n) Access/Search", timeWorst: "O(n)", space: "O(n)" },
    patterns: [
      {
        name: "Fast & Slow Pointers (Tortoise and Hare)",
        description: "Use two pointers moving at different speeds to detect cycles or find the middle node.",
        codeSnippet: `public boolean hasCycle(ListNode head) {
    ListNode slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) return true;
    }
    return false;
}`
      },
      {
        name: "In-place Reversal",
        description: "Reverse links between nodes without using extra space by tracking prev, current, and next.",
        codeSnippet: `public ListNode reverseList(ListNode head) {
    ListNode prev = null, curr = head;
    while (curr != null) {
        ListNode nextTemp = curr.next;
        curr.next = prev;
        prev = curr;
        curr = nextTemp;
    }
    return prev;
}`
      }
    ],
    commonMistakes: [
      "NullPointerException: Forgetting to check if 'head' or 'current.next' is null before accessing.",
      "Losing the head reference during traversal. Always use a 'current' dummy variable.",
      "Creating infinite loops when reversing or modifying links incorrectly."
    ],
    interviewTips: [
      "Always use a 'dummy' head node when the head of the list might change or be removed.",
      "Drawing out the pointer changes on a whiteboard/paper is crucial to avoid losing links.",
      "Most linked list problems don't require extra space (O(1) space complexity is expected)."
],
    problems: [
      { name: "Reverse Linked List", platform: "LeetCode", difficulty: "Easy", link: "https://leetcode.com/problems/reverse-linked-list/" },
      { name: "Linked List Cycle", platform: "LeetCode", difficulty: "Easy", link: "https://leetcode.com/problems/linked-list-cycle/" },
      { name: "Merge k Sorted Lists", platform: "LeetCode", difficulty: "Tough", link: "https://leetcode.com/problems/merge-k-sorted-lists/" },
      { name: "Add Two Numbers", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/add-two-numbers/" },
      { name: "Copy List with Random Pointer", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/copy-list-with-random-pointer/" },
      { name: "LRU Cache", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/lru-cache/" },
      { name: "Palindrome Linked List", platform: "LeetCode", difficulty: "Easy", link: "https://leetcode.com/problems/palindrome-linked-list/" }
    ]
  },
  "dp": {
    slug: "dp",
    title: "Dynamic Programming",
    difficulty: "Tough",
    category: "Advanced Algorithms",
    description: "An algorithmic paradigm that solves complex problems by breaking them down into simpler overlapping subproblems.",
    whatIsIt: "DP is essentially recursion with caching. It involves solving subproblems, storing their results, and reusing those results to avoid redundant calculations.",
    whyUseIt: "It dramatically reduces time complexity from exponential (e.g., O(2^n)) to polynomial (e.g., O(n) or O(n^2)) by trading space for time.",
    whenToUseIt: "When a problem has 'Overlapping Subproblems' (same subproblem solved multiple times) and 'Optimal Substructure' (optimal solution can be constructed from optimal sub-solutions).",
    realWorldUse: "Google Maps routing, Diff utilities (git diff), DNA sequence alignment, Resource allocation.",
    baseCode: `// Example: Fibonacci with Memoization (Top-Down DP)
public class DPExample {
    public int fib(int n, int[] memo) {
        if (n <= 1) return n;
        
        // Return cached result
        if (memo[n] != 0) return memo[n];
        
        // Compute and cache
        memo[n] = fib(n - 1, memo) + fib(n - 2, memo);
        return memo[n];
    }
}`,
    complexity: { timeAvg: "Polynomial (varies)", timeWorst: "Depends on states × transitions", space: "O(States)" },
    patterns: [
      {
        name: "0/1 Knapsack",
        description: "Given weights and values of n items, put these items in a knapsack of capacity W to get the maximum total value.",
        codeSnippet: `public int knapsack(int W, int[] wt, int[] val, int n) {
    int[][] dp = new int[n + 1][W + 1];
    for (int i = 1; i <= n; i++) {
        for (int w = 1; w <= W; w++) {
            if (wt[i - 1] <= w) {
                dp[i][w] = Math.max(val[i - 1] + dp[i - 1][w - wt[i - 1]], dp[i - 1][w]);
            } else {
                dp[i][w] = dp[i - 1][w];
            }
        }
    }
    return dp[n][W];
}`
      }
    ],
    commonMistakes: [
      "Failing to identify the state variables correctly.",
      "Incorrect base cases causing OutOfBounds or wrong answers.",
      "Forgetting to initialize the memoization table with invalid default values (e.g., -1)."
    ],
    interviewTips: [
      "Always start by writing the plain Recursive relation first.",
      "If you can't figure out the DP state, try Backtracking first, then look for repeating parameters.",
      "Tabulation (Bottom-up) prevents StackOverflowErrors that Memoization (Top-down) might hit."
],
    problems: [
      { name: "Climbing Stairs", platform: "LeetCode", difficulty: "Easy", link: "https://leetcode.com/problems/climbing-stairs/" },
      { name: "Coin Change", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/coin-change/" },
      { name: "Edit Distance", platform: "LeetCode", difficulty: "Tough", link: "https://leetcode.com/problems/edit-distance/" },
      { name: "K-Tree", platform: "Codeforces", difficulty: "Medium", link: "https://codeforces.com/problemset/problem/431/C" },
      { name: "House Robber", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/house-robber/" },
      { name: "House Robber II", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/house-robber-ii/" },
      { name: "Longest Increasing Subsequence", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/longest-increasing-subsequence/" },
      { name: "Longest Common Subsequence", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/longest-common-subsequence/" },
      { name: "Best Time to Buy and Sell Stock", platform: "LeetCode", difficulty: "Easy", link: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock/" },
      { name: "Unique Paths", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/unique-paths/" },
      { name: "Decode Ways", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/decode-ways/" },
      { name: "Word Break", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/word-break/" }
    ]
  },
  "graphs": {
    slug: "graphs",
    title: "Graphs",
    difficulty: "Tough",
    category: "Trees & Graphs",
    description: "A non-linear data structure consisting of nodes (vertices) connected by edges.",
    whatIsIt: "A graph is a collection of vertices connected by edges. It can represent networks like social networks, city maps, or the internet.",
    whyUseIt: "Graphs are perfect for modeling relationships, paths, and networks.",
    whenToUseIt: "Use when data has complex connections, when finding shortest paths, or resolving dependencies.",
    realWorldUse: "GPS Navigation (Shortest Path), Social Networks (Friends connection), Web Crawlers.",
    visualizerPath: "/visualizer/graphs",
    baseCode: `// Example: Graph Representation using Adjacency List
import java.util.*;

public class Graph {
    Map<Integer, List<Integer>> adjList = new HashMap<>();

    public void addEdge(int u, int v) {
        adjList.putIfAbsent(u, new ArrayList<>());
        adjList.get(u).add(v);
        // If undirected: adjList.putIfAbsent(v, new ArrayList<>()); adjList.get(v).add(u);
    }
}`,
    complexity: { timeAvg: "O(V + E) for Traversal", timeWorst: "O(V^2) for dense matrices", space: "O(V + E)" },
    patterns: [
      {
        name: "Breadth-First Search (BFS)",
        description: "Explore layer by layer using a Queue. Best for finding shortest path in an unweighted graph.",
        codeSnippet: `public void bfs(int start, Map<Integer, List<Integer>> graph) {
    Queue<Integer> queue = new LinkedList<>();
    Set<Integer> visited = new HashSet<>();
    
    queue.offer(start);
    visited.add(start);
    
    while (!queue.isEmpty()) {
        int node = queue.poll();
        System.out.println(node);
        
        for (int neighbor : graph.getOrDefault(node, new ArrayList<>())) {
            if (!visited.contains(neighbor)) {
                visited.add(neighbor);
                queue.offer(neighbor);
            }
        }
    }
}`
      }
    ],
    commonMistakes: [
      "Forgetting to mark a node as 'visited' leading to infinite loops.",
      "Confusing BFS (uses Queue) with DFS (uses Stack/Recursion).",
      "Using Adjacency Matrix for sparse graphs, wasting O(V^2) space."
    ],
    interviewTips: [
      "If asked for 'shortest path' on unweighted graph, always use BFS.",
      "If dealing with dependencies or order of execution, use Topological Sort.",
      "For disconnected components, make sure to loop through all nodes and initiate traversal if unvisited."
],
    problems: [
      { name: "Number of Islands", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/number-of-islands/" },
      { name: "Course Schedule", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/course-schedule/" },
      { name: "Badge", platform: "Codeforces", difficulty: "Medium", link: "https://codeforces.com/problemset/problem/1020/B" },
      { name: "Clone Graph", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/clone-graph/" },
      { name: "Pacific Atlantic Water Flow", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/pacific-atlantic-water-flow/" },
      { name: "Rotting Oranges", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/rotting-oranges/" },
      { name: "Walls and Gates", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/walls-and-gates/" }
    ]
  },
  "time-complexity": conciseTopic("time-complexity", "Time Complexity", "Easy", "Foundations", "Measure how runtime scales with input size.", "Nested Loops", `public int countPairs(int[] nums) {
    int count = 0;
    for (int i = 0; i < nums.length; i++) {
        for (int j = i + 1; j < nums.length; j++) count++;
    }
    return count; // O(n^2)
}`, [
    { name: "Big O Cheat Sheet Practice", platform: "LeetCode", difficulty: "Easy", link: "https://leetcode.com/problemset/" },
    { name: "Theatre Square", platform: "Codeforces", difficulty: "Easy", link: "https://codeforces.com/problemset/problem/1/A" },
  ]),
  "space-complexity": conciseTopic("space-complexity", "Space Complexity", "Easy", "Foundations", "Measure extra memory used by an algorithm.", "Auxiliary Space", `public boolean hasDuplicate(int[] nums) {
    Set<Integer> seen = new HashSet<>();
    for (int x : nums) if (!seen.add(x)) return true;
    return false; // O(n) extra space
}`, [
    { name: "Contains Duplicate", platform: "LeetCode", difficulty: "Easy", link: "https://leetcode.com/problems/contains-duplicate/" },
    { name: "Helpful Maths", platform: "Codeforces", difficulty: "Easy", link: "https://codeforces.com/problemset/problem/339/A" },
  ]),
  "asymptotic-notation": conciseTopic("asymptotic-notation", "Big O / Omega / Theta", "Easy", "Foundations", "Compare best, upper, and tight algorithmic growth bounds.", "Dominant Term", `public int binarySearch(int[] a, int target) {
    int lo = 0, hi = a.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == target) return mid;
        if (a[mid] < target) lo = mid + 1; else hi = mid - 1;
    }
    return -1;
}`, [
    { name: "Binary Search", platform: "LeetCode", difficulty: "Easy", link: "https://leetcode.com/problems/binary-search/" },
    { name: "Queue at the School", platform: "Codeforces", difficulty: "Easy", link: "https://codeforces.com/problemset/problem/266/B" },
  ]),
  "recursion": conciseTopic("recursion", "Recursion", "Medium", "Foundations", "Solve a problem by reducing it into smaller calls with base cases.", "Base Case and Choice", `public int factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}`, [
    { name: "Pow(x, n)", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/powx-n/" },
    { name: "Generate Parentheses", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/generate-parentheses/" },
  ]),
  "math": conciseTopic("math", "Math for CP", "Medium", "Foundations", "Use divisibility, modular arithmetic, gcd, and counting shortcuts.", "GCD / LCM", `public int gcd(int a, int b) {
    while (b != 0) {
        int t = a % b;
        a = b;
        b = t;
    }
    return Math.abs(a);
}`, [
    { name: "Count Primes", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/count-primes/" },
    { name: "Beautiful Matrix", platform: "Codeforces", difficulty: "Easy", link: "https://codeforces.com/problemset/problem/263/A" },
  ]),
  "bit-manipulation": conciseTopic("bit-manipulation", "Bit Manipulation", "Medium", "Foundations", "Use binary operations for masks, parity, subsets, and fast state changes.", "XOR Cancellation", `public int singleNumber(int[] nums) {
    int ans = 0;
    for (int x : nums) ans ^= x;
    return ans;
}`, [
    { name: "Single Number", platform: "LeetCode", difficulty: "Easy", link: "https://leetcode.com/problems/single-number/" },
    { name: "Counting Bits", platform: "LeetCode", difficulty: "Easy", link: "https://leetcode.com/problems/counting-bits/" },
    { name: "Bit++", platform: "Codeforces", difficulty: "Easy", link: "https://codeforces.com/problemset/problem/282/A" },
  ]),
  "strings": conciseTopic("strings", "Strings", "Easy", "Core Data Structures", "Work with character sequences, indexes, and frequency counts.", "Frequency Counting", `public boolean isAnagram(String s, String t) {
    if (s.length() != t.length()) return false;
    int[] freq = new int[26];
    for (int i = 0; i < s.length(); i++) {
        freq[s.charAt(i) - 'a']++;
        freq[t.charAt(i) - 'a']--;
    }
    for (int x : freq) if (x != 0) return false;
    return true;
}`, [
    { name: "Valid Anagram", platform: "LeetCode", difficulty: "Easy", link: "https://leetcode.com/problems/valid-anagram/" },
    { name: "Longest Palindromic Substring", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/longest-palindromic-substring/" },
    { name: "Boy or Girl", platform: "Codeforces", difficulty: "Easy", link: "https://codeforces.com/problemset/problem/236/A" },
  ]),
  "hashmap": conciseTopic("hashmap", "HashMap", "Easy", "Core Data Structures", "Store key-value pairs for fast lookup, counting, and grouping.", "Lookup Table", `public int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> seen = new HashMap<>();
    for (int i = 0; i < nums.length; i++) {
        int need = target - nums[i];
        if (seen.containsKey(need)) return new int[]{seen.get(need), i};
        seen.put(nums[i], i);
    }
    return new int[]{};
}`, [
    { name: "Two Sum", platform: "LeetCode", difficulty: "Easy", link: "https://leetcode.com/problems/two-sum/" },
    { name: "Group Anagrams", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/group-anagrams/" },
  ]),
  "hashset": conciseTopic("hashset", "HashSet", "Easy", "Core Data Structures", "Track membership without caring about associated values.", "Seen Set", `public int longestConsecutive(int[] nums) {
    Set<Integer> set = new HashSet<>();
    for (int x : nums) set.add(x);
    int best = 0;
    for (int x : set) {
        if (!set.contains(x - 1)) {
            int y = x;
            while (set.contains(y)) y++;
            best = Math.max(best, y - x);
        }
    }
    return best;
}`, [
    { name: "Longest Consecutive Sequence", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/longest-consecutive-sequence/" },
    { name: "Contains Duplicate", platform: "LeetCode", difficulty: "Easy", link: "https://leetcode.com/problems/contains-duplicate/" },
  ]),
  "stack": conciseTopic("stack", "Stack", "Easy", "Core Data Structures", "Use LIFO order for nested structures, undo flows, and monotonic scans.", "Balanced Brackets", `public boolean isValid(String s) {
    Stack<Character> st = new Stack<>();
    for (char c : s.toCharArray()) {
        if (c == '(') st.push(')');
        else if (c == '[') st.push(']');
        else if (c == '{') st.push('}');
        else if (st.isEmpty() || st.pop() != c) return false;
    }
    return st.isEmpty();
}`, [
    { name: "Valid Parentheses", platform: "LeetCode", difficulty: "Easy", link: "https://leetcode.com/problems/valid-parentheses/" },
    { name: "Daily Temperatures", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/daily-temperatures/" },
  ]),
  "queue": conciseTopic("queue", "Queue", "Easy", "Core Data Structures", "Use FIFO order for BFS, scheduling, and level processing.", "Level Order BFS", `public void bfs(int start, Map<Integer, List<Integer>> graph) {
    Queue<Integer> q = new ArrayDeque<>();
    Set<Integer> seen = new HashSet<>();
    q.offer(start);
    seen.add(start);
    while (!q.isEmpty()) {
        int node = q.poll();
        for (int next : graph.getOrDefault(node, List.of())) {
            if (seen.add(next)) q.offer(next);
        }
    }
}`, [
    { name: "Number of Recent Calls", platform: "LeetCode", difficulty: "Easy", link: "https://leetcode.com/problems/number-of-recent-calls/" },
    { name: "Rotting Oranges", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/rotting-oranges/" },
  ]),
  "deque": conciseTopic("deque", "Deque", "Medium", "Core Data Structures", "Push and pop from both ends for windows, queues, and monotonic structures.", "Monotonic Deque", `public int[] maxSlidingWindow(int[] nums, int k) {
    int[] ans = new int[nums.length - k + 1];
    Deque<Integer> dq = new ArrayDeque<>();
    for (int i = 0; i < nums.length; i++) {
        while (!dq.isEmpty() && dq.peekFirst() <= i - k) dq.pollFirst();
        while (!dq.isEmpty() && nums[dq.peekLast()] <= nums[i]) dq.pollLast();
        dq.offerLast(i);
        if (i >= k - 1) ans[i - k + 1] = nums[dq.peekFirst()];
    }
    return ans;
}`, [
    { name: "Sliding Window Maximum", platform: "LeetCode", difficulty: "Tough", link: "https://leetcode.com/problems/sliding-window-maximum/" },
    { name: "Design Circular Deque", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/design-circular-deque/" },
  ]),
  "two-pointer": conciseTopic("two-pointer", "Two Pointer", "Easy", "Problem Solving Patterns", "Move two indexes through sorted or paired data to avoid nested loops.", "Opposite Ends", `public boolean hasPair(int[] nums, int target) {
    int l = 0, r = nums.length - 1;
    while (l < r) {
        int sum = nums[l] + nums[r];
        if (sum == target) return true;
        if (sum < target) l++; else r--;
    }
    return false;
}`, [
    { name: "Two Sum II", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/" },
    { name: "Container With Most Water", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/container-with-most-water/" },
  ]),
  "sliding-window": conciseTopic("sliding-window", "Sliding Window", "Medium", "Problem Solving Patterns", "Maintain a moving subarray or substring while updating state incrementally.", "Variable Window", `public int lengthOfLongestSubstring(String s) {
    Map<Character, Integer> last = new HashMap<>();
    int left = 0, best = 0;
    for (int right = 0; right < s.length(); right++) {
        char c = s.charAt(right);
        if (last.containsKey(c)) left = Math.max(left, last.get(c) + 1);
        last.put(c, right);
        best = Math.max(best, right - left + 1);
    }
    return best;
}`, [
    { name: "Longest Substring Without Repeating Characters", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/longest-substring-without-repeating-characters/" },
    { name: "Minimum Window Substring", platform: "LeetCode", difficulty: "Tough", link: "https://leetcode.com/problems/minimum-window-substring/" },
  ]),
  "prefix-sum": conciseTopic("prefix-sum", "Prefix Sum", "Medium", "Problem Solving Patterns", "Precompute cumulative values to answer range questions quickly.", "Range Sum", `public int rangeSum(int[] prefix, int left, int right) {
    return prefix[right + 1] - prefix[left];
}`, [
    { name: "Subarray Sum Equals K", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/subarray-sum-equals-k/" },
    { name: "Range Sum Query Immutable", platform: "LeetCode", difficulty: "Easy", link: "https://leetcode.com/problems/range-sum-query-immutable/" },
  ]),
  "binary-search": conciseTopic("binary-search", "Binary Search", "Medium", "Problem Solving Patterns", "Cut a sorted search space in half using a monotonic condition.", "Search on Answer", `public int lowerBound(int[] a, int target) {
    int lo = 0, hi = a.length;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < target) lo = mid + 1; else hi = mid;
    }
    return lo;
}`, [
    { name: "Search in Rotated Sorted Array", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/search-in-rotated-sorted-array/" },
    { name: "Koko Eating Bananas", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/koko-eating-bananas/" },
  ]),
  "sorting": conciseTopic("sorting", "Sorting", "Easy", "Problem Solving Patterns", "Order data to unlock greedy choices, binary search, or neighbor comparisons.", "Comparator Sorting", `public int[][] sortIntervals(int[][] intervals) {
    Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
    return intervals;
}`, [
    { name: "Merge Intervals", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/merge-intervals/" },
    { name: "Sort Colors", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/sort-colors/" },
  ]),
  "greedy": conciseTopic("greedy", "Greedy", "Medium", "Problem Solving Patterns", "Make the locally best valid choice when it can be proven globally optimal.", "Sort and Pick", `public int findContentChildren(int[] g, int[] s) {
    Arrays.sort(g);
    Arrays.sort(s);
    int child = 0;
    for (int cookie : s) if (child < g.length && cookie >= g[child]) child++;
    return child;
}`, [
    { name: "Jump Game", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/jump-game/" },
    { name: "Assign Cookies", platform: "LeetCode", difficulty: "Easy", link: "https://leetcode.com/problems/assign-cookies/" },
  ]),
  "binary-tree": {
    slug: "binary-tree",
    title: "Binary Tree",
    difficulty: "Medium",
    category: "Trees & Graphs",
    description: "A hierarchical data structure where each node has at most two children, referred to as the left child and the right child.",
    whatIsIt: "Binary Trees model parent-child relationships. Unlike linear structures, they allow for logarithmic search and hierarchical organization. DFS and BFS are the primary ways to navigate them.",
    whyUseIt: "They are the foundation for more advanced structures like BSTs, Heaps, and Tries. They represent hierarchical data like file systems or DOM trees perfectly.",
    whenToUseIt: "Use when data has a natural hierarchy, or when you need to perform operations that involve branching (like binary search) or nested structures.",
    realWorldUse: "Folder structures, HTML/XML parsing (DOM), decision trees in machine learning, and expression parsing in compilers.",
    baseCode: `class TreeNode {
    int val;
    TreeNode left, right;
    TreeNode(int x) { val = x; }
}`,
    complexity: { timeAvg: "O(n) for traversals", timeWorst: "O(n)", space: "O(h) where h is height" },
    patterns: [
      {
        name: "Depth First Search (DFS)",
        description: "Visit nodes recursively (Pre-order, In-order, Post-order). Excellent for path-finding and tree properties.",
        codeSnippet: `public void inorder(TreeNode root) {
    if (root == null) return;
    inorder(root.left);
    System.out.print(root.val + " ");
    inorder(root.right);
}`
      },
      {
        name: "Level Order Traversal (BFS)",
        description: "Visit nodes level by level using a queue. Crucial for finding the shortest distance from root or widest level.",
        codeSnippet: `public List<List<Integer>> levelOrder(TreeNode root) {
    List<List<Integer>> res = new ArrayList<>();
    if (root == null) return res;
    Queue<TreeNode> q = new LinkedList<>();
    q.offer(root);
    while (!q.isEmpty()) {
        int size = q.size();
        List<Integer> level = new ArrayList<>();
        for (int i = 0; i < size; i++) {
            TreeNode node = q.poll();
            level.add(node.val);
            if (node.left != null) q.offer(node.left);
            if (node.right != null) q.offer(node.right);
        }
        res.add(level);
    }
    return res;
}`
      }
    ],
    commonMistakes: [
      "Forgetting the base case (root == null) in recursive functions.",
      "Not handling skewed trees which can cause StackOverflow in deep recursions.",
      "Confusing Pre-order (Root-L-R) with Post-order (L-R-Root)."
    ],
    interviewTips: [
      "Most tree problems can be solved with Recursion (DFS). If you get stuck, try thinking about what the left and right children should return.",
      "If the problem mentions 'levels' or 'breadth', use a Queue (BFS).",
      "For any tree property (height, diameter, balance), the Post-order pattern (process children first) is usually the key."
    ],
    problems: [
      { name: "Maximum Depth of Binary Tree", platform: "LeetCode", difficulty: "Easy", link: "https://leetcode.com/problems/maximum-depth-of-binary-tree/" },
      { name: "Binary Tree Level Order Traversal", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/binary-tree-level-order-traversal/" },
      { name: "Diameter of Binary Tree", platform: "LeetCode", difficulty: "Easy", link: "https://leetcode.com/problems/diameter-of-binary-tree/" },
      { name: "Lowest Common Ancestor", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/" }
    ]
  },
  "bst": {
    slug: "bst",
    title: "Binary Search Tree (BST)",
    difficulty: "Medium",
    category: "Trees & Graphs",
    description: "A binary tree where for every node, values in the left subtree are smaller and values in the right subtree are larger.",
    whatIsIt: "A BST maintains a sorted property. An In-order traversal of a BST always yields elements in non-decreasing order.",
    whyUseIt: "Provides efficient O(log n) search, insertion, and deletion on average. It's essentially a dynamic sorted array.",
    whenToUseIt: "Use when you need to maintain a dynamically changing set of sorted data and perform range queries or search operations.",
    realWorldUse: "Database indexing, implementing 'TreeSets' and 'TreeMaps' in standard libraries, and priority-based schedulers.",
    baseCode: `public TreeNode search(TreeNode root, int key) {
    if (root == null || root.val == key) return root;
    if (key < root.val) return search(root.left, key);
    return search(root.right, key);
}`,
    complexity: { timeAvg: "O(log n) Search/Insert", timeWorst: "O(n) for skewed trees", space: "O(h)" },
    patterns: [
      {
        name: "In-order for Sorted Order",
        description: "The most important property: In-order traversal visits nodes in ascending order.",
        codeSnippet: `// Use a global or passed-in list to store sorted values
void bstInorder(TreeNode root, List<Integer> list) {
    if (root == null) return;
    bstInorder(root.left, list);
    list.add(root.val);
    bstInorder(root.right, list);
}`
      },
      {
        name: "Bounded Validation",
        description: "To check if a tree is a valid BST, you must pass down the 'allowed range' [min, max] for each node.",
        codeSnippet: `public boolean isValid(TreeNode root, long min, long max) {
    if (root == null) return true;
    if (root.val <= min || root.val >= max) return false;
    return isValid(root.left, min, root.val) && isValid(root.right, root.val, max);
}`
      }
    ],
    commonMistakes: [
      "Assuming a tree is a BST just because each node's direct children follow the rule (you must check the entire subtree range).",
      "Not handling the worst-case O(n) skewness in unbalanced trees.",
      "Incorrectly updating pointers during node deletion (especially for nodes with two children)."
    ],
    interviewTips: [
      "In-order Traversal is the 'superpower' of BSTs. If you need sorted data, it's the first thing to reach for.",
      "Range search problems are common: find all nodes in [low, high]. Use the BST property to prune subtrees.",
      "If you need O(log n) in the worst case, mention Balanced Trees (AVL, Red-Black) to the interviewer."
    ],
    problems: [
      { name: "Validate Binary Search Tree", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/validate-binary-search-tree/" },
      { name: "Insert into a Binary Search Tree", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/insert-into-a-binary-search-tree/" },
      { name: "Kth Smallest Element in a BST", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/kth-smallest-element-in-a-bst/" },
      { name: "Delete Node in a BST", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/delete-node-in-a-bst/" }
    ]
  },
  "heap": conciseTopic("heap", "Heap / PriorityQueue", "Medium", "Trees & Graphs", "Repeatedly access the smallest or largest item efficiently.", "Top K", `public int findKthLargest(int[] nums, int k) {
    PriorityQueue<Integer> pq = new PriorityQueue<>();
    for (int x : nums) {
        pq.offer(x);
        if (pq.size() > k) pq.poll();
    }
    return pq.peek();
}`, [
    { name: "Kth Largest Element in an Array", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/kth-largest-element-in-an-array/" },
    { name: "Merge k Sorted Lists", platform: "LeetCode", difficulty: "Tough", link: "https://leetcode.com/problems/merge-k-sorted-lists/" },
  ]),
  "trie": conciseTopic("trie", "Trie", "Tough", "Trees & Graphs", "Store strings by prefix for fast autocomplete and word lookup.", "Prefix Tree", `class TrieNode {
    TrieNode[] child = new TrieNode[26];
    boolean word;
}`, [
    { name: "Implement Trie", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/implement-trie-prefix-tree/" },
    { name: "Word Search II", platform: "LeetCode", difficulty: "Tough", link: "https://leetcode.com/problems/word-search-ii/" },
  ]),
  "graph-basics": {
    slug: "graph-basics",
    title: "Graph Basics",
    difficulty: "Medium",
    category: "Trees & Graphs",
    description: "Model relationships as vertices and edges using Adjacency Lists or Matrices.",
    whatIsIt: "Graphs are the most versatile data structure, representing anything from social networks to city maps. They consist of nodes (vertices) connected by lines (edges).",
    whyUseIt: "Essential for pathfinding, connectivity, and complex relationship modeling.",
    whenToUseIt: "Use when problems involve connections, networks, or state transitions.",
    realWorldUse: "Google Maps, LinkedIn connections, Recommendation engines, and Git commit history.",
    baseCode: `Map<Integer, List<Integer>> graph = new HashMap<>();\npublic void addEdge(int u, int v) {\n    graph.computeIfAbsent(u, k -> new ArrayList<>()).add(v);\n}`,
    complexity: { timeAvg: "O(V + E) for traversal", timeWorst: "O(V^2)", space: "O(V + E)" },
    patterns: [
      {
        name: "Adjacency List",
        description: "The most common way to store a graph. Efficient for sparse graphs.",
        codeSnippet: `Map<Integer, List<Integer>> adj = new HashMap<>();`
      }
    ],
    commonMistakes: ["Not handling cycles (leading to infinite recursion).", "Forgetting to handle disconnected components."],
    interviewTips: ["Always ask if the graph is directed or undirected.", "Ask if edges have weights or can have negative values."],
    problems: [
      { name: "Find if Path Exists in Graph", platform: "LeetCode", difficulty: "Easy", link: "https://leetcode.com/problems/find-if-path-exists-in-graph/" }
    ]
  },
  "bfs": conciseTopic("bfs", "BFS", "Medium", "Trees & Graphs", "Explore a graph level by level with a queue.", "Shortest Unweighted Path", `public int bfs(int start, int target, Map<Integer, List<Integer>> g) {
    Queue<Integer> q = new ArrayDeque<>();
    Set<Integer> seen = new HashSet<>();
    q.offer(start);
    seen.add(start);
    int dist = 0;
    while (!q.isEmpty()) {
        for (int size = q.size(); size > 0; size--) {
            int node = q.poll();
            if (node == target) return dist;
            for (int next : g.getOrDefault(node, List.of())) if (seen.add(next)) q.offer(next);
        }
        dist++;
    }
    return -1;
}`, [
    { name: "01 Matrix", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/01-matrix/" },
    { name: "Shortest Path in Binary Matrix", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/shortest-path-in-binary-matrix/" },
  ]),
  "dfs": conciseTopic("dfs", "DFS", "Medium", "Trees & Graphs", "Explore deeply using recursion or a stack.", "Component Traversal", `public void dfs(int node, Map<Integer, List<Integer>> g, Set<Integer> seen) {
    if (!seen.add(node)) return;
    for (int next : g.getOrDefault(node, List.of())) dfs(next, g, seen);
}`, [
    { name: "Number of Islands", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/number-of-islands/" },
    { name: "Flood Fill", platform: "LeetCode", difficulty: "Easy", link: "https://leetcode.com/problems/flood-fill/" },
  ]),
  "topological-sort": conciseTopic("topological-sort", "Topological Sort", "Tough", "Trees & Graphs", "Order directed acyclic graph nodes so dependencies come first.", "Kahn's Algorithm", `public List<Integer> topo(int n, List<int[]> edges) {
    List<List<Integer>> g = new ArrayList<>();
    int[] indeg = new int[n];
    for (int i = 0; i < n; i++) g.add(new ArrayList<>());
    for (int[] e : edges) { g.get(e[0]).add(e[1]); indeg[e[1]]++; }
    Queue<Integer> q = new ArrayDeque<>();
    for (int i = 0; i < n; i++) if (indeg[i] == 0) q.offer(i);
    List<Integer> order = new ArrayList<>();
    while (!q.isEmpty()) {
        int u = q.poll();
        order.add(u);
        for (int v : g.get(u)) if (--indeg[v] == 0) q.offer(v);
    }
    return order;
}`, [
    { name: "Course Schedule II", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/course-schedule-ii/" },
    { name: "Alien Dictionary", platform: "LeetCode", difficulty: "Tough", link: "https://leetcode.com/problems/alien-dictionary/" },
  ]),
  "dsu": conciseTopic("dsu", "DSU", "Tough", "Trees & Graphs", "Maintain connected components with near-constant union and find.", "Union Find", `class DSU {
    int[] parent;
    DSU(int n) { parent = new int[n]; for (int i = 0; i < n; i++) parent[i] = i; }
    int find(int x) { return parent[x] == x ? x : (parent[x] = find(parent[x])); }
    void union(int a, int b) { parent[find(a)] = find(b); }
}`, [
    { name: "Redundant Connection", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/redundant-connection/" },
    { name: "Accounts Merge", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/accounts-merge/" },
  ]),
  "backtracking": conciseTopic("backtracking", "Backtracking", "Tough", "Advanced Algorithms", "Explore choices, undo them, and prune invalid paths.", "Choose Explore Undo", `public void subsets(int[] nums, int i, List<Integer> path, List<List<Integer>> ans) {
    if (i == nums.length) { ans.add(new ArrayList<>(path)); return; }
    path.add(nums[i]);
    subsets(nums, i + 1, path, ans);
    path.remove(path.size() - 1);
    subsets(nums, i + 1, path, ans);
}`, [
    { name: "Subsets", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/subsets/" },
    { name: "N-Queens", platform: "LeetCode", difficulty: "Tough", link: "https://leetcode.com/problems/n-queens/" },
  ]),
  "segment-tree": conciseTopic("segment-tree", "Segment Tree", "Tough", "Advanced Algorithms", "Answer range queries with updates in logarithmic time.", "Range Query Tree", `public int query(int node, int l, int r, int ql, int qr, int[] tree) {
    if (qr < l || r < ql) return 0;
    if (ql <= l && r <= qr) return tree[node];
    int mid = l + (r - l) / 2;
    return query(node * 2, l, mid, ql, qr, tree)
         + query(node * 2 + 1, mid + 1, r, ql, qr, tree);
}`, [
    { name: "Range Sum Query Mutable", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/range-sum-query-mutable/" },
    { name: "Xenia and Bit Operations", platform: "Codeforces", difficulty: "Medium", link: "https://codeforces.com/problemset/problem/339/D" },
  ]),
  "fenwick-tree": conciseTopic("fenwick-tree", "Fenwick Tree", "Tough", "Advanced Algorithms", "Use binary indexed tree arrays for prefix queries with updates.", "Lowbit Updates", `public void add(int[] bit, int i, int delta) {
    for (; i < bit.length; i += i & -i) bit[i] += delta;
}
public int sum(int[] bit, int i) {
    int ans = 0;
    for (; i > 0; i -= i & -i) ans += bit[i];
    return ans;
}`, [
    { name: "Count of Smaller Numbers After Self", platform: "LeetCode", difficulty: "Tough", link: "https://leetcode.com/problems/count-of-smaller-numbers-after-self/" },
    { name: "Inversions after Shuffle", platform: "Codeforces", difficulty: "Tough", link: "https://codeforces.com/problemset" },
  ]),
  "shortest-path": conciseTopic("shortest-path", "Shortest Path", "Tough", "Advanced Algorithms", "Find minimum-cost routes in weighted or unweighted graphs.", "Dijkstra", `public int[] dijkstra(List<int[]>[] g, int src) {
    int[] dist = new int[g.length];
    Arrays.fill(dist, Integer.MAX_VALUE);
    PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[1]));
    dist[src] = 0;
    pq.offer(new int[]{src, 0});
    while (!pq.isEmpty()) {
        int[] cur = pq.poll();
        if (cur[1] != dist[cur[0]]) continue;
        for (int[] e : g[cur[0]]) if (cur[1] + e[1] < dist[e[0]]) {
            dist[e[0]] = cur[1] + e[1];
            pq.offer(new int[]{e[0], dist[e[0]]});
        }
    }
    return dist;
}`, [
    { name: "Network Delay Time", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/network-delay-time/" },
    { name: "Dijkstra?", platform: "Codeforces", difficulty: "Medium", link: "https://codeforces.com/problemset/problem/20/C" },
  ]),
  "mst": conciseTopic("mst", "MST", "Tough", "Advanced Algorithms", "Connect all nodes with minimum total edge weight.", "Kruskal", `public int kruskal(int n, int[][] edges) {
    Arrays.sort(edges, Comparator.comparingInt(e -> e[2]));
    DSU dsu = new DSU(n);
    int cost = 0;
    for (int[] e : edges) {
        if (dsu.find(e[0]) != dsu.find(e[1])) {
            dsu.union(e[0], e[1]);
            cost += e[2];
        }
    }
    return cost;
}`, [
    { name: "Min Cost to Connect All Points", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/min-cost-to-connect-all-points/" },
    { name: "Road Construction", platform: "Codeforces", difficulty: "Medium", link: "https://codeforces.com/problemset/problem/25/D" },
  ]),
  "kmp": conciseTopic("kmp", "KMP", "Tough", "Advanced Algorithms", "Search a pattern in text without rechecking matched characters.", "Prefix Function", `public int[] lps(String p) {
    int[] pi = new int[p.length()];
    for (int i = 1, j = 0; i < p.length(); i++) {
        while (j > 0 && p.charAt(i) != p.charAt(j)) j = pi[j - 1];
        if (p.charAt(i) == p.charAt(j)) j++;
        pi[i] = j;
    }
    return pi;
}`, [
    { name: "Find the Index of the First Occurrence", platform: "LeetCode", difficulty: "Easy", link: "https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/" },
    { name: "Password", platform: "Codeforces", difficulty: "Tough", link: "https://codeforces.com/problemset/problem/126/B" },
  ]),
  "rabin-karp": conciseTopic("rabin-karp", "Rabin Karp", "Tough", "Advanced Algorithms", "Use rolling hashes for fast substring matching.", "Rolling Hash", `public long roll(long hash, int out, int in, long pow, long mod) {
    hash = (hash - out * pow % mod + mod) % mod;
    hash = (hash * 911382323 + in) % mod;
    return hash;
}`, [
    { name: "Repeated DNA Sequences", platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/repeated-dna-sequences/" },
    { name: "Good Substrings", platform: "Codeforces", difficulty: "Medium", link: "https://codeforces.com/problemset/problem/271/D" },
  ])
};

// Helper function to get all topics as an array
export function getAllTopicsArray(): TopicData[] {
  return Object.values(allTopics);
}

export interface ProblemWithTopic extends Problem {
  id: string;
  topicSlug: string;
  topicTitle: string;
}

export function getAllProblems(): ProblemWithTopic[] {
  return getAllTopicsArray().flatMap((topic) =>
    topic.problems.map((problem) => ({
      ...problem,
      id: `${topic.slug}:${problem.name}`,
      topicSlug: topic.slug,
      topicTitle: topic.title,
    })),
  );
}
