import type { DifficultyBand, FillBlankSlot } from '../../shared/types.js';

export interface SeedFillBlank {
  code: string;
  title: string;
  topicSlug: string;
  stageNumber: number;
  difficultyBand: DifficultyBand;
  difficultyLevel: number;
  statement: string;
  inputFormat: string;
  outputFormat: string;
  sampleInput: string;
  sampleOutput: string;
  hiddenTests: { input: string; output: string }[];
  conceptNote: string;
  templateCode: string;
  blanks: FillBlankSlot[];
  referenceAnswers: Record<string, string>;
}

export const SEED_FILL_BLANKS: SeedFillBlank[] = [
  {
    code: 'FB-01',
    title: 'Overflow-Safe Sum of Two Numbers',
    topicSlug: 'cpp-basics-io',
    stageNumber: 1,
    difficultyBand: 'easy',
    difficultyLevel: 1,
    statement: 'Complete the missing data type and output expression so two integers up to 10^12 are summed without overflow.',
    inputFormat: 'Two integers a and b.',
    outputFormat: 'Print a + b.',
    sampleInput: '1000000000000 5',
    sampleOutput: '1000000000005',
    hiddenTests: [{ input: '-50 20', output: '-30' }],
    conceptNote: 'Use 64-bit `long long` whenever values can exceed ~2.14e9.',
    templateCode: `#include <iostream>
using namespace std;

int main() {
    ___B1___ a, b;
    cin >> a >> b;
    cout << (___B2___) << '\\n';
    return 0;
}`,
    blanks: [
      { id: 'B1', placeholder: 'type', clue: 'Which 64-bit signed integer type prevents overflow?' },
      { id: 'B2', placeholder: 'expression', clue: 'Sum of the two variables.' },
    ],
    referenceAnswers: { B1: 'long long', B2: 'a + b' },
  },
  {
    code: 'FB-02',
    title: 'Celsius to Fahrenheit Formula',
    topicSlug: 'operators-and-math',
    stageNumber: 1,
    difficultyBand: 'easy',
    difficultyLevel: 2,
    statement: 'Fill in the floating-point formula (avoid integer division!) and precision formatting.',
    inputFormat: 'Temperature C.',
    outputFormat: 'Fahrenheit to 2 decimal places.',
    sampleInput: '37',
    sampleOutput: '98.60',
    hiddenTests: [{ input: '0', output: '32.00' }],
    conceptNote: 'Writing `9.0 / 5.0` avoids truncating `9 / 5` to `1`.',
    templateCode: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    double c;
    cin >> c;
    double f = ___B1___;
    cout << fixed << ___B2___ << f << '\\n';
    return 0;
}`,
    blanks: [
      { id: 'B1', placeholder: 'c * ...', clue: 'Use decimal numbers 9.0 / 5.0 plus 32.0.' },
      { id: 'B2', placeholder: 'manipulator', clue: 'iomanip manipulator for 2 decimals.' },
    ],
    referenceAnswers: { B1: 'c * 9.0 / 5.0 + 32.0', B2: 'setprecision(2)' },
  },
  {
    code: 'FB-03',
    title: 'Gregorian Leap Year Condition',
    topicSlug: 'if-else-branching',
    stageNumber: 2,
    difficultyBand: 'easy',
    difficultyLevel: 2,
    statement: 'Complete the compound boolean expression to check if `y` is a leap year.',
    inputFormat: 'Year y.',
    outputFormat: 'LEAP or COMMON.',
    sampleInput: '2000',
    sampleOutput: 'LEAP',
    hiddenTests: [{ input: '1900', output: 'COMMON' }, { input: '2024', output: 'LEAP' }],
    conceptNote: 'Divisible by 400, OR (divisible by 4 AND not divisible by 100).',
    templateCode: `#include <iostream>
using namespace std;

int main() {
    long long y;
    cin >> y;
    if ((___B1___) || (___B2___)) cout << "LEAP\\n";
    else cout << "COMMON\\n";
    return 0;
}`,
    blanks: [
      { id: 'B1', placeholder: 'century rule', clue: 'Year divisible by 400.' },
      { id: 'B2', placeholder: 'regular rule', clue: 'Divisible by 4 AND NOT divisible by 100.' },
    ],
    referenceAnswers: { B1: 'y % 400 == 0', B2: 'y % 4 == 0 && y % 100 != 0' },
  },
  {
    code: 'FB-04',
    title: 'Safe Switch Calculator',
    topicSlug: 'switch-and-ternary',
    stageNumber: 2,
    difficultyBand: 'easy',
    difficultyLevel: 2,
    statement: 'Complete the division guard and missing break statements in the switch calculator.',
    inputFormat: 'a op b (op is + or /).',
    outputFormat: 'Result or DIV_ZERO.',
    sampleInput: '10 / 0',
    sampleOutput: 'DIV_ZERO',
    hiddenTests: [{ input: '20 / 4', output: '5' }, { input: '7 + 8', output: '15' }],
    conceptNote: 'Always guard `b == 0` before `/` and terminate switch cases with `break;`.',
    templateCode: `#include <iostream>
using namespace std;

int main() {
    long long a, b;
    char op;
    cin >> a >> op >> b;
    switch (op) {
        case '+':
            cout << a + b << '\\n';
            ___B1___;
        case '/':
            if (___B2___) cout << "DIV_ZERO\\n";
            else cout << a / b << '\\n';
            break;
    }
    return 0;
}`,
    blanks: [
      { id: 'B1', placeholder: 'keyword', clue: 'Stop fall-through into case /.' },
      { id: 'B2', placeholder: 'condition', clue: 'Check if divisor is zero.' },
    ],
    referenceAnswers: { B1: 'break', B2: 'b == 0' },
  },
  {
    code: 'FB-05',
    title: 'Centered Star Pyramid Formula',
    topicSlug: 'loops-and-patterns',
    stageNumber: 3,
    difficultyBand: 'easy',
    difficultyLevel: 3,
    statement: 'Fill in the inner loop upper bounds for spaces and stars on row `i` (1-indexed).',
    inputFormat: 'Height n.',
    outputFormat: 'Centered pyramid.',
    sampleInput: '3',
    sampleOutput: '  *\n ***\n*****',
    hiddenTests: [{ input: '1', output: '*' }],
    conceptNote: 'Row i prints `(n - i)` leading spaces and `(2 * i - 1)` stars.',
    templateCode: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    for (int i = 1; i <= n; ++i) {
        for (int s = 0; s < ___B1___; ++s) cout << ' ';
        for (int k = 0; k < ___B2___; ++k) cout << '*';
        cout << '\\n';
    }
    return 0;
}`,
    blanks: [
      { id: 'B1', placeholder: 'spaces count', clue: 'How many spaces on row i?' },
      { id: 'B2', placeholder: 'stars count', clue: 'Odd progression: 1, 3, 5...' },
    ],
    referenceAnswers: { B1: 'n - i', B2: '2 * i - 1' },
  },
  {
    code: 'FB-06',
    title: 'Reverse a Number Safely',
    topicSlug: 'digit-manipulation',
    stageNumber: 3,
    difficultyBand: 'easy',
    difficultyLevel: 2,
    statement: 'Complete the digit extraction & shrink lines inside the `while` loop.',
    inputFormat: 'Non-negative integer n.',
    outputFormat: 'Reversed integer.',
    sampleInput: '1234',
    sampleOutput: '4321',
    hiddenTests: [{ input: '1200', output: '21' }, { input: '0', output: '0' }],
    conceptNote: 'Shift `rev` left by multiplying by 10, add `n % 10`, then strip last digit with `n /= 10`.',
    templateCode: `#include <iostream>
using namespace std;

int main() {
    long long n, rev = 0;
    cin >> n;
    while (n > 0) {
        rev = ___B1___;
        ___B2___;
    }
    cout << rev << '\\n';
    return 0;
}`,
    blanks: [
      { id: 'B1', placeholder: 'rev * 10 + ...', clue: 'Shift rev left and append last digit.' },
      { id: 'B2', placeholder: 'update n', clue: 'Remove the last digit from n.' },
    ],
    referenceAnswers: { B1: 'rev * 10 + n % 10', B2: 'n /= 10' },
  },
  {
    code: 'FB-07',
    title: 'Prime Check in O(sqrt(N))',
    topicSlug: 'number-theory-basics',
    stageNumber: 3,
    difficultyBand: 'medium',
    difficultyLevel: 3,
    statement: 'Fill in the loop bound and divisibility test to check primality efficiently.',
    inputFormat: 'Integer n.',
    outputFormat: 'PRIME or NOT_PRIME.',
    sampleInput: '29',
    sampleOutput: 'PRIME',
    hiddenTests: [{ input: '1', output: 'NOT_PRIME' }, { input: '49', output: 'NOT_PRIME' }],
    conceptNote: 'Every composite number has a divisor `<= sqrt(n)`. Write `i * i <= n` with `long long`.',
    templateCode: `#include <iostream>
using namespace std;

int main() {
    long long n;
    cin >> n;
    bool ok = ___B1___;
    for (long long i = 2; ___B2___; ++i) {
        if (___B3___) { ok = false; break; }
    }
    cout << (ok ? "PRIME" : "NOT_PRIME") << '\\n';
    return 0;
}`,
    blanks: [
      { id: 'B1', placeholder: 'bool expr', clue: 'Primes start at 2!' },
      { id: 'B2', placeholder: 'condition', clue: 'Stop past square root of n without floating point.' },
      { id: 'B3', placeholder: 'divisible test', clue: 'Check if i divides n evenly.' },
    ],
    referenceAnswers: { B1: 'n >= 2', B2: 'i * i <= n', B3: 'n % i == 0' },
  },
  {
    code: 'FB-08',
    title: 'Euclidean GCD & Overflow-Safe LCM',
    topicSlug: 'number-theory-basics',
    stageNumber: 3,
    difficultyBand: 'medium',
    difficultyLevel: 4,
    statement: 'Complete Euclid’s GCD loop and the overflow-safe LCM formula.',
    inputFormat: 'Two positive integers a and b.',
    outputFormat: 'Print gcd lcm.',
    sampleInput: '12 18',
    sampleOutput: '6 36',
    hiddenTests: [{ input: '1000000000 999999999', output: '1 999999999000000000' }],
    conceptNote: 'Divide `a` by `g` BEFORE multiplying by `b` to prevent 64-bit overflow.',
    templateCode: `#include <iostream>
using namespace std;

long long gcdVal(long long a, long long b) {
    while (b != 0) {
        long long t = ___B1___;
        a = b;
        b = t;
    }
    return a;
}

int main() {
    long long a, b;
    cin >> a >> b;
    long long g = gcdVal(a, b);
    long long l = ___B2___;
    cout << g << ' ' << l << '\\n';
    return 0;
}`,
    blanks: [
      { id: 'B1', placeholder: 'remainder', clue: 'Next remainder in Euclid algorithm.' },
      { id: 'B2', placeholder: 'safe lcm', clue: 'Divide before multiplying by b.' },
    ],
    referenceAnswers: { B1: 'a % b', B2: '(a / g) * b' },
  },
  {
    code: 'FB-09',
    title: 'Recursive Binary Exponentiation',
    topicSlug: 'recursion-fundamentals',
    stageNumber: 4,
    difficultyBand: 'medium',
    difficultyLevel: 4,
    statement: 'Complete the base case, squaring step, and odd-exponent adjustment.',
    inputFormat: 'base exp mod.',
    outputFormat: '(base^exp) % mod.',
    sampleInput: '2 10 1000',
    sampleOutput: '24',
    hiddenTests: [{ input: '3 0 7', output: '1' }, { input: '5 3 100', output: '25' }],
    conceptNote: 'Squaring `half` halves the exponent every recursive call -> O(log exp).',
    templateCode: `#include <iostream>
using namespace std;

long long modPow(long long b, long long e, long long m) {
    if (e == 0) return ___B1___;
    long long h = modPow(b, e / 2, m);
    long long r = (___B2___) % m;
    if (___B3___) r = (r * (b % m)) % m;
    return r;
}

int main() {
    long long b, e, m; cin >> b >> e >> m;
    cout << modPow(b, e, m) << '\\n';
    return 0;
}`,
    blanks: [
      { id: 'B1', placeholder: 'base value', clue: 'Handle m == 1 safely!' },
      { id: 'B2', placeholder: 'square h', clue: 'Square half.' },
      { id: 'B3', placeholder: 'odd check', clue: 'Check if exponent e is odd.' },
    ],
    referenceAnswers: { B1: '1 % m', B2: 'h * h', B3: 'e % 2 == 1' },
  },
  {
    code: 'FB-10',
    title: 'Kadane Maximum Subarray Sum',
    topicSlug: 'arrays-1d-operations',
    stageNumber: 5,
    difficultyBand: 'medium',
    difficultyLevel: 4,
    statement: 'Complete the two core DP transitions inside Kadane’s algorithm.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Max contiguous subarray sum.',
    sampleInput: '5\n-2 4 -1 3 -5',
    sampleOutput: '6',
    hiddenTests: [{ input: '3\n-8 -2 -5', output: '-2' }],
    conceptNote: 'At each element, either start fresh at `x` or extend `cur + x`.',
    templateCode: `#include <iostream>
#include <algorithm>
using namespace std;

int main() {
    int n; cin >> n;
    long long x; cin >> x;
    long long cur = x, best = x;
    for (int i = 1; i < n; ++i) {
        cin >> x;
        cur = ___B1___;
        best = ___B2___;
    }
    cout << best << '\\n';
    return 0;
}`,
    blanks: [
      { id: 'B1', placeholder: 'max(...)', clue: 'Choose between starting fresh at x or extending cur + x.' },
      { id: 'B2', placeholder: 'max(...)', clue: 'Update global best.' },
    ],
    referenceAnswers: { B1: 'max(x, cur + x)', B2: 'max(best, cur)' },
  },
  {
    code: 'FB-11',
    title: 'Two-Pointer Alphanumeric Palindrome',
    topicSlug: 'strings-and-chars',
    stageNumber: 5,
    difficultyBand: 'easy',
    difficultyLevel: 3,
    statement: 'Fill in the loop condition and pointer updates to validate palindromes.',
    inputFormat: 'A lowercase word s.',
    outputFormat: 'YES or NO.',
    sampleInput: 'madam',
    sampleOutput: 'YES',
    hiddenTests: [{ input: 'hello', output: 'NO' }],
    conceptNote: 'Stop as soon as `l >= r` or a character mismatch is found.',
    templateCode: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string s; cin >> s;
    int l = 0, r = static_cast<int>(s.size()) - 1;
    while (___B1___) {
        if (s[l] != s[r]) { cout << "NO\\n"; return 0; }
        ___B2___;
        ___B3___;
    }
    cout << "YES\\n";
    return 0;
}`,
    blanks: [
      { id: 'B1', placeholder: 'condition', clue: 'Continue while left is strictly less than right.' },
      { id: 'B2', placeholder: 'move l', clue: 'Advance left pointer.' },
      { id: 'B3', placeholder: 'move r', clue: 'Retreat right pointer.' },
    ],
    referenceAnswers: { B1: 'l < r', B2: 'l++', B3: 'r--' },
  },
  {
    code: 'FB-12',
    title: 'RAII unique_ptr Swap Array',
    topicSlug: 'dynamic-memory-smart-ptrs',
    stageNumber: 6,
    difficultyBand: 'medium',
    difficultyLevel: 4,
    statement: 'Complete the smart pointer allocation and safe null-checked dereference.',
    inputFormat: 'Integer x.',
    outputFormat: 'Print x * 2.',
    sampleInput: '21',
    sampleOutput: '42',
    hiddenTests: [{ input: '-5', output: '-10' }],
    conceptNote: '`std::unique_ptr` frees heap memory automatically when leaving scope.',
    templateCode: `#include <iostream>
#include <memory>
using namespace std;

int main() {
    long long x; cin >> x;
    ___B1___<long long> p(new long long(x));
    if (___B2___) {
        cout << (___B3___ * 2) << '\\n';
    }
    return 0;
}`,
    blanks: [
      { id: 'B1', placeholder: 'smart ptr', clue: 'Exclusive-ownership C++ smart pointer.' },
      { id: 'B2', placeholder: 'null check', clue: 'Verify p is not null.' },
      { id: 'B3', placeholder: 'dereference', clue: 'Read value stored at p.' },
    ],
    referenceAnswers: { B1: 'unique_ptr', B2: 'p != nullptr', B3: '*p' },
  },
  {
    code: 'FB-13',
    title: 'Polymorphic Pure Virtual Interface',
    topicSlug: 'inheritance-poly-ops',
    stageNumber: 7,
    difficultyBand: 'medium',
    difficultyLevel: 4,
    statement: 'Complete the pure virtual declaration and derived override keyword.',
    inputFormat: 'Side length a.',
    outputFormat: 'Area a*a.',
    sampleInput: '6',
    sampleOutput: '36',
    hiddenTests: [{ input: '9', output: '81' }],
    conceptNote: '`= 0` makes a function pure virtual (abstract base class); `override` catches signature typos.',
    templateCode: `#include <iostream>
using namespace std;

struct Shape {
    ___B1___ int area() const = 0;
    virtual ~Shape() {}
};

struct Square : Shape {
    int a;
    explicit Square(int v) : a(v) {}
    int area() const ___B2___ { return a * a; }
};

int main() {
    int a; cin >> a;
    Square sq(a);
    Shape* p = &sq;
    cout << p->area() << '\\n';
    return 0;
}`,
    blanks: [
      { id: 'B1', placeholder: 'keyword', clue: 'Enable runtime dispatch.' },
      { id: 'B2', placeholder: 'keyword', clue: 'Safely mark that this overrides base method.' },
    ],
    referenceAnswers: { B1: 'virtual', B2: 'override' },
  },
  {
    code: 'FB-14',
    title: 'Min-Heap Top-K Priority Queue',
    topicSlug: 'stl-associative-algorithms',
    stageNumber: 8,
    difficultyBand: 'medium',
    difficultyLevel: 4,
    statement: 'Turn `priority_queue` into a min-heap and evict extras beyond size `k`.',
    inputFormat: 'Line 1: N K. Line 2: N ints.',
    outputFormat: 'K-th largest element.',
    sampleInput: '5 2\n10 4 7 20 15',
    sampleOutput: '15',
    hiddenTests: [{ input: '3 1\n-5 -2 -9', output: '-2' }],
    conceptNote: 'Default `priority_queue` is max-heap; pass `greater<T>` for min-heap.',
    templateCode: `#include <iostream>
#include <queue>
#include <vector>
#include <functional>
using namespace std;

int main() {
    int n, k; cin >> n >> k;
    priority_queue<long long, vector<long long>, ___B1___<long long>> pq;
    for (int i = 0; i < n; ++i) {
        long long x; cin >> x;
        pq.push(x);
        if (static_cast<int>(pq.size()) > k) ___B2___;
    }
    cout << pq.top() << '\\n';
    return 0;
}`,
    blanks: [
      { id: 'B1', placeholder: 'comparator', clue: 'Standard comparator making min-heap.' },
      { id: 'B2', placeholder: 'remove top', clue: 'Pop smallest element from pq.' },
    ],
    referenceAnswers: { B1: 'greater', B2: 'pq.pop()' },
  },
  {
    code: 'FB-15',
    title: 'Overflow-Safe Binary Search',
    topicSlug: 'complexity-search-sort',
    stageNumber: 9,
    difficultyBand: 'easy',
    difficultyLevel: 3,
    statement: 'Fill in the overflow-safe midpoint calculation and half-discarding updates.',
    inputFormat: 'Line 1: N target. Line 2: sorted array.',
    outputFormat: 'Index or -1.',
    sampleInput: '5 7\n1 3 5 7 9',
    sampleOutput: '3',
    hiddenTests: [{ input: '4 6\n1 3 5 9', output: '-1' }],
    conceptNote: '`lo + (hi - lo) / 2` never overflows signed `int`.',
    templateCode: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n; long long target; cin >> n >> target;
    vector<long long> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    int lo = 0, hi = n - 1, ans = -1;
    while (lo <= hi) {
        int mid = ___B1___;
        if (a[mid] == target) { ans = mid; break; }
        else if (a[mid] < target) ___B2___;
        else ___B3___;
    }
    cout << ans << '\\n';
    return 0;
}`,
    blanks: [
      { id: 'B1', placeholder: 'mid formula', clue: 'Safe midpoint without lo+hi overflow.' },
      { id: 'B2', placeholder: 'move lo', clue: 'Discard left half.' },
      { id: 'B3', placeholder: 'move hi', clue: 'Discard right half.' },
    ],
    referenceAnswers: { B1: 'lo + (hi - lo) / 2', B2: 'lo = mid + 1', B3: 'hi = mid - 1' },
  },
  {
    code: 'FB-16',
    title: '0/1 Knapsack Space-Optimized DP',
    topicSlug: 'graphs-greedy-dp',
    stageNumber: 9,
    difficultyBand: 'hard',
    difficultyLevel: 6,
    statement: 'Complete the loop direction and DP transition so each item is picked at most once.',
    inputFormat: 'Line 1: N W. Next N lines: wt val.',
    outputFormat: 'Max value.',
    sampleInput: '3 4\n1 1\n2 3\n3 4',
    sampleOutput: '5',
    hiddenTests: [{ input: '2 3\n2 10\n2 12', output: '12' }],
    conceptNote: 'Iterating `w` BACKWARDS ensures we only read previous-item states.',
    templateCode: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    int n, W; cin >> n >> W;
    vector<long long> dp(W + 1, 0);
    for (int i = 0; i < n; ++i) {
        int wt; long long val; cin >> wt >> val;
        for (int w = W; w >= wt; ___B1___) {
            dp[w] = max(dp[w], ___B2___);
        }
    }
    cout << dp[W] << '\\n';
    return 0;
}`,
    blanks: [
      { id: 'B1', placeholder: 'step', clue: 'Iterate capacity downwards!' },
      { id: 'B2', placeholder: 'take item', clue: 'Value if we include item (wt, val).' },
    ],
    referenceAnswers: { B1: '--w', B2: 'dp[w - wt] + val' },
  },
  {
    code: 'FB-17',
    title: 'DSU Path Compression Find',
    topicSlug: 'dsu-topo-shortest-adv-dp',
    stageNumber: 10,
    difficultyBand: 'hard',
    difficultyLevel: 6,
    statement: 'Complete path compression in `find(x)` and the root merge check.',
    inputFormat: 'N Q then U a b / C a b.',
    outputFormat: 'YES/NO for each C.',
    sampleInput: '4 3\nU 1 2\nU 2 3\nC 1 3',
    sampleOutput: 'YES',
    hiddenTests: [{ input: '3 1\nC 1 2', output: 'NO' }],
    conceptNote: 'Re-assigning `parent[x] = find(parent[x])` flattens the tree dramatically.',
    templateCode: `#include <iostream>
#include <vector>
using namespace std;

struct DSU {
    vector<int> p;
    explicit DSU(int n) : p(n + 1) { for (int i = 0; i <= n; ++i) p[i] = i; }
    int find(int x) { return p[x] == x ? x : ___B1___; }
    void unite(int a, int b) {
        a = find(a); b = find(b);
        if (___B2___) p[b] = a;
    }
};

int main() {
    int n, q; cin >> n >> q;
    DSU d(n);
    while (q--) {
        char op; int a, b; cin >> op >> a >> b;
        if (op == 'U') d.unite(a, b);
        else cout << (d.find(a) == d.find(b) ? "YES" : "NO") << '\\n';
    }
    return 0;
}`,
    blanks: [
      { id: 'B1', placeholder: 'path compress', clue: 'Compress p[x] recursively to the root.' },
      { id: 'B2', placeholder: 'check', clue: 'Only merge if roots differ.' },
    ],
    referenceAnswers: { B1: 'p[x] = find(p[x])', B2: 'a != b' },
  },
  {
    code: 'FB-18',
    title: 'Dijkstra Stale-Entry Guard & Relax',
    topicSlug: 'dsu-topo-shortest-adv-dp',
    stageNumber: 10,
    difficultyBand: 'hard',
    difficultyLevel: 7,
    statement: 'Fill in the stale heap-entry skip condition and edge relaxation update.',
    inputFormat: 'N M S then u v w.',
    outputFormat: 'Distances 1..N.',
    sampleInput: '3 3 1\n1 2 2\n1 3 10\n2 3 3',
    sampleOutput: '0 2 5',
    hiddenTests: [{ input: '2 0 1', output: '0 -1' }],
    conceptNote: 'Skipping `d != dist[u]` ensures each vertex relaxes outgoing edges only once at its true shortest distance.',
    templateCode: `#include <iostream>
#include <vector>
#include <queue>
#include <functional>
#include <climits>
using namespace std;

int main() {
    int n, m, s; cin >> n >> m >> s;
    vector<vector<pair<int,long long>>> adj(n + 1);
    for (int i = 0; i < m; ++i) { int u, v; long long w; cin >> u >> v >> w; adj[u].push_back({v, w}); }
    const long long INF = LLONG_MAX / 4;
    vector<long long> dist(n + 1, INF);
    priority_queue<pair<long long,int>, vector<pair<long long,int>>, greater<pair<long long,int>>> pq;
    dist[s] = 0; pq.push({0, s});
    while (!pq.empty()) {
        auto top = pq.top(); pq.pop();
        long long d = top.first; int u = top.second;
        if (___B1___) continue;
        for (const auto& e : adj[u]) {
            if (___B2___) {
                dist[e.first] = d + e.second;
                pq.push({dist[e.first], e.first});
            }
        }
    }
    for (int i = 1; i <= n; ++i) cout << (i > 1 ? " " : "") << (dist[i] >= INF ? -1 : dist[i]);
    cout << '\\n';
    return 0;
}`,
    blanks: [
      { id: 'B1', placeholder: 'stale check', clue: 'Skip if popped distance d does not match dist[u].' },
      { id: 'B2', placeholder: 'relax check', clue: 'Check if going via u improves dist[e.first].' },
    ],
    referenceAnswers: { B1: 'd != dist[u]', B2: 'd + e.second < dist[e.first]' },
  },
];
