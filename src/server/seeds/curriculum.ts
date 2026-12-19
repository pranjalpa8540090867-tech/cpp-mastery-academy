import type { SeedStage, SeedTopic } from './types.js';

export const SEED_STAGES: SeedStage[] = [
  {
    slug: 'stage-1-fundamentals',
    stageNumber: 1,
    title: 'Programming Fundamentals',
    description:
      'Build rock-solid basics: how C++ compiles and runs, program structure, I/O, variables, data types, operators, type conversion, and core math.',
    icon: 'terminal',
  },
  {
    slug: 'stage-2-conditionals',
    stageNumber: 2,
    title: 'Conditional Statements',
    description:
      'Teach your programs to make decisions using if, if-else, nested conditions, else-if ladders, switch statements, and ternary operators.',
    icon: 'git-branch',
  },
  {
    slug: 'stage-3-loops-logic',
    stageNumber: 3,
    title: 'Loops and Logic Building',
    description:
      'Develop true problem-solving intuition with for/while/do-while loops, nested loops, patterns, digit manipulation, primes, Armstrong, GCD & LCM.',
    icon: 'repeat',
  },
  {
    slug: 'stage-4-functions',
    stageNumber: 4,
    title: 'Functions & Recursion',
    description:
      'Write modular, reusable code with declarations, overloading, pass-by-value vs reference, variable scope, and recursive call stacks.',
    icon: 'layers',
  },
  {
    slug: 'stage-5-arrays-strings',
    stageNumber: 5,
    title: 'Arrays and Strings',
    description:
      'Master contiguous memory collections, 1D/2D arrays, matrices, character arrays, std::string manipulation, searching, and basic sorting.',
    icon: 'grid',
  },
  {
    slug: 'stage-6-pointers-memory',
    stageNumber: 6,
    title: 'Pointers and Memory',
    description:
      'Understand stack vs heap memory, addresses, pointer arithmetic, references, dynamic allocation, RAII, and modern smart pointers.',
    icon: 'cpu',
  },
  {
    slug: 'stage-7-oop',
    stageNumber: 7,
    title: 'Object-Oriented Programming',
    description:
      'Design real-world systems with classes, objects, constructors, destructors, encapsulation, abstraction, inheritance, polymorphism, virtual functions, and operator overloading.',
    icon: 'box',
  },
  {
    slug: 'stage-8-stl',
    stageNumber: 8,
    title: 'Standard Template Library',
    description:
      'Multiply your velocity with pair, vector, list, stack, queue, deque, set, multiset, map, unordered_map, priority_queue, iterators, and algorithms.',
    icon: 'package',
  },
  {
    slug: 'stage-9-dsa',
    stageNumber: 9,
    title: 'Data Structures & Algorithms',
    description:
      'Master Big-O analysis, binary search, sorting, linked lists, hashing, trees, BSTs, heaps, tries, graphs, BFS/DFS, greedy, backtracking, and dynamic programming.',
    icon: 'network',
  },
  {
    slug: 'stage-10-advanced',
    stageNumber: 10,
    title: 'Advanced Problem Solving',
    description:
      'Reach competitive & placement mastery with two pointers, sliding window, prefix sums, difference arrays, bitmasks, monotonic stacks, binary search on answer, DSU, topological sort, shortest paths, and advanced DP.',
    icon: 'zap',
  },
];

export const SEED_TOPICS: SeedTopic[] = [
  // STAGE 1
  {
    stageSlug: 'stage-1-fundamentals',
    slug: 'cpp-basics-io',
    title: 'Intro, Structure, I/O & Data Types',
    summary: 'How C++ compiles, anatomy of a program, cin/cout, variables, constants, and primitive data types.',
    orderIndex: 1,
    minPracticeRequired: 4,
    masteryAccuracyThreshold: 80,
    subtopics: [
      { slug: 'program-structure', title: 'Compiler & Program Structure', description: 'Preprocessing, compiling, linking, main()' },
      { slug: 'io-variables', title: 'Input, Output & Variables', description: 'cin, cout, declaration, constants' },
      { slug: 'data-types', title: 'Data Types & Overflow', description: 'int, long long, double, char, bool' },
    ],
    lessonMarkdown: `## How a C++ Program Works
C++ is a **compiled** language. When you click Run:
1. **Preprocessor** expands \`#include <iostream>\` and macros.
2. **Compiler** translates C++ code into assembly / object code and checks syntax & types.
3. **Linker** connects your object code with the C++ Standard Library to produce an executable.
4. **Execution** begins at \`int main()\` and ends when \`return 0;\` runs.

### Primitive Data Types (Typical 64-bit)
| Type | Size | Typical Range | Use When |
|---|---|---|---|
| \`int\` | 4 bytes | $-2.14 \\times 10^9$ to $2.14 \\times 10^9$ | Standard counters & small integers |
| \`long long\` | 8 bytes | $\\pm 9.22 \\times 10^{18}$ | Sums, products, large constraints |
| \`double\` | 8 bytes | ~15 decimal digits | Decimals & geometry |
| \`char\` | 1 byte | Single ASCII character | Letters, digits as chars |
| \`bool\` | 1 byte | \`true\` or \`false\` | Flags & logical results |

### Fast Input/Output
Use \`ios::sync_with_stdio(false); cin.tie(nullptr);\` and prefer \`'\\n'\` over \`endl\` when printing many lines because \`endl\` flushes the buffer every time.`,
    syntaxExamples: [
      {
        title: 'Minimal C++ Program & Variables',
        code: `#include <iostream>
using namespace std;

int main() {
    const double PI = 3.14159;
    int radius = 5;
    cout << "Area = " << PI * radius * radius << '\\n';
    return 0;
}`,
        explanation: 'const guarantees PI cannot be accidentally modified later.',
        output: 'Area = 78.5397',
      },
      {
        title: 'Reading Multiple Inputs & Formatting Decimals',
        code: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    long long a, b;
    cin >> a >> b;
    cout << fixed << setprecision(2) << (a + b) / 2.0 << '\\n';
    return 0;
}`,
        explanation: 'Dividing by 2.0 (double) avoids integer truncation.',
        output: 'For 5 6 -> 5.50',
      },
    ],
    dryRun: [
      { step: 1, state: 'int a, b; (uninitialized)', note: 'Reserve memory slots for a and b.' },
      { step: 2, state: 'cin >> a >> b -> a=7, b=4', note: 'Read whitespace-separated integers.' },
      { step: 3, state: 'cout << (a + b)', note: 'Evaluate 7 + 4 = 11, write to stdout.' },
      { step: 4, state: 'return 0;', note: 'Signal successful exit to the OS.' },
    ],
    commonPitfalls: [
      'Forgetting `#include <iostream>` or `#include <iomanip>` when using `cin`, `cout`, or `setprecision`.',
      'Using an uninitialized local variable (contains garbage memory in C++).',
      'Integer overflow: multiplying two `int` values around `10^5` overflows 32-bit `int` (~2.1e9). Cast to `long long`!',
      'Using `endl` inside huge loops (causes Time Limit Exceeded compared to `\\n`).',
    ],
  },
  {
    stageSlug: 'stage-1-fundamentals',
    slug: 'operators-and-math',
    title: 'Operators, Type Conversion & Basic Math',
    summary: 'Arithmetic, relational, logical, assignment, increment/decrement, casting, and foundational math formulas.',
    orderIndex: 2,
    minPracticeRequired: 4,
    masteryAccuracyThreshold: 80,
    subtopics: [
      { slug: 'arithmetic-assign', title: 'Arithmetic & Assignment', description: '+, -, *, /, %, +=, ++, --' },
      { slug: 'relational-logical', title: 'Relational & Logical', description: '==, !=, <, >, &&, ||, !' },
      { slug: 'type-casting', title: 'Type Conversion & Math', description: 'static_cast, integer division, formulas' },
    ],
    lessonMarkdown: `## Operators & Precedence
- **Arithmetic:** \`+\`, \`-\`, \`*\`, \`/\` (truncates toward zero for integers!), \`%\` (remainder).
- **Assignment:** \`=\`, \`+=\`, \`-=\`, \`*=\`, \`/=\`, \`%=\`.
- **Increment/Decrement:** \`++x\` (increment then use) vs \`x++\` (use then increment).
- **Relational:** \`==\`, \`!=\`, \`<\`, \`<=\`, \`>\`, \`>=\` (return \`bool\`).
- **Logical:** \`&&\` (AND), \`||\` (OR), \`!\` (NOT) with short-circuit evaluation.

### Explicit Type Conversion
Always prefer \`static_cast<double>(sum) / count\` instead of \`sum / count\`, because dividing two \`int\` values silently drops the fractional part.`,
    syntaxExamples: [
      {
        title: 'Integer Division vs Floating Division',
        code: `int a = 7, b = 2;
cout << (a / b) << '\\n';                    // 3
cout << (static_cast<double>(a) / b) << '\\n'; // 3.5
cout << (a % b) << '\\n';                    // 1`,
        explanation: 'Cast at least one operand to double before dividing to preserve decimals.',
        output: '3\n3.5\n1',
      },
      {
        title: 'Pre-increment vs Post-increment',
        code: `int x = 5;
cout << x++ << '\\n'; // prints 5, then x becomes 6
cout << ++x << '\\n'; // x becomes 7, then prints 7`,
        explanation: 'Prefer ++i in standalone statements and loops.',
        output: '5\n7',
      },
    ],
    dryRun: [
      { step: 1, state: 'n = 1234', note: 'Start with a 4-digit integer.' },
      { step: 2, state: 'n % 10 -> 4', note: 'Modulo 10 extracts the last digit.' },
      { step: 3, state: 'n / 10 -> 123', note: 'Integer division by 10 removes the last digit.' },
    ],
    commonPitfalls: [
      'Writing `=` instead of `==` when checking equality.',
      'Assuming `5 / 2` gives `2.5` — in C++ it gives `2`!',
      'Using `pow(a, b)` for exact integer formulas when `long long` multiplication is safer and exact.',
      'Dividing or taking modulo by zero (`b == 0` causes runtime crash).',
    ],
  },

  // STAGE 2
  {
    stageSlug: 'stage-2-conditionals',
    slug: 'if-else-branching',
    title: 'If, If-Else, Nested & Else-If Ladders',
    summary: 'Decision-making control flow for mutually exclusive ranges, multi-condition rules, and edge-case validation.',
    orderIndex: 1,
    minPracticeRequired: 4,
    masteryAccuracyThreshold: 80,
    subtopics: [
      { slug: 'basic-if-else', title: 'If & If-Else', description: 'Binary branches and guards' },
      { slug: 'else-if-nested', title: 'Else-If Ladders & Nesting', description: 'Ordered ranges and compound logic' },
    ],
    lessonMarkdown: `## Branching Logic in C++
Use **\`if / else if / else\`** when checking ranges or complex boolean expressions. Branches are evaluated top-to-bottom and **only the first matching branch executes**.

Always order range checks monotonically (e.g., \`>= 90\`, then \`>= 80\`, then \`>= 70\`) so earlier rules never accidentally swallow later ones.`,
    syntaxExamples: [
      {
        title: 'Leap Year Boolean Rule',
        code: `bool isLeap = (year % 400 == 0) || (year % 4 == 0 && year % 100 != 0);
if (isLeap) cout << "LEAP\\n";
else cout << "COMMON\\n";`,
        explanation: 'Combine && and || clearly with parentheses.',
        output: '2000 -> LEAP, 1900 -> COMMON',
      },
    ],
    dryRun: [
      { step: 1, state: 'score = 84', note: 'Input value enters ladder.' },
      { step: 2, state: 'score >= 90 -> false', note: 'Skip Grade A branch.' },
      { step: 3, state: 'score >= 80 -> true', note: 'Print Grade B and skip remaining branches.' },
    ],
    commonPitfalls: [
      'Chained comparisons like `0 < x < 10` do NOT work mathematically in C++! Write `0 < x && x < 10`.',
      'Missing braces `{}` around multi-line `if` bodies (the dangling-else bug).',
      'Checking conditions in wrong order (e.g., checking `n % 3 == 0` before `n % 15 == 0` in FizzBuzz).',
    ],
  },
  {
    stageSlug: 'stage-2-conditionals',
    slug: 'switch-and-ternary',
    title: 'Switch, Ternary & Real-World Rules',
    summary: 'Clean multi-way dispatch with switch/case/break, compact conditional expressions, and business-rule problems.',
    orderIndex: 2,
    minPracticeRequired: 4,
    masteryAccuracyThreshold: 80,
    subtopics: [
      { slug: 'switch-stmt', title: 'Switch Statements', description: 'Discrete integral/char cases and break' },
      { slug: 'ternary-rules', title: 'Ternary & Real-World Decisions', description: 'cond ? a : b, calculators, billing' },
    ],
    lessonMarkdown: `## Switch & Conditional Operator
Use **\`switch\`** when dispatching on exact constant values of an \`int\` or \`char\`. Always terminate each case with \`break;\` unless fall-through is intentional.

Use the **ternary operator** \`condition ? valueIfTrue : valueIfFalse\` for short, readable value selection.`,
    syntaxExamples: [
      {
        title: 'Switch Calculator Dispatch',
        code: `switch (op) {
    case '+': cout << a + b; break;
    case '-': cout << a - b; break;
    case '*': cout << a * b; break;
    default: cout << "INVALID";
}`,
        explanation: 'default catches unexpected inputs cleanly.',
      },
    ],
    dryRun: [
      { step: 1, state: "op = '-'", note: 'Jump directly to matching case label.' },
      { step: 2, state: 'cout << a - b; break;', note: 'Execute subtraction and exit switch block.' },
    ],
    commonPitfalls: [
      'Forgetting `break;` causes unintended fall-through into the next `case`.',
      'Attempting to `switch` on a `std::string` (C++ switch only accepts integral/enum types).',
      'Over-nesting ternary operators — readability always beats clever one-liners.',
    ],
  },

  // STAGE 3
  {
    stageSlug: 'stage-3-loops-logic',
    slug: 'loops-and-patterns',
    title: 'Loops, Nested Loops & Pattern Printing',
    summary: 'Master for, while, do-while, break/continue, accumulators, and row-column symmetry for patterns.',
    orderIndex: 1,
    minPracticeRequired: 5,
    masteryAccuracyThreshold: 80,
    subtopics: [
      { slug: 'basic-loops', title: 'For, While & Do-While', description: 'Counting, sums, factorials, break/continue' },
      { slug: 'patterns', title: 'Nested Loops & Patterns', description: 'Triangles, pyramids, grids' },
    ],
    lessonMarkdown: `## Thinking in Loops
Every loop has three parts: **initialization**, **continuation condition**, and **state update**.
For **pattern printing**, break every shape into:
1. Outer loop = row \`i\` from \`1\` to \`n\`.
2. Inner loop(s) = spaces count + symbol count as a formula of \`i\` and \`n\`.`,
    syntaxExamples: [
      {
        title: 'Right-Angled Star Triangle',
        code: `for (int i = 1; i <= n; ++i) {
    for (int j = 1; j <= i; ++j) cout << '*';
    cout << '\\n';
}`,
        explanation: 'Row i prints exactly i stars.',
        output: 'For n=3:\n*\n**\n***',
      },
    ],
    dryRun: [
      { step: 1, state: 'i=1, j=1', note: 'Print "*" then newline.' },
      { step: 2, state: 'i=2, j=1..2', note: 'Print "**" then newline.' },
      { step: 3, state: 'i=3, j=1..3', note: 'Print "***" then newline.' },
    ],
    commonPitfalls: [
      'Off-by-one bounds (`< n` vs `<= n`).',
      'Infinite loops when forgetting to update the loop variable inside a `while` loop.',
      'Forgetting to initialize sum to `0` or product/factorial to `1`.',
    ],
  },
  {
    stageSlug: 'stage-3-loops-logic',
    slug: 'digit-manipulation',
    title: 'Digit Manipulation & Number Logic',
    summary: 'Count digits, reverse integers, check palindromes, Armstrong numbers, and digit-property puzzles.',
    orderIndex: 2,
    minPracticeRequired: 4,
    masteryAccuracyThreshold: 80,
    subtopics: [
      { slug: 'digits-core', title: 'Extract, Count & Reverse', description: 'Modulo/divide-by-10 idiom' },
      { slug: 'special-numbers', title: 'Palindrome & Armstrong', description: 'Preserving originals and safe powers' },
    ],
    lessonMarkdown: `## The Digit Extraction Idiom
\`while (n > 0) { int d = n % 10; /* use d */ n /= 10; }\`
- **Edge case:** What if the input \`n == 0\`? Handle it explicitly (0 has **1** digit, not 0!).
- **Preservation:** Save \`long long orig = n;\` before modifying \`n\` so you can compare against it afterward (palindrome, Armstrong).`,
    syntaxExamples: [
      {
        title: 'Reversing a Positive Integer Safely',
        code: `long long rev = 0, temp = n;
while (temp > 0) {
    rev = rev * 10 + (temp % 10);
    temp /= 10;
}`,
        explanation: 'Use long long to avoid overflow when reversing large 32-bit integers.',
      },
    ],
    dryRun: [
      { step: 1, state: 'temp=121, rev=0', note: 'Save original copy.' },
      { step: 2, state: 'd=1, rev=1, temp=12', note: 'Append last digit.' },
      { step: 3, state: 'd=2, rev=12, temp=1', note: 'Shift left & append 2.' },
      { step: 4, state: 'd=1, rev=121, temp=0', note: 'Matches orig -> Palindrome!' },
    ],
    commonPitfalls: [
      'Forgetting `n == 0` when counting digits.',
      'Modifying `n` directly inside the loop and then comparing `rev == n` (which is always `rev == 0`).',
      'Using `pow(d, digits)` with floating point instead of exact integer multiplication.',
    ],
  },
  {
    stageSlug: 'stage-3-loops-logic',
    slug: 'number-theory-basics',
    title: 'Primes, GCD, LCM & Math Problem Solving',
    summary: 'Trial division in O(sqrt(N)), Euclidean algorithm for GCD/LCM, Fibonacci, divisors, and factorization.',
    orderIndex: 3,
    minPracticeRequired: 4,
    masteryAccuracyThreshold: 80,
    subtopics: [
      { slug: 'primes-divisors', title: 'Primes & Divisors', description: 'sqrt(N) optimization' },
      { slug: 'gcd-lcm', title: 'GCD, LCM & Sequences', description: 'Euclidean algorithm, overflow-safe LCM' },
    ],
    lessonMarkdown: `## Essential Number Theory
- **Primality in $O(\\sqrt{N})$:** Any composite number $N$ has at least one divisor $\\le \\sqrt{N}$. Loop \`for (long long i = 2; i * i <= n; ++i)\`.
- **Euclidean GCD in $O(\\log(\\min(a,b)))$:** \`gcd(a, b) = gcd(b, a % b)\` until \`b == 0\`.
- **Overflow-safe LCM:** Write \`(a / gcd(a, b)) * b\`, **NOT** \`(a * b) / gcd(a, b)\`!`,
    syntaxExamples: [
      {
        title: 'Euclidean Algorithm',
        code: `long long myGcd(long long a, long long b) {
    while (b != 0) {
        long long t = a % b;
        a = b;
        b = t;
    }
    return a;
}`,
        explanation: 'Runs in logarithmic time even for 10^18 inputs.',
      },
    ],
    dryRun: [
      { step: 1, state: 'a=48, b=18', note: '48 % 18 = 12' },
      { step: 2, state: 'a=18, b=12', note: '18 % 12 = 6' },
      { step: 3, state: 'a=12, b=6', note: '12 % 6 = 0' },
      { step: 4, state: 'a=6, b=0', note: 'Return GCD = 6.' },
    ],
    commonPitfalls: [
      'Marking `1` or `0` or negative numbers as prime (primes are strictly `>= 2`).',
      'Overflowing `a * b` before dividing by `gcd(a, b)` in LCM.',
      'Using `i <= sqrt(n)` with floating-point rounding instead of `i * i <= n` (with `long long`).',
    ],
  },

  // STAGE 4
  {
    stageSlug: 'stage-4-functions',
    slug: 'functions-and-scope',
    title: 'Functions, Overloading & References',
    summary: 'Declarations, definitions, parameters, return types, overloading, pass-by-value vs reference, and scope.',
    orderIndex: 1,
    minPracticeRequired: 3,
    masteryAccuracyThreshold: 80,
    subtopics: [
      { slug: 'decl-overload', title: 'Functions & Overloading', description: 'Signatures, return values, scope' },
      { slug: 'val-ref', title: 'Value vs Reference', description: 'Avoiding copies and mutating callers' },
    ],
    lessonMarkdown: `## Modular C++ Functions
- **Pass by value (\`int x\`)**: makes a copy; safe for tiny primitives.
- **Pass by reference (\`int& x\`)**: aliases the caller's variable so changes persist.
- **Pass by const reference (\`const vector<int>& v\`)**: zero copy AND guaranteed read-only!
- **Function Overloading**: multiple functions may share a name if parameter types or counts differ.`,
    syntaxExamples: [
      {
        title: 'Pass by Reference Swap',
        code: `void swapVals(int& a, int& b) {
    int temp = a;
    a = b;
    b = temp;
}`,
        explanation: 'Changes to a and b affect the caller variables directly.',
      },
    ],
    dryRun: [
      { step: 1, state: 'caller: x=3, y=9', note: 'Pass references to x and y.' },
      { step: 2, state: 'temp=3; x=9; y=3;', note: 'Mutate aliases in place.' },
      { step: 3, state: 'caller: x=9, y=3', note: 'Swapped values persist.' },
    ],
    commonPitfalls: [
      'Forgetting a `return` statement on one branch of a non-`void` function.',
      'Passing large vectors/strings by value inside loops ($O(N)$ copy per call!).',
      'Variable shadowing inside inner scopes leading to subtle bugs.',
    ],
  },
  {
    stageSlug: 'stage-4-functions',
    slug: 'recursion-fundamentals',
    title: 'Recursion & Call Stack Thinking',
    summary: 'Base cases, recurrence relations, call-stack unwinding, fast exponentiation, and classic recursive problems.',
    orderIndex: 2,
    minPracticeRequired: 3,
    masteryAccuracyThreshold: 80,
    subtopics: [
      { slug: 'base-recurrence', title: 'Base Cases & Stack', description: 'Termination and unwinding order' },
      { slug: 'classic-recursion', title: 'Classic Recursion', description: 'Fast power, subsets, Hanoi count' },
    ],
    lessonMarkdown: `## The Three Laws of Recursion
1. Define a crystal-clear **base case** that stops immediately.
2. Make every recursive call move strictly closer to the base case.
3. Trust the **recursive leap of faith**: assume \`f(n-1)\` returns the right answer, and build \`f(n)\` from it.`,
    syntaxExamples: [
      {
        title: 'Binary Exponentiation (Recursive)',
        code: `long long modPow(long long base, long long exp, long long mod) {
    if (exp == 0) return 1;
    long long half = modPow(base, exp / 2, mod);
    long long res = (half * half) % mod;
    if (exp % 2 == 1) res = (res * (base % mod)) % mod;
    return res;
}`,
        explanation: 'Computes base^exp % mod in O(log exp) time.',
      },
    ],
    dryRun: [
      { step: 1, state: 'modPow(2, 5)', note: 'Calls modPow(2, 2).' },
      { step: 2, state: 'modPow(2, 2)', note: 'Calls modPow(2, 1) -> 2, squares to 4.' },
      { step: 3, state: 'unwind (2, 5)', note: '4 * 4 * 2 = 32.' },
    ],
    commonPitfalls: [
      'Missing or unreachable base case causes stack overflow (SIGSEGV).',
      'Exponential recomputation in naive `fib(n)` — memoization turns $O(2^N)$ into $O(N)$.',
      'Passing large vectors by value into recursive calls instead of by reference.',
    ],
  },

  // STAGE 5
  {
    stageSlug: 'stage-5-arrays-strings',
    slug: 'arrays-1d-operations',
    title: '1D Arrays, Search & Basic Sorting',
    summary: 'Traversal, insertion/deletion shifts, min/max, rotations, linear search, bubble/selection/insertion sort.',
    orderIndex: 1,
    minPracticeRequired: 4,
    masteryAccuracyThreshold: 80,
    subtopics: [
      { slug: 'traversal-mutate', title: 'Traversal & Shifting', description: 'Min/max, reverse, rotate, insert/delete' },
      { slug: 'search-basic-sort', title: 'Searching & Basic Sorts', description: 'Linear search, bubble, insertion, selection' },
    ],
    lessonMarkdown: `## Working with 1D Arrays
Arrays store elements in **contiguous memory**, giving $O(1)$ index access \`a[i]\` for \`0 <= i < n\`.
Inserting or deleting in the middle requires shifting elements in $O(N)$ time.`,
    syntaxExamples: [
      {
        title: 'In-Place Array Reversal',
        code: `int l = 0, r = n - 1;
while (l < r) {
    swap(a[l], a[r]);
    ++l; --r;
}`,
        explanation: 'Swaps symmetric pairs in O(N) time and O(1) extra space.',
      },
    ],
    dryRun: [
      { step: 1, state: '[1,2,3,4], l=0, r=3', note: 'Swap 1 and 4 -> [4,2,3,1].' },
      { step: 2, state: 'l=1, r=2', note: 'Swap 2 and 3 -> [4,3,2,1].' },
      { step: 3, state: 'l=2, r=1', note: 'l >= r -> stop.' },
    ],
    commonPitfalls: [
      'Initializing `maxVal = 0` fails when all array elements are negative! Use `a[0]` or `LLONG_MIN`.',
      'Accessing `a[n]` or `a[-1]` causes Undefined Behavior.',
      'Forgetting `n == 0` empty-array guards.',
    ],
  },
  {
    stageSlug: 'stage-5-arrays-strings',
    slug: 'arrays-2d-matrices',
    title: '2D Arrays & Matrix Operations',
    summary: 'Row/column traversals, transpose, rotation, diagonals, matrix multiplication, and spiral walks.',
    orderIndex: 2,
    minPracticeRequired: 3,
    masteryAccuracyThreshold: 80,
    subtopics: [
      { slug: 'matrix-basics', title: 'Rows, Columns & Transpose', description: 'Nested traversal and indexing' },
      { slug: 'matrix-patterns', title: 'Spiral & Rotation', description: 'Boundary shrinking techniques' },
    ],
    lessonMarkdown: `## Matrix Coordinates
In an $R \\times C$ matrix:
- Primary diagonal: \`i == j\`.
- Secondary diagonal (square $N \\times N$): \`i + j == N - 1\`.
- Transpose: \`T[j][i] = M[i][j]\`.
- 90° clockwise rotation: **transpose**, then **reverse each row**.`,
    syntaxExamples: [
      {
        title: 'Declaring a Dynamic R x C Matrix',
        code: `vector<vector<int>> mat(R, vector<int>(C, 0));
for (int i = 0; i < R; ++i)
    for (int j = 0; j < C; ++j)
        cin >> mat[i][j];`,
        explanation: 'Prefer vector<vector<int>> over non-standard VLAs.',
      },
    ],
    dryRun: [
      { step: 1, state: 'top=0, bottom=R-1, left=0, right=C-1', note: 'Initialize 4 spiral walls.' },
      { step: 2, state: 'traverse top row, top++', note: 'Shrink unvisited box after each edge.' },
    ],
    commonPitfalls: [
      'Confusing `R` (rows) and `C` (columns) on non-square matrices.',
      'Double-counting the center element of an odd-sized square matrix when summing both diagonals.',
      'Double-printing rows/cols in spiral traversal when `top == bottom` or `left == right`.',
    ],
  },
  {
    stageSlug: 'stage-5-arrays-strings',
    slug: 'strings-and-chars',
    title: 'Character Arrays & Strings',
    summary: 'ASCII operations, frequency arrays, palindrome checks, anagrams, reversal, compression, and parsing.',
    orderIndex: 3,
    minPracticeRequired: 4,
    masteryAccuracyThreshold: 80,
    subtopics: [
      { slug: 'char-ascii', title: 'ASCII & Frequency Counts', description: 'Case conversion, 26-bucket counts' },
      { slug: 'string-algos', title: 'String Manipulation', description: 'Palindromes, anagrams, compression, words' },
    ],
    lessonMarkdown: `## Mastering \`std::string\`
- Convert lowercase char to index: \`c - 'a'\` (range \`0..25\`).
- Always use \`getline(cin, s)\` when input contains spaces (remember \`cin.ignore()\` after \`cin >> n\`).
- Strings are **mutable** in C++: \`s[i] = toupper(s[i]);\` runs in $O(1)$.`,
    syntaxExamples: [
      {
        title: 'Frequency Counting for Anagrams',
        code: `int freq[26] = {0};
for (char c : a) freq[c - 'a']++;
for (char c : b) freq[c - 'a']--;`,
        explanation: 'If all 26 buckets equal 0, a and b are anagrams.',
      },
    ],
    dryRun: [
      { step: 1, state: 'a="listen", b="silent"', note: 'Equal lengths.' },
      { step: 2, state: 'increment for a, decrement for b', note: 'Every letter cancels to 0.' },
    ],
    commonPitfalls: [
      'Using `cin >> s` when the problem expects a full line with spaces.',
      'Calling `s.substr(...)` inside loops unnecessarily (allocates copies).',
      'Casting `char` directly to `unsigned char` before `isalpha`/`tolower` avoids UB for negative chars.',
    ],
  },

  // STAGE 6
  {
    stageSlug: 'stage-6-pointers-memory',
    slug: 'pointers-and-references',
    title: 'Pointers, Pointer Arithmetic & References',
    summary: 'Addresses (&), dereferencing (*), pointer math over arrays, const pointers, and references.',
    orderIndex: 1,
    minPracticeRequired: 3,
    masteryAccuracyThreshold: 80,
    subtopics: [
      { slug: 'ptr-basics', title: 'Addresses & Dereferencing', description: 'Null guards and indirection' },
      { slug: 'ptr-arith', title: 'Pointer Arithmetic', description: 'Walking arrays via pointers' },
    ],
    lessonMarkdown: `## Pointers vs References
- A **pointer** stores a memory address (\`int* p = &x;\`), can be \`nullptr\`, and can be reassigned.
- A **reference** (\`int& r = x;\`) is an alias bound once at initialization and cannot be null.
- Pointer arithmetic advances by \`sizeof(T)\` bytes: \`*(arr + i)\` equals \`arr[i]\`.`,
    syntaxExamples: [
      {
        title: 'Traversing with Pointers',
        code: `int arr[] = {10, 20, 30};
for (int* p = arr; p < arr + 3; ++p)
    cout << *p << ' ';`,
        explanation: '++p moves forward by sizeof(int) bytes automatically.',
        output: '10 20 30 ',
      },
    ],
    dryRun: [
      { step: 1, state: 'p = &arr[0]', note: '*p evaluates to 10.' },
      { step: 2, state: '++p -> &arr[1]', note: '*p evaluates to 20.' },
    ],
    commonPitfalls: [
      'Dereferencing `nullptr` or an uninitialized pointer crashes immediately.',
      'Returning a pointer or reference to a local stack variable (dangling reference!).',
      'Using `sizeof(arr)` inside a function parameter — arrays decay to pointers.',
    ],
  },
  {
    stageSlug: 'stage-6-pointers-memory',
    slug: 'dynamic-memory-smart-ptrs',
    title: 'Stack, Heap & Smart Pointers',
    summary: 'Stack vs heap lifetime, new/delete vs RAII, unique_ptr, shared_ptr, and leak-free memory design.',
    orderIndex: 2,
    minPracticeRequired: 3,
    masteryAccuracyThreshold: 80,
    subtopics: [
      { slug: 'heap-raii', title: 'Stack vs Heap & RAII', description: 'Ownership and lifetimes' },
      { slug: 'smart-ptrs', title: 'Smart Pointers', description: 'std::unique_ptr, std::shared_ptr' },
    ],
    lessonMarkdown: `## Modern Memory Management
- **Stack:** automatic, ultra-fast, limited size (~1–8 MB). Cleared when scope ends.
- **Heap:** large dynamic allocations, lives until freed.
- **RAII Rule:** Prefer \`std::vector\`, \`std::string\`, and \`std::unique_ptr<T>\` over raw \`new\`/\`delete\` so memory is freed automatically — even if an exception occurs!`,
    syntaxExamples: [
      {
        title: 'Exclusive Ownership with unique_ptr',
        code: `#include <memory>
std::unique_ptr<int> p(new int(42));
std::cout << *p << '\\n';
// Automatically freed when p leaves scope!`,
        explanation: 'Use std::make_unique<T>() in C++14+ for exception-safe allocation.',
      },
    ],
    dryRun: [
      { step: 1, state: 'allocate Node on heap via unique_ptr', note: 'Count of owners = 1.' },
      { step: 2, state: 'scope exits', note: 'Destructor runs delete automatically -> 0 leaks.' },
    ],
    commonPitfalls: [
      'Mixing `new[]` with `delete` instead of `delete[]`.',
      'Double-freeing the same raw pointer.',
      'Reference cycles with `shared_ptr` — break cycles with `std::weak_ptr`.',
    ],
  },

  // STAGE 7
  {
    stageSlug: 'stage-7-oop',
    slug: 'classes-constructors-encap',
    title: 'Classes, Constructors & Encapsulation',
    summary: 'Model state and invariants with access modifiers, constructors, destructors, static members, and const methods.',
    orderIndex: 1,
    minPracticeRequired: 3,
    masteryAccuracyThreshold: 80,
    subtopics: [
      { slug: 'class-basics', title: 'Classes & Encapsulation', description: 'private/public, getters/setters, invariants' },
      { slug: 'ctor-dtor-static', title: 'Constructors & Static', description: 'Initializer lists, destructors, class counters' },
    ],
    lessonMarkdown: `## Designing Clean C++ Classes
- Keep data members **\`private\`** and expose operations that preserve invariants.
- Prefer **member initializer lists**: \`Account(int id, long long bal) : id_(id), bal_(bal) {}\`.
- Mark read-only methods **\`const\`** so they work on \`const\` references.
- **\`static\`** members belong to the class itself rather than any single object.`,
    syntaxExamples: [
      {
        title: 'Encapsulated Bank Account',
        code: `class BankAccount {
    long long balance_;
public:
    explicit BankAccount(long long b) : balance_(b < 0 ? 0 : b) {}
    bool withdraw(long long amt) {
        if (amt <= 0 || amt > balance_) return false;
        balance_ -= amt;
        return true;
    }
    long long balance() const { return balance_; }
};`,
        explanation: 'Invariant balance_ >= 0 can never be violated externally.',
      },
    ],
    dryRun: [
      { step: 1, state: 'BankAccount a(100)', note: 'balance_ initialized to 100.' },
      { step: 2, state: 'a.withdraw(150) -> false', note: 'Guard rejects overdraft.' },
      { step: 3, state: 'a.withdraw(40) -> true', note: 'balance_ becomes 60.' },
    ],
    commonPitfalls: [
      'Forgetting the trailing semicolon `;` after a class definition.',
      'Not defining a `virtual ~Base() = default;` destructor on polymorphic base classes.',
      'Writing `explicit` off single-argument constructors, allowing accidental implicit conversions.',
    ],
  },
  {
    stageSlug: 'stage-7-oop',
    slug: 'inheritance-poly-ops',
    title: 'Inheritance, Polymorphism & Operators',
    summary: 'Abstraction, inheritance hierarchies, virtual functions, overriding, abstract base classes, and operator overloading.',
    orderIndex: 2,
    minPracticeRequired: 3,
    masteryAccuracyThreshold: 80,
    subtopics: [
      { slug: 'inherit-virtual', title: 'Inheritance & Virtual Dispatch', description: 'override, pure virtual interfaces' },
      { slug: 'op-overload', title: 'Operator Overloading', description: '+, <, ==, << for custom types' },
    ],
    lessonMarkdown: `## Runtime & Compile-Time Polymorphism
- **Runtime polymorphism:** \`virtual\` methods + base pointers/references + \`override\` keyword.
- **Abstract class:** declares at least one pure virtual method \`virtual double area() const = 0;\`.
- **Operator overloading:** lets custom types (like \`Complex\`, \`Point\`, \`Matrix\`) work naturally with \`+\`, \`<\`, \`==\`.`,
    syntaxExamples: [
      {
        title: 'Virtual Dispatch Example',
        code: `struct Shape {
    virtual double area() const = 0;
    virtual ~Shape() {}
};
struct Rect : Shape {
    double w, h;
    Rect(double w_, double h_) : w(w_), h(h_) {}
    double area() const override { return w * h; }
};`,
        explanation: 'Calling s->area() through Shape* dispatches to Rect::area() at runtime.',
      },
    ],
    dryRun: [
      { step: 1, state: 'Shape* s = new Rect(3, 4);', note: 'Static type Shape*, dynamic type Rect.' },
      { step: 2, state: 's->area()', note: 'vtable selects Rect::area() -> 12.' },
    ],
    commonPitfalls: [
      'Object slicing: storing derived objects by value inside `vector<Base>` instead of `vector<unique_ptr<Base>>`.',
      'Forgetting `override` (a slight signature mismatch silently hides instead of overriding).',
      'Forgetting `const` on overloaded comparison operators like `operator<`.',
    ],
  },

  // STAGE 8
  {
    stageSlug: 'stage-8-stl',
    slug: 'stl-sequence-containers',
    title: 'Pair, Vector, List, Stack, Queue & Deque',
    summary: 'Sequential STL containers, adapters, iterators, and when to pick each container.',
    orderIndex: 1,
    minPracticeRequired: 3,
    masteryAccuracyThreshold: 80,
    subtopics: [
      { slug: 'pair-vector', title: 'Pair, Vector & Iterators', description: 'Dynamic arrays and amortized push_back' },
      { slug: 'stack-queue-deque', title: 'List, Stack, Queue & Deque', description: 'LIFO, FIFO, double-ended ops' },
    ],
    lessonMarkdown: `## Choosing the Right Sequence Container
| Container | Access | Front Push/Pop | Back Push/Pop | Use Case |
|---|---|---|---|---|
| \`vector\` | $O(1)$ | $O(N)$ | Amort. $O(1)$ | Default choice for almost everything |
| \`deque\` | $O(1)$ | $O(1)$ | $O(1)$ | Sliding window, 0-1 BFS |
| \`list\` | $O(N)$ | $O(1)$ | $O(1)$ | Frequent splice/erase with known iterator |
| \`stack\` | top only | — | $O(1)$ | Brackets, DFS, monotonic stack |
| \`queue\` | front/back | $O(1)$ pop | $O(1)$ push | BFS, task scheduling |`,
    syntaxExamples: [
      {
        title: 'Stack Bracket Validation',
        code: `stack<char> st;
for (char c : s) {
    if (c == '(') st.push(c);
    else if (st.empty()) return false;
    else st.pop();
}
return st.empty();`,
        explanation: 'Always check st.empty() before calling st.top() or st.pop()!',
      },
    ],
    dryRun: [
      { step: 1, state: 's="(())"', note: 'Push ( -> push ( -> pop -> pop.' },
      { step: 2, state: 'st.empty() == true', note: 'Balanced!' },
    ],
    commonPitfalls: [
      'Calling `.top()` / `.front()` / `.pop()` on an empty stack/queue causes UB/crash.',
      'Erasing elements inside a `vector` range-for loop invalidates iterators.',
    ],
  },
  {
    stageSlug: 'stage-8-stl',
    slug: 'stl-associative-algorithms',
    title: 'Set, Map, Priority Queue & Algorithms',
    summary: 'Ordered/hashed associative containers, custom comparators, binary search helpers, and STL algorithms.',
    orderIndex: 2,
    minPracticeRequired: 4,
    masteryAccuracyThreshold: 80,
    subtopics: [
      { slug: 'assoc-heap', title: 'Set, Map & Priority Queue', description: 'Balanced BST vs Hash Table vs Heap' },
      { slug: 'stl-algos', title: 'Sorting, Searching & Algorithms', description: 'sort, lower_bound, upper_bound, unique' },
    ],
    lessonMarkdown: `## Associative Containers & Algorithms
- **\`map\` / \`set\` / \`multiset\`:** Red-Black Tree ($O(\\log N)$ guaranteed, sorted keys!).
- **\`unordered_map\` / \`unordered_set\`:** Hash Table ($O(1)$ average, $O(N)$ worst-case on adversarial hashes).
- **\`priority_queue<int>\`:** Max-heap by default. Min-heap: \`priority_queue<int, vector<int>, greater<int>>\`.
- **Key algorithms:** \`sort\`, \`stable_sort\`, \`lower_bound\`, \`upper_bound\`, \`reverse\`, \`unique\`, \`accumulate\`.`,
    syntaxExamples: [
      {
        title: 'Custom Sort Comparator & lower_bound',
        code: `sort(v.begin(), v.end(), [](const pair<int,int>& a, const pair<int,int>& b) {
    return a.second != b.second ? a.second < b.second : a.first < b.first;
});`,
        explanation: 'Comparators MUST define a strict weak ordering (return false when equal!).',
      },
    ],
    dryRun: [
      { step: 1, state: 'sorted=[2,4,4,7,9], x=4', note: 'lower_bound finds first >= 4 (index 1).' },
      { step: 2, state: 'upper_bound(4)', note: 'Finds first > 4 (index 3). Count of 4 = 3 - 1 = 2.' },
    ],
    commonPitfalls: [
      'Using `<=` instead of `<` in `std::sort` comparator violates strict weak ordering and crashes!',
      'Using `mp[key]` merely to check existence accidentally inserts a default `0` entry — use `mp.find(key) != mp.end()` or `mp.count(key)`.',
    ],
  },

  // STAGE 9
  {
    stageSlug: 'stage-9-dsa',
    slug: 'complexity-search-sort',
    title: 'Complexity, Binary Search & Sorting',
    summary: 'Big-O notation, binary search variants, merge sort, quick sort, and inversion counting.',
    orderIndex: 1,
    minPracticeRequired: 4,
    masteryAccuracyThreshold: 80,
    subtopics: [
      { slug: 'bigo-bsearch', title: 'Big-O & Binary Search', description: 'Bounds, rotated arrays, mid safety' },
      { slug: 'sorting-algos', title: 'Sorting Algorithms', description: 'Merge sort, inversions, partitions' },
    ],
    lessonMarkdown: `## Complexity & Divide-and-Conquer
For $N = 10^5$, an $O(N^2)$ loop takes $\\sim 10^{10}$ ops (**TLE**), while $O(N \\log N)$ takes $\\sim 1.7 \\times 10^6$ ops (**instant**).
Always compute binary search midpoint safely: \`int mid = lo + (hi - lo) / 2;\` to prevent overflow.`,
    syntaxExamples: [
      {
        title: 'First Occurrence Binary Search',
        code: `int lo = 0, hi = n - 1, ans = -1;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (a[mid] == target) { ans = mid; hi = mid - 1; }
    else if (a[mid] < target) lo = mid + 1;
    else hi = mid - 1;
}`,
        explanation: 'Keep searching left after finding a match to locate the first index.',
      },
    ],
    dryRun: [
      { step: 1, state: 'a=[1,2,2,2,5], target=2', note: 'mid=2 hits 2 -> ans=2, hi=1.' },
      { step: 2, state: 'lo=0, hi=1, mid=0', note: 'a[0]=1 < 2 -> lo=1.' },
      { step: 3, state: 'lo=1, hi=1, mid=1', note: 'a[1]=2 -> ans=1, hi=0 -> stop!' },
    ],
    commonPitfalls: [
      'Overflowing `(lo + hi) / 2` on large indices.',
      'Infinite loop when choosing `lo = mid` instead of `lo = mid + 1`.',
    ],
  },
  {
    stageSlug: 'stage-9-dsa',
    slug: 'linear-ds-hashing',
    title: 'Linked Lists, Stack, Queue & Hashing',
    summary: 'Singly/doubly/circular lists, fast-slow pointers, expression evaluation, LRU patterns, and hash tables.',
    orderIndex: 2,
    minPracticeRequired: 3,
    masteryAccuracyThreshold: 80,
    subtopics: [
      { slug: 'linked-lists', title: 'Linked Lists', description: 'Reversal, cycle detection, merge' },
      { slug: 'stack-queue-hash', title: 'Stack, Queue & Hashing', description: 'Two-sum hashing, subarray sums' },
    ],
    lessonMarkdown: `## Linear Structures & Hashing
- **Linked Lists:** Floyd's Tortoise & Hare detects cycles in $O(N)$ time, $O(1)$ space.
- **Prefix + HashMap:** Track running prefix sum frequencies to count subarrays summing to $K$ in $O(N)$ time (even with negative numbers!).`,
    syntaxExamples: [
      {
        title: 'Count Subarrays with Sum K',
        code: `unordered_map<long long, long long> freq;
freq[0] = 1;
long long sum = 0, ans = 0;
for (long long x : a) {
    sum += x;
    if (freq.count(sum - k)) ans += freq[sum - k];
    freq[sum]++;
}`,
        explanation: 'freq[0] = 1 handles subarrays starting at index 0.',
      },
    ],
    dryRun: [
      { step: 1, state: 'a=[1,2,3], k=3, freq={0:1}', note: 'sum=1, need -2 (0).' },
      { step: 2, state: 'sum=3, need 0 (1)', note: 'ans=1 ([1,2]). freq[3]=1.' },
      { step: 3, state: 'sum=6, need 3 (1)', note: 'ans=2 ([3]).' },
    ],
    commonPitfalls: [
      'Forgetting `freq[0] = 1` in prefix-sum hashmaps.',
      'Losing pointer to `next` while reversing a linked list before saving `Node* nxt = cur->next;`.',
    ],
  },
  {
    stageSlug: 'stage-9-dsa',
    slug: 'trees-heaps-tries',
    title: 'Binary Trees, BST, Heaps & Tries',
    summary: 'DFS traversals, height/diameter, BST invariants, priority-queue heaps, and prefix tries.',
    orderIndex: 3,
    minPracticeRequired: 3,
    masteryAccuracyThreshold: 80,
    subtopics: [
      { slug: 'trees-bst', title: 'Binary Trees & BST', description: 'Traversals, LCA, validation, diameter' },
      { slug: 'heaps-tries', title: 'Heaps & Tries', description: 'K-th element, prefix counting' },
    ],
    lessonMarkdown: `## Hierarchical Data Structures
- **BST Invariant:** Every node in the left subtree is strictly smaller; right subtree is strictly larger. **Inorder traversal yields sorted order!**
- **Heap:** Complete binary tree giving $O(1)$ peek and $O(\\log N)$ insert/extract.
- **Trie:** Prefix tree supporting word insert and prefix lookup in $O(L)$ where $L$ is string length.`,
    syntaxExamples: [
      {
        title: 'BST Validation with Range Bounds',
        code: `bool isValid(Node* root, long long lo, long long hi) {
    if (!root) return true;
    if (root->val <= lo || root->val >= hi) return false;
    return isValid(root->left, lo, root->val) && isValid(root->right, root->val, hi);
}`,
        explanation: 'Passing (lo, hi) catches deep violations that local parent checks miss.',
      },
    ],
    dryRun: [
      { step: 1, state: 'root=10 in (-INF, +INF)', note: 'Left inherits (-INF, 10), right inherits (10, +INF).' },
    ],
    commonPitfalls: [
      'Checking only `node->left->val < node->val` fails BST validation when a deep right grandchild violates an ancestor.',
      'Using `INT_MIN`/`INT_MAX` instead of `LLONG_MIN`/`LLONG_MAX` when node values can equal `INT_MIN`.',
    ],
  },
  {
    stageSlug: 'stage-9-dsa',
    slug: 'graphs-greedy-dp',
    title: 'Graphs, Greedy, Backtracking & DP',
    summary: 'Adjacency lists, BFS/DFS, connected components, greedy scheduling, N-Queens/subsets, and core DP patterns.',
    orderIndex: 4,
    minPracticeRequired: 4,
    masteryAccuracyThreshold: 80,
    subtopics: [
      { slug: 'graphs-bfs-dfs', title: 'Graphs, BFS & DFS', description: 'Components, shortest unweighted path' },
      { slug: 'greedy-backtrack', title: 'Greedy & Backtracking', description: 'Interval scheduling, permutations' },
      { slug: 'dp-core', title: 'Dynamic Programming', description: 'Knapsack, LIS, LCS, coin change' },
    ],
    lessonMarkdown: `## Core Algorithmic Paradigms
- **BFS** finds shortest paths in **unweighted** graphs in $O(V + E)$.
- **DFS** explores components, cycles, and topological ordering.
- **Greedy** picks a locally optimal choice proven globally safe (e.g., sort intervals by **finish time**).
- **Dynamic Programming** = **Optimal Substructure + Overlapping Subproblems**. Define \`dp[state]\`, base cases, and transition!`,
    syntaxExamples: [
      {
        title: '0/1 Knapsack Space-Optimized DP',
        code: `vector<long long> dp(W + 1, 0);
for (int i = 0; i < n; ++i)
    for (int w = W; w >= wt[i]; --w)
        dp[w] = max(dp[w], dp[w - wt[i]] + val[i]);`,
        explanation: 'Iterating w BACKWARDS ensures each item is used at most once!',
      },
    ],
    dryRun: [
      { step: 1, state: 'item(wt=3,val=4), W=5', note: 'w=5 updates from dp[2]+4; w=3 updates from dp[0]+4.' },
    ],
    commonPitfalls: [
      'Looping `w` forwards in 1D 0/1 Knapsack turns it into Unbounded Knapsack!',
      'Marking a BFS node visited when *popping* instead of when *pushing* causes duplicate queue entries and TLE/MLE.',
    ],
  },

  // STAGE 10
  {
    stageSlug: 'stage-10-advanced',
    slug: 'two-ptr-sliding-prefix',
    title: 'Two Pointers, Sliding Window & Prefix Sums',
    summary: 'Turn O(N^2) scans into O(N) using window invariants, opposite pointers, prefix arrays, and difference arrays.',
    orderIndex: 1,
    minPracticeRequired: 3,
    masteryAccuracyThreshold: 80,
    subtopics: [
      { slug: 'two-ptr-window', title: 'Two Pointers & Window', description: 'Variable & fixed sliding windows' },
      { slug: 'prefix-diff', title: 'Prefix Sums & Diff Arrays', description: 'O(1) range queries & range updates' },
    ],
    lessonMarkdown: `## Linear-Time Range Techniques
- **Prefix Sum:** \`pref[r+1] - pref[l]\` answers any range-sum query in $O(1)$.
- **Difference Array:** add \`+v\` at \`l\` and \`-v\` at \`r+1\`, then take prefix sum at the end — handles $Q$ range updates in $O(N + Q)$.
- **Sliding Window:** expand \`r\` always; shrink \`l\` while invariant is broken (works when adding/removing is monotonic).`,
    syntaxExamples: [
      {
        title: 'Difference Array Range Add',
        code: `vector<long long> diff(n + 1, 0);
for (auto& q : queries) {
    diff[q.l] += q.val;
    if (q.r + 1 < n) diff[q.r + 1] -= q.val;
}`,
        explanation: 'Prefix-summing diff reconstructs the final array in O(N).',
      },
    ],
    dryRun: [
      { step: 1, state: 'n=5, add +3 to [1..3]', note: 'diff = [0, +3, 0, 0, -3, 0].' },
      { step: 2, state: 'prefix sum', note: 'final = [0, 3, 3, 3, 0].' },
    ],
    commonPitfalls: [
      'Applying sliding window with negative numbers when positivity is required for monotonicity.',
      'Off-by-one indexing on `diff[r + 1]` (always size `diff` as `n + 1` or guard bounds).',
    ],
  },
  {
    stageSlug: 'stage-10-advanced',
    slug: 'bits-monotonic-bsearch-ans',
    title: 'Bit Manipulation, Monotonic Stack & Binary Search on Answer',
    summary: 'Bitwise masks, next-greater patterns, and binary searching monotonic feasibility predicates.',
    orderIndex: 2,
    minPracticeRequired: 3,
    masteryAccuracyThreshold: 80,
    subtopics: [
      { slug: 'bit-tricks', title: 'Bit Manipulation', description: 'XOR, popcount, bitmasks' },
      { slug: 'mono-bsearch', title: 'Monotonic Stack & BS Answer', description: 'Histogram, NGE, predicate search' },
    ],
    lessonMarkdown: `## Competitive Patterns
- **XOR tricks:** \`x ^ x = 0\`, \`x ^ 0 = x\`. Brian Kernighan: \`n &= (n - 1)\` clears the lowest set bit.
- **Monotonic Stack:** stores indices in strictly increasing/decreasing value order — finds Next Greater Element & Largest Rectangle in $O(N)$.
- **Binary Search on Answer:** Whenever \`canDo(x)\` is monotonic (\`false, ..., false, true, ..., true\`), binary search the smallest feasible \`x\`!`,
    syntaxExamples: [
      {
        title: 'Lowest Set Bit Removal',
        code: `int countBits(unsigned long long n) {
    int c = 0;
    while (n) { n &= (n - 1); ++c; }
    return c;
}`,
        explanation: 'Executes exactly once per 1-bit.',
      },
    ],
    dryRun: [
      { step: 1, state: 'n=12 (1100)', note: '1100 & 1011 = 1000 (c=1).' },
      { step: 2, state: 'n=8 (1000)', note: '1000 & 0111 = 0000 (c=2).' },
    ],
    commonPitfalls: [
      'Using `1 << k` (32-bit int overflow!) when `k >= 31` — write `1LL << k` or `1ULL << k`!',
      'Mixing `lo`/`hi` inclusivity in Binary Search on Answer.',
    ],
  },
  {
    stageSlug: 'stage-10-advanced',
    slug: 'dsu-topo-shortest-adv-dp',
    title: 'DSU, Topological Sort, Shortest Paths & Advanced DP',
    summary: 'Disjoint Set Union with path compression, Kahn algorithm, Dijkstra, Kruskal MST, and interval/bitmask DP.',
    orderIndex: 3,
    minPracticeRequired: 3,
    masteryAccuracyThreshold: 80,
    subtopics: [
      { slug: 'dsu-topo', title: 'DSU & Topological Sort', description: 'Union-find, cycle detection, Kahn BFS' },
      { slug: 'shortest-adv-dp', title: 'Shortest Paths & Adv DP', description: 'Dijkstra, MST, edit distance, LIS O(N log N)' },
    ],
    lessonMarkdown: `## Placement & CP Finale
- **DSU (Path Compression + Union by Rank):** $O(\\alpha(N)) \\approx O(1)$ amortized connectivity queries & Kruskal's MST.
- **Kahn's Topological Sort:** track indegrees, pop 0-indegree vertices with a queue; if popped count $< N$, a cycle exists!
- **Dijkstra:** min-heap over \`(dist, node)\` for non-negative edge weights in $O((V + E) \\log V)$.
- **Patience Sorting LIS:** maintain smallest tail of each length in $O(N \\log N)$ using \`lower_bound\`.`,
    syntaxExamples: [
      {
        title: 'DSU Find & Unite',
        code: `int find(int x) { return parent[x] == x ? x : parent[x] = find(parent[x]); }
bool unite(int a, int b) {
    a = find(a); b = find(b);
    if (a == b) return false;
    if (rk[a] < rk[b]) swap(a, b);
    parent[b] = a;
    if (rk[a] == rk[b]) rk[a]++;
    return true;
}`,
        explanation: 'Path compression flattens the tree on every find.',
      },
    ],
    dryRun: [
      { step: 1, state: 'unite(1,2), unite(2,3)', note: '1,2,3 share one root.' },
      { step: 2, state: 'unite(1,3) -> false', note: 'Cycle detected in O(1)!' },
    ],
    commonPitfalls: [
      'Running Dijkstra on negative edge weights (use Bellman-Ford instead!).',
      'Forgetting the stale-entry check `if (d != dist[u]) continue;` in Dijkstra.',
      'Initializing Dijkstra distances to `INT_MAX` instead of `LLONG_MAX / 4`.',
    ],
  },
];
