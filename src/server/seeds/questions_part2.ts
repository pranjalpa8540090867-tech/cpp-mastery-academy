import type { SeedQuestion } from './types.js';

export const QUESTIONS_PART_2: SeedQuestion[] = [
  // ==================== STAGE 4: FUNCTIONS & SCOPE ====================
  {
    code: 'CPP-401',
    topicSlug: 'functions-and-scope',
    subtopicSlug: 'val-ref',
    title: 'Swap Using Pass by Reference',
    statement: 'Write a function `void swapByRef(long long& a, long long& b)` that swaps two numbers in place, then print the swapped pair.',
    inputFormat: 'Two integers `a` and `b`.',
    outputFormat: 'Print swapped values `b a`.',
    constraintsText: '-10^12 <= a, b <= 10^12',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['functions', 'pass-by-reference'],
    sampleTests: [{ input: '10 25', output: '25 10' }],
    hiddenTests: [
      { input: '-4 4', output: '4 -4', isBoundary: true },
      { input: '99 99', output: '99 99', isBoundary: true },
    ],
    hints: [
      'Pass parameters as `long long& a, long long& b` (with `&`).',
      'Without `&`, only local copies inside the function are swapped!',
      'Use a temporary variable inside `swapByRef` and call it from `main`.',
      'Print `a` and `b` after calling the function.',
    ],
    solution: `#include <iostream>
using namespace std;
void swapByRef(long long& a, long long& b) {
    long long t = a;
    a = b;
    b = t;
}
int main() {
    long long a, b;
    cin >> a >> b;
    swapByRef(a, b);
    cout << a << ' ' << b << '\\n';
    return 0;
}`,
    intuition: 'References alias the caller variables so mutations persist after return.',
    pseudocode: 'define swapByRef(a&, b&); call it; print a, b',
    dryRunMarkdown: '`a=10, b=25` -> `swapByRef` modifies caller memory -> prints `25 10`.',
  },
  {
    code: 'CPP-402',
    topicSlug: 'functions-and-scope',
    subtopicSlug: 'decl-overload',
    title: 'Overloaded Max Function',
    statement: 'Given `k` (`2` or `3`) followed by `k` integers, use overloaded functions `maxVal(long long, long long)` and `maxVal(long long, long long, long long)` to print the maximum.',
    inputFormat: 'First integer `k` (2 or 3), then `k` space-separated integers.',
    outputFormat: 'The maximum integer.',
    constraintsText: '-10^12 <= values <= 10^12',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['overloading', 'functions'],
    sampleTests: [
      { input: '2 8 15', output: '15' },
      { input: '3 -4 -1 -9', output: '-1' },
    ],
    hiddenTests: [
      { input: '2 5 5', output: '5', isBoundary: true },
      { input: '3 100 20 100', output: '100', isBoundary: true },
    ],
    hints: [
      'Two functions can share the name `maxVal` if they differ in parameter count or types.',
      'The 3-argument overload can simply reuse the 2-argument overload: `maxVal(maxVal(a, b), c)`.',
      'Read `k`, branch on `k == 2` vs `3`, and print the return value.',
      'Keep parameter types `long long` to prevent overflow/truncation.',
    ],
    solution: `#include <iostream>
using namespace std;
long long maxVal(long long a, long long b) { return a > b ? a : b; }
long long maxVal(long long a, long long b, long long c) { return maxVal(maxVal(a, b), c); }
int main() {
    int k;
    cin >> k;
    if (k == 2) {
        long long a, b; cin >> a >> b;
        cout << maxVal(a, b) << '\\n';
    } else {
        long long a, b, c; cin >> a >> b >> c;
        cout << maxVal(a, b, c) << '\\n';
    }
    return 0;
}`,
    intuition: 'Function overloading lets callers use one natural name for related signatures.',
    pseudocode: 'overload maxVal(a,b) and maxVal(a,b,c); dispatch based on k',
    dryRunMarkdown: '`k=3, -4 -1 -9 -> maxVal(maxVal(-4,-1), -9) = -1`.',
  },
  {
    code: 'CPP-403',
    topicSlug: 'functions-and-scope',
    subtopicSlug: 'decl-overload',
    title: 'Binomial Coefficient nCr',
    statement: 'Write a clean helper function to compute `C(n, r) = n! / (r! * (n - r)!)` without intermediate factorial overflow.',
    inputFormat: 'Two integers `n` and `r`.',
    outputFormat: 'Exact value of `C(n, r)`. Print `0` if `r < 0` or `r > n`.',
    constraintsText: '0 <= n <= 50, 0 <= r <= 50 (result fits in 64-bit signed int)',
    difficultyLevel: 4,
    expectedTimeComplexity: 'O(min(r, n-r))',
    expectedSpaceComplexity: 'O(1)',
    tags: ['combinatorics', 'functions', 'overflow'],
    sampleTests: [
      { input: '5 2', output: '10' },
      { input: '10 0', output: '1' },
    ],
    hiddenTests: [
      { input: '30 15', output: '155117520', isBoundary: true },
      { input: '5 7', output: '0', isBoundary: true },
      { input: '40 4', output: '91390' },
    ],
    hints: [
      'Computing `30!` directly overflows `long long` massively!',
      'Use symmetry: `if (r > n - r) r = n - r;`.',
      'Iteratively multiply `(n - r + i)` and divide by `i` at each step `i = 1..r`!',
      'Divide by `gcd(val, i)` first if needed, or note `res = res * (n - r + i) / i` is exact for small `r`.',
    ],
    solution: `#include <iostream>
using namespace std;

long long gcdLL(long long a, long long b) {
    while (b) { long long t = a % b; a = b; b = t; }
    return a;
}

long long nCr(int n, int r) {
    if (r < 0 || r > n) return 0;
    if (r > n - r) r = n - r;
    long long num = 1, den = 1;
    for (int i = 1; i <= r; ++i) {
        num *= (n - r + i);
        den *= i;
        long long g = gcdLL(num, den);
        num /= g;
        den /= g;
    }
    return num / den;
}

int main() {
    int n, r;
    cin >> n >> r;
    cout << nCr(n, r) << '\\n';
    return 0;
}`,
    intuition: 'Cancelling common GCD factors at each step prevents overflow even for `C(30, 15)`.',
    pseudocode: 'r = min(r, n-r); multiply/divide step-by-step cancelling gcd',
    dryRunMarkdown: '`C(5,2)`: `i=1 -> 4/1`; `i=2 -> (4*5)/(1*2) = 10`.',
  },
  {
    code: 'CPP-404',
    topicSlug: 'functions-and-scope',
    subtopicSlug: 'decl-overload',
    title: 'Palindrome Check Helper',
    statement: 'Write a reusable function `bool isPalindrome(long long n)` and use it to count how many palindromic numbers exist inside `[L, R]`.',
    inputFormat: 'Two non-negative integers `L` and `R`.',
    outputFormat: 'Count of palindromes in `[L, R]`.',
    constraintsText: '0 <= L <= R <= 10^5',
    difficultyLevel: 3,
    expectedTimeComplexity: 'O((R - L + 1) log10 R)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['functions', 'palindrome', 'decomposition'],
    sampleTests: [{ input: '1 25', output: '11' }],
    hiddenTests: [
      { input: '100 150', output: '5', isBoundary: true },
      { input: '0 0', output: '1', isBoundary: true },
    ],
    hints: [
      'Isolate palindrome logic into `bool isPalindrome(long long n)`.',
      'Then `main()` simply loops `i` from `L` to `R` and increments count when `isPalindrome(i)`.',
      'Remember `0..9` are all single-digit palindromes!',
    ],
    solution: `#include <iostream>
using namespace std;
bool isPalindrome(long long n) {
    if (n < 0) return false;
    long long orig = n, rev = 0;
    while (n > 0) { rev = rev * 10 + n % 10; n /= 10; }
    return rev == orig;
}
int main() {
    long long L, R;
    cin >> L >> R;
    int cnt = 0;
    for (long long i = L; i <= R; ++i) if (isPalindrome(i)) cnt++;
    cout << cnt << '\\n';
    return 0;
}`,
    intuition: 'Breaking logic into single-purpose helper functions keeps `main()` readable and testable.',
    pseudocode: 'cnt=0; for i=L..R if isPalindrome(i) cnt++; print cnt',
    dryRunMarkdown: 'In `[1, 25]`: `1..9, 11, 22` -> `11` palindromes.',
  },

  // ==================== STAGE 4: RECURSION ====================
  {
    code: 'CPP-405',
    topicSlug: 'recursion-fundamentals',
    subtopicSlug: 'base-recurrence',
    title: 'Recursive Sum of Digits',
    statement: 'Using recursion (no loops), compute the sum of digits of a non-negative integer `n`.',
    inputFormat: 'A non-negative integer `n`.',
    outputFormat: 'Sum of digits of `n`.',
    constraintsText: '0 <= n <= 10^18',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(log10 n)',
    expectedSpaceComplexity: 'O(log10 n)',
    tags: ['recursion', 'digits'],
    sampleTests: [{ input: '9081', output: '18' }],
    hiddenTests: [
      { input: '0', output: '0', isBoundary: true },
      { input: '999999999999999999', output: '162', isBoundary: true },
    ],
    hints: [
      'Base case: when `n == 0`, return `0`.',
      'Recursive step: last digit `(n % 10)` + `sumDigits(n / 10)`.',
      'Every recursive call shrinks `n` by a factor of 10 so stack depth is <= 19.',
    ],
    solution: `#include <iostream>
using namespace std;
int sumDigits(long long n) {
    if (n == 0) return 0;
    return static_cast<int>(n % 10) + sumDigits(n / 10);
}
int main() {
    long long n;
    cin >> n;
    cout << sumDigits(n) << '\\n';
    return 0;
}`,
    intuition: 'Peel off one digit per call until the base case `0` terminates recursion.',
    pseudocode: 'f(0)=0; f(n)=(n%10)+f(n/10)',
    dryRunMarkdown: '`f(9081) = 1 + f(908) = 1 + 8 + f(90) = 1 + 8 + 0 + 9 + 0 = 18`.',
  },
  {
    code: 'CPP-406',
    topicSlug: 'recursion-fundamentals',
    subtopicSlug: 'classic-recursion',
    title: 'Modular Fast Exponentiation',
    statement: 'Compute `(base^exp) % mod` efficiently using recursive binary exponentiation.',
    inputFormat: 'Three non-negative integers `base`, `exp`, `mod`.',
    outputFormat: '`(base^exp) % mod`.',
    constraintsText: '0 <= base <= 10^9, 0 <= exp <= 10^18, 1 <= mod <= 10^9',
    difficultyLevel: 4,
    expectedTimeComplexity: 'O(log exp)',
    expectedSpaceComplexity: 'O(log exp)',
    tags: ['recursion', 'binary-exponentiation', 'mod'],
    sampleTests: [
      { input: '2 10 1000', output: '24' },
      { input: '3 0 7', output: '1' },
    ],
    hiddenTests: [
      { input: '2 1000000006 1000000007', output: '1', isBoundary: true },
      { input: '5 1 1', output: '0', isBoundary: true },
    ],
    hints: [
      'Base case: `if (exp == 0) return 1 % mod;` (note `% mod` handles `mod == 1`!).',
      'Compute `half = modPow(base % mod, exp / 2, mod)`.',
      'Square `res = (half * half) % mod`.',
      'If `exp` is odd, multiply once more by `base % mod` modulo `mod`.',
    ],
    solution: `#include <iostream>
using namespace std;
long long modPow(long long base, long long exp, long long mod) {
    if (exp == 0) return 1 % mod;
    long long half = modPow(base, exp / 2, mod);
    long long res = (half * half) % mod;
    if (exp % 2 == 1) res = (res * (base % mod)) % mod;
    return res;
}
int main() {
    long long base, exp, mod;
    cin >> base >> exp >> mod;
    cout << modPow(base, exp, mod) << '\\n';
    return 0;
}`,
    intuition: 'Halving the exponent turns `10^18` multiplications into just ~60 recursive steps.',
    pseudocode: 'if exp==0 return 1%mod; h=f(b,exp/2); r=h*h%mod; if odd r=r*b%mod',
    dryRunMarkdown: 'Fermat’s Little Theorem: `2^(10^9+6) ≡ 1 (mod 10^9+7)`.',
  },
  {
    code: 'CPP-407',
    topicSlug: 'recursion-fundamentals',
    subtopicSlug: 'classic-recursion',
    title: 'Tower of Hanoi Minimum Moves',
    statement: 'Print the minimum number of moves required to solve the Tower of Hanoi puzzle with `N` disks (3 pegs).',
    inputFormat: 'An integer `N`.',
    outputFormat: 'Exact minimum move count.',
    constraintsText: '0 <= N <= 60',
    difficultyLevel: 3,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(N)',
    tags: ['recursion', 'hanoi', 'recurrence'],
    sampleTests: [
      { input: '3', output: '7' },
      { input: '1', output: '1' },
    ],
    hiddenTests: [
      { input: '0', output: '0', isBoundary: true },
      { input: '10', output: '1023' },
      { input: '30', output: '1073741823', isBoundary: true },
    ],
    hints: [
      'To move `n` disks: move `n-1` disks to helper, move largest disk (1 move), move `n-1` disks onto largest.',
      'Recurrence: `T(n) = 2 * T(n - 1) + 1` with `T(0) = 0`.',
      'Closed form: `2^n - 1` (use `unsigned long long` or `long long` with `1LL << n`).',
    ],
    solution: `#include <iostream>
using namespace std;
long long hanoiMoves(int n) {
    if (n == 0) return 0;
    return 2LL * hanoiMoves(n - 1) + 1;
}
int main() {
    int n;
    cin >> n;
    cout << hanoiMoves(n) << '\\n';
    return 0;
}`,
    intuition: 'Recurrence relations express complex multi-step puzzles in two lines of code.',
    pseudocode: 'T(0)=0; T(n)=2*T(n-1)+1',
    dryRunMarkdown: '`T(1)=1, T(2)=3, T(3)=7`.',
  },
  {
    code: 'CPP-408',
    topicSlug: 'recursion-fundamentals',
    subtopicSlug: 'classic-recursion',
    title: 'Generate All Binary Strings Without Adjacent 1s',
    statement: 'Given `N`, print all binary strings of length `N` that contain no consecutive `1`s, in lexicographical order, one per line.',
    inputFormat: 'An integer `N`.',
    outputFormat: 'Valid binary strings in sorted lexicographical order.',
    constraintsText: '1 <= N <= 12',
    difficultyLevel: 4,
    expectedTimeComplexity: 'O(N * F(N+2))',
    expectedSpaceComplexity: 'O(N)',
    tags: ['recursion', 'backtracking', 'strings'],
    sampleTests: [{ input: '3', output: '000\n001\n010\n100\n101' }],
    hiddenTests: [
      { input: '1', output: '0\n1', isBoundary: true },
      { input: '2', output: '00\n01\n10', isBoundary: true },
    ],
    hints: [
      'Build the string character by character from index `0` to `N-1`.',
      'Try appending `\'0\'` FIRST so output is naturally lexicographical!',
      'Only append `\'1\'` if the string is empty or the previous character is NOT `\'1\'`.',
      'Print the string when length reaches `N`.',
    ],
    solution: `#include <iostream>
#include <string>
using namespace std;
void gen(int n, string& cur) {
    if (static_cast<int>(cur.size()) == n) {
        cout << cur << '\\n';
        return;
    }
    cur.push_back('0');
    gen(n, cur);
    cur.pop_back();
    if (cur.empty() || cur.back() == '0') {
        cur.push_back('1');
        gen(n, cur);
        cur.pop_back();
    }
}
int main() {
    int n;
    cin >> n;
    string cur;
    gen(n, cur);
    return 0;
}`,
    intuition: 'Classic push-recurse-pop backtracking explores every valid decision tree branch with O(N) memory.',
    pseudocode: 'if len==n print; try 0; if prev!=1 try 1',
    dryRunMarkdown: '`n=2`: `00`, `01`, `10` (`11` pruned).',
  },

  // ==================== STAGE 5: 1D ARRAYS ====================
  {
    code: 'CPP-501',
    topicSlug: 'arrays-1d-operations',
    subtopicSlug: 'traversal-mutate',
    title: 'Find Maximum and Minimum Element',
    statement: 'Given an array of `N` integers, print its maximum and minimum elements separated by a space.',
    inputFormat: 'Line 1: `N`. Line 2: `N` integers.',
    outputFormat: 'Print `<max> <min>`.',
    constraintsText: '1 <= N <= 10^5, -10^12 <= a[i] <= 10^12',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['arrays', 'traversal', 'min-max'],
    sampleTests: [{ input: '5\n4 -2 9 1 7', output: '9 -2' }],
    hiddenTests: [
      { input: '1\n-100', output: '-100 -100', isBoundary: true },
      { input: '4\n-5 -20 -3 -8', output: '-3 -20', isBoundary: true },
    ],
    hints: [
      'NEVER initialize `mx = 0` — what if all elements are negative?',
      'Initialize both `mx` and `mn` with the FIRST element `a[0]`.',
      'Update `if (x > mx) mx = x;` and `if (x < mn) mn = x;` for remaining elements.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n; cin >> n;
    long long x; cin >> x;
    long long mn = x, mx = x;
    for (int i = 1; i < n; ++i) {
        cin >> x;
        if (x < mn) mn = x;
        if (x > mx) mx = x;
    }
    cout << mx << ' ' << mn << '\\n';
    return 0;
}`,
    intuition: 'Initializing extrema from the first input guarantees correctness across every numeric range.',
    pseudocode: 'read a[0]; mn=mx=a[0]; for rest update mn, mx; print mx mn',
    dryRunMarkdown: 'All-negative `[-5,-20,-3,-8]` correctly returns `-3 -20`.',
  },
  {
    code: 'CPP-502',
    topicSlug: 'arrays-1d-operations',
    subtopicSlug: 'traversal-mutate',
    title: 'Second Largest Distinct Element',
    statement: 'Given `N` integers, find the second largest **distinct** element. If no second distinct value exists, print `NONE`.',
    inputFormat: 'Line 1: `N`. Line 2: `N` integers.',
    outputFormat: 'Second largest distinct value or `NONE`.',
    constraintsText: '1 <= N <= 10^5, -10^12 <= a[i] <= 10^12',
    difficultyLevel: 3,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['arrays', 'single-pass'],
    sampleTests: [
      { input: '6\n12 35 1 10 34 35', output: '34' },
      { input: '3\n5 5 5', output: 'NONE' },
    ],
    hiddenTests: [
      { input: '1\n9', output: 'NONE', isBoundary: true },
      { input: '4\n-10 -20 -5 -5', output: '-10', isBoundary: true },
    ],
    hints: [
      'Sorting works in O(N log N), but you can do it in one O(N) pass!',
      'Track `first`, `second`, and boolean flags `hasFirst`, `hasSecond` (safer than magic sentinel values).',
      'When `x > first`: shift `second = first; hasSecond = true; first = x;`.',
      'Else if `x < first && (!hasSecond || x > second)`: update `second = x; hasSecond = true;`.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n; cin >> n;
    long long first = 0, second = 0;
    bool hasFirst = false, hasSecond = false;
    for (int i = 0; i < n; ++i) {
        long long x; cin >> x;
        if (!hasFirst) {
            first = x; hasFirst = true;
        } else if (x > first) {
            second = first; hasSecond = true;
            first = x;
        } else if (x < first && (!hasSecond || x > second)) {
            second = x; hasSecond = true;
        }
    }
    if (!hasSecond) cout << "NONE\\n";
    else cout << second << '\\n';
    return 0;
}`,
    bruteForce: {
      title: 'Sort and Scan Backwards',
      summary: 'Sort array and find first element strictly less than maximum.',
      timeComplexity: 'O(N log N)',
      spaceComplexity: 'O(N)',
    },
    intuition: 'Boolean presence flags eliminate sentinel overflow bugs for arbitrary negative ranges.',
    pseudocode: 'track first/second + flags in one scan; print NONE if !hasSecond',
    dryRunMarkdown: '`[-10,-20,-5,-5]` -> `first=-5`, `second=-10`.',
  },
  {
    code: 'CPP-503',
    topicSlug: 'arrays-1d-operations',
    subtopicSlug: 'traversal-mutate',
    title: 'Rotate Array Right by K',
    statement: 'Rotate an array of `N` elements to the **right** by `K` positions in-place using O(1) extra space.',
    inputFormat: 'Line 1: `N K`. Line 2: `N` integers.',
    outputFormat: 'Rotated array separated by single spaces.',
    constraintsText: '1 <= N <= 10^5, 0 <= K <= 10^9',
    difficultyLevel: 3,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['arrays', 'reversal-algorithm', 'in-place'],
    sampleTests: [{ input: '5 2\n1 2 3 4 5', output: '4 5 1 2 3' }],
    hiddenTests: [
      { input: '4 4\n10 20 30 40', output: '10 20 30 40', isBoundary: true },
      { input: '3 5\n7 8 9', output: '8 9 7', isBoundary: true },
    ],
    hints: [
      'Always reduce `k %= n;` first because rotating by `n` returns the original array!',
      'Brute force shifts one step `k` times — O(N*K) times out.',
      'Reversal trick: 1) reverse entire array, 2) reverse `[0, k-1]`, 3) reverse `[k, n-1]`!',
    ],
    solution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n; long long k;
    cin >> n >> k;
    vector<long long> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    k %= n;
    reverse(a.begin(), a.end());
    reverse(a.begin(), a.begin() + k);
    reverse(a.begin() + k, a.end());
    for (int i = 0; i < n; ++i) {
        if (i) cout << ' ';
        cout << a[i];
    }
    cout << '\\n';
    return 0;
}`,
    bruteForce: {
      title: 'Extra Buffer Shift',
      summary: 'Copy a[i] into b[(i+k)%n].',
      timeComplexity: 'O(N)',
      spaceComplexity: 'O(N)',
    },
    intuition: 'Three reversals rearrange prefix and suffix blocks in-place with zero extra memory.',
    pseudocode: 'k%=n; reverse(all); reverse(0..k-1); reverse(k..n-1)',
    dryRunMarkdown: '`[1,2,3,4,5]` -> `[5,4,3,2,1]` -> `[4,5,3,2,1]` -> `[4,5,1,2,3]`.',
  },
  {
    code: 'CPP-504',
    topicSlug: 'arrays-1d-operations',
    subtopicSlug: 'search-basic-sort',
    title: 'Move Zeroes to End Preserving Order',
    statement: 'Given an array of `N` integers, move all `0`s to the end while keeping the relative order of all non-zero elements unchanged.',
    inputFormat: 'Line 1: `N`. Line 2: `N` integers.',
    outputFormat: 'Modified array separated by single spaces.',
    constraintsText: '1 <= N <= 10^5, |a[i]| <= 10^9',
    difficultyLevel: 3,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['arrays', 'two-pointers', 'in-place'],
    sampleTests: [{ input: '6\n0 1 0 3 12 0', output: '1 3 12 0 0 0' }],
    hiddenTests: [
      { input: '3\n0 0 0', output: '0 0 0', isBoundary: true },
      { input: '3\n1 2 3', output: '1 2 3', isBoundary: true },
    ],
    hints: [
      'Keep a write pointer `pos = 0` marking where the next non-zero element belongs.',
      'Scan `i` from `0` to `n-1`: whenever `a[i] != 0`, `swap(a[pos++], a[i])`.',
      'Zeros naturally drift to the tail while non-zero order stays untouched!',
    ],
    solution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n; cin >> n;
    vector<long long> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    int pos = 0;
    for (int i = 0; i < n; ++i) {
        if (a[i] != 0) swap(a[pos++], a[i]);
    }
    for (int i = 0; i < n; ++i) {
        if (i) cout << ' ';
        cout << a[i];
    }
    cout << '\\n';
    return 0;
}`,
    intuition: 'Write-pointer partitioning stably segregates matching elements in a single pass.',
    pseudocode: 'pos=0; for i=0..n-1 if a[i]!=0 swap(a[pos++], a[i])',
    dryRunMarkdown: '`[0,1,0,3,12,0]` -> `1` to idx 0, `3` to idx 1, `12` to idx 2 -> `[1,3,12,0,0,0]`.',
  },
  {
    code: 'CPP-505',
    topicSlug: 'arrays-1d-operations',
    subtopicSlug: 'search-basic-sort',
    title: 'Maximum Subarray Sum (Kadane)',
    statement: 'Given an array of `N` integers (which may include all negatives), find the largest possible sum of any non-empty contiguous subarray.',
    inputFormat: 'Line 1: `N`. Line 2: `N` integers.',
    outputFormat: 'Single integer: max subarray sum.',
    constraintsText: '1 <= N <= 2*10^5, -10^9 <= a[i] <= 10^9',
    difficultyLevel: 4,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['kadane', 'arrays', 'dp'],
    sampleTests: [{ input: '9\n-2 1 -3 4 -1 2 1 -5 4', output: '6' }],
    hiddenTests: [
      { input: '3\n-5 -2 -9', output: '-2', isBoundary: true },
      { input: '1\n7', output: '7', isBoundary: true },
    ],
    hints: [
      'Checking all `(l, r)` pairs takes O(N^2).',
      'Kadane’s question at index `i`: is it better to extend the previous subarray (`cur + a[i]`), or start fresh at `a[i]`?',
      '`cur = max(a[i], cur + a[i]); best = max(best, cur);`.',
      'Initialize both `cur` and `best` to `a[0]` so all-negative arrays return the largest single element!',
    ],
    solution: `#include <iostream>
#include <algorithm>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n; cin >> n;
    long long x; cin >> x;
    long long cur = x, best = x;
    for (int i = 1; i < n; ++i) {
        cin >> x;
        cur = max(x, cur + x);
        best = max(best, cur);
    }
    cout << best << '\\n';
    return 0;
}`,
    bruteForce: {
      title: 'Enumerate All Subarrays',
      summary: 'Try every start l and end r.',
      timeComplexity: 'O(N^2)',
      spaceComplexity: 'O(1)',
    },
    intuition: 'Any negative running prefix only hurts future subarrays, so restarting at `a[i]` is always optimal.',
    pseudocode: 'cur=best=a[0]; for i=1..n-1: cur=max(a[i], cur+a[i]); best=max(best, cur)',
    dryRunMarkdown: '`[-2,1,-3,4,-1,2,1,-5,4]` peaks at `[4,-1,2,1] = 6`.',
  },
  {
    code: 'CPP-506',
    topicSlug: 'arrays-1d-operations',
    subtopicSlug: 'traversal-mutate',
    title: 'Missing Number in 1..N',
    statement: 'Given `N` and `N - 1` distinct integers drawn from `1..N`, find the single missing integer in O(N) time and O(1) space.',
    inputFormat: 'Line 1: `N`. Line 2: `N - 1` integers.',
    outputFormat: 'The missing integer.',
    constraintsText: '2 <= N <= 10^6',
    difficultyLevel: 3,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['xor', 'gauss-formula', 'arrays'],
    sampleTests: [{ input: '5\n1 2 4 5', output: '3' }],
    hiddenTests: [
      { input: '2\n2', output: '1', isBoundary: true },
      { input: '6\n1 2 3 4 5', output: '6', isBoundary: true },
    ],
    hints: [
      'Either subtract actual sum from `N*(N+1)/2` (using `long long`)...',
      '...OR XOR all numbers `1..N` with all array elements! Duplicate pairs cancel to `0`.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    long long n; cin >> n;
    long long sum = 0, x;
    for (long long i = 0; i < n - 1; ++i) {
        cin >> x;
        sum += x;
    }
    cout << (n * (n + 1) / 2 - sum) << '\\n';
    return 0;
}`,
    intuition: 'Expected total minus actual total reveals the single absent element immediately.',
    pseudocode: 'print n*(n+1)/2 - sum(arr)',
    dryRunMarkdown: '`15 - (1+2+4+5) = 3`.',
  },

  // ==================== STAGE 5: 2D MATRICES ====================
  {
    code: 'CPP-507',
    topicSlug: 'arrays-2d-matrices',
    subtopicSlug: 'matrix-basics',
    title: 'Transpose of a Matrix',
    statement: 'Given an `R x C` matrix, output its `C x R` transpose.',
    inputFormat: 'Line 1: `R C`. Next `R` lines: `C` integers each.',
    outputFormat: '`C` lines of `R` space-separated integers.',
    constraintsText: '1 <= R, C <= 200',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(R * C)',
    expectedSpaceComplexity: 'O(R * C)',
    tags: ['matrix', '2d-arrays'],
    sampleTests: [{ input: '2 3\n1 2 3\n4 5 6', output: '1 4\n2 5\n3 6' }],
    hiddenTests: [
      { input: '1 1\n42', output: '42', isBoundary: true },
      { input: '1 3\n7 8 9', output: '7\n8\n9', isBoundary: true },
    ],
    hints: [
      'Entry `(i, j)` of the input becomes `(j, i)` in the transpose.',
      'Flip the loops: outer `j = 0..C-1`, inner `i = 0..R-1`, print `mat[i][j]`.',
    ],
    solution: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    int R, C; cin >> R >> C;
    vector<vector<long long>> a(R, vector<long long>(C));
    for (int i = 0; i < R; ++i)
        for (int j = 0; j < C; ++j)
            cin >> a[i][j];
    for (int j = 0; j < C; ++j) {
        for (int i = 0; i < R; ++i) {
            if (i) cout << ' ';
            cout << a[i][j];
        }
        cout << '\\n';
    }
    return 0;
}`,
    intuition: 'Reading column-by-column directly outputs the transposed layout.',
    pseudocode: 'for j=0..C-1: for i=0..R-1 print a[i][j]',
    dryRunMarkdown: 'Columns `[1,4], [2,5], [3,6]` become rows.',
  },
  {
    code: 'CPP-508',
    topicSlug: 'arrays-2d-matrices',
    subtopicSlug: 'matrix-basics',
    title: 'Diagonal Sum of Square Matrix',
    statement: 'Given an `N x N` matrix, compute the sum of both primary and secondary diagonals without double-counting the center cell when `N` is odd.',
    inputFormat: 'Line 1: `N`. Next `N` lines: `N` integers.',
    outputFormat: 'Single integer sum.',
    constraintsText: '1 <= N <= 500, |a[i][j]| <= 10^6',
    difficultyLevel: 3,
    expectedTimeComplexity: 'O(N^2)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['matrix', 'diagonals'],
    sampleTests: [{ input: '3\n1 2 3\n4 5 6\n7 8 9', output: '25' }],
    hiddenTests: [
      { input: '1\n9', output: '9', isBoundary: true },
      { input: '2\n1 2\n3 4', output: '10', isBoundary: true },
    ],
    hints: [
      'A cell belongs to a diagonal iff `i == j || i + j == n - 1`.',
      'Using logical OR (`||`) naturally counts the center cell `(n/2, n/2)` only ONCE!',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n; cin >> n;
    long long sum = 0;
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < n; ++j) {
            long long x; cin >> x;
            if (i == j || i + j == n - 1) sum += x;
        }
    }
    cout << sum << '\\n';
    return 0;
}`,
    intuition: 'Streaming diagonal cells with `||` needs O(1) extra memory and avoids double counting.',
    pseudocode: 'sum += x if (i==j || i+j==n-1)',
    dryRunMarkdown: '`3x3`: `1+3+5+7+9 = 25`.',
  },
  {
    code: 'CPP-509',
    topicSlug: 'arrays-2d-matrices',
    subtopicSlug: 'matrix-patterns',
    title: 'Spiral Matrix Traversal',
    statement: 'Given an `R x C` matrix, output all elements in clockwise spiral order separated by single spaces.',
    inputFormat: 'Line 1: `R C`. Next `R` lines: `C` integers.',
    outputFormat: 'Single line of `R*C` spiral-ordered integers.',
    constraintsText: '1 <= R, C <= 100',
    difficultyLevel: 5,
    expectedTimeComplexity: 'O(R * C)',
    expectedSpaceComplexity: 'O(R * C)',
    tags: ['matrix', 'spiral', 'boundaries'],
    sampleTests: [{ input: '3 3\n1 2 3\n4 5 6\n7 8 9', output: '1 2 3 6 9 8 7 4 5' }],
    hiddenTests: [
      { input: '1 4\n1 2 3 4', output: '1 2 3 4', isBoundary: true },
      { input: '3 1\n1\n2\n3', output: '1 2 3', isBoundary: true },
      { input: '2 3\n1 2 3\n4 5 6', output: '1 2 3 6 5 4' },
    ],
    hints: [
      'Maintain four shrinking walls: `top = 0, bottom = R-1, left = 0, right = C-1`.',
      'Walk top row (`top++`), right col (`right--`), bottom row (`bottom--`), left col (`left++`).',
      'Guard the bottom-row pass with `if (top <= bottom)` and left-col pass with `if (left <= right)`!',
    ],
    solution: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    int R, C; cin >> R >> C;
    vector<vector<long long>> m(R, vector<long long>(C));
    for (int i = 0; i < R; ++i)
        for (int j = 0; j < C; ++j) cin >> m[i][j];
    int top = 0, bottom = R - 1, left = 0, right = C - 1;
    bool first = true;
    auto emit = [&](long long v) {
        if (!first) cout << ' ';
        first = false;
        cout << v;
    };
    while (top <= bottom && left <= right) {
        for (int j = left; j <= right; ++j) emit(m[top][j]);
        top++;
        for (int i = top; i <= bottom; ++i) emit(m[i][right]);
        right--;
        if (top <= bottom) {
            for (int j = right; j >= left; --j) emit(m[bottom][j]);
            bottom--;
        }
        if (left <= right) {
            for (int i = bottom; i >= top; --i) emit(m[i][left]);
            left++;
        }
    }
    cout << '\\n';
    return 0;
}`,
    intuition: 'Shrinking 4 boundaries cleanly handles odd, rectangular, 1-row, and 1-column matrices.',
    pseudocode: 'while top<=bottom && left<=right: top row, right col, guarded bottom row, guarded left col',
    dryRunMarkdown: '`2x3`: top `1 2 3`, right `6`, bottom `5 4`, stop.',
  },

  // ==================== STAGE 5: STRINGS ====================
  {
    code: 'CPP-510',
    topicSlug: 'strings-and-chars',
    subtopicSlug: 'char-ascii',
    title: 'Reverse a String In-Place',
    statement: 'Read a single string `s` and print its reverse.',
    inputFormat: 'A non-empty string `s` (no spaces).',
    outputFormat: 'Reversed string.',
    constraintsText: '1 <= |s| <= 10^5',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(|s|)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['strings', 'two-pointers'],
    sampleTests: [{ input: 'academy', output: 'ymedaca' }],
    hiddenTests: [
      { input: 'x', output: 'x', isBoundary: true },
      { input: 'ab', output: 'ba', isBoundary: true },
    ],
    hints: [
      'Use two pointers `l = 0, r = s.size() - 1` and swap until `l >= r`.',
      'Or use `std::reverse(s.begin(), s.end())` from `<algorithm>`.',
    ],
    solution: `#include <iostream>
#include <string>
#include <algorithm>
using namespace std;
int main() {
    string s; cin >> s;
    int l = 0, r = static_cast<int>(s.size()) - 1;
    while (l < r) swap(s[l++], s[r--]);
    cout << s << '\\n';
    return 0;
}`,
    intuition: 'In-place swapping avoids allocating a second copy of the string.',
    pseudocode: 'l=0, r=n-1; while l<r swap(s[l++], s[r--])',
    dryRunMarkdown: '`academy -> ymedaca`.',
  },
  {
    code: 'CPP-511',
    topicSlug: 'strings-and-chars',
    subtopicSlug: 'string-algos',
    title: 'Valid Anagram Check',
    statement: 'Given two lowercase English strings `a` and `b`, print `YES` if they are anagrams of each other, else `NO`.',
    inputFormat: 'Two space-separated lowercase strings `a` and `b`.',
    outputFormat: 'Print `YES` or `NO`.',
    constraintsText: '1 <= |a|, |b| <= 10^5',
    difficultyLevel: 3,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['strings', 'frequency-array', 'anagram'],
    sampleTests: [
      { input: 'listen silent', output: 'YES' },
      { input: 'rat car', output: 'NO' },
    ],
    hiddenTests: [
      { input: 'a aa', output: 'NO', isBoundary: true },
      { input: 'z z', output: 'YES', isBoundary: true },
    ],
    hints: [
      'If `a.size() != b.size()`, return `NO` immediately.',
      'Use a fixed `int freq[26] = {0};` bucket array.',
      'Increment for chars in `a`, decrement for chars in `b`, check all 26 are `0`.',
    ],
    solution: `#include <iostream>
#include <string>
using namespace std;
int main() {
    string a, b; cin >> a >> b;
    if (a.size() != b.size()) { cout << "NO\\n"; return 0; }
    int freq[26] = {0};
    for (char c : a) freq[c - 'a']++;
    for (char c : b) freq[c - 'a']--;
    for (int i = 0; i < 26; ++i) {
        if (freq[i] != 0) { cout << "NO\\n"; return 0; }
    }
    cout << "YES\\n";
    return 0;
}`,
    bruteForce: {
      title: 'Sort Both Strings',
      summary: 'Sort a and b and compare equality.',
      timeComplexity: 'O(N log N)',
      spaceComplexity: 'O(1)',
    },
    intuition: 'Fixed 26-letter frequency counting beats sorting at O(N) time and O(1) space.',
    pseudocode: 'if len differ NO; freq[a[i]]++; freq[b[i]]--; check all zero',
    dryRunMarkdown: '`listen` and `silent` cancel every bucket to `0` -> `YES`.',
  },
  {
    code: 'CPP-512',
    topicSlug: 'strings-and-chars',
    subtopicSlug: 'string-algos',
    title: 'Alphanumeric Palindrome Line',
    statement: 'Read a full line `s`. Ignoring spaces, punctuation, and letter casing, print `YES` if the remaining alphanumeric characters form a palindrome, else `NO`.',
    inputFormat: 'A single line `s`.',
    outputFormat: 'Print `YES` or `NO`.',
    constraintsText: '1 <= |s| <= 2*10^5',
    difficultyLevel: 3,
    expectedTimeComplexity: 'O(|s|)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['strings', 'two-pointers', 'cctype'],
    sampleTests: [
      { input: 'A man, a plan, a canal: Panama', output: 'YES' },
      { input: 'race a car', output: 'NO' },
    ],
    hiddenTests: [
      { input: '!!!', output: 'YES', isBoundary: true },
      { input: '0P', output: 'NO', isBoundary: true },
    ],
    hints: [
      'Use `getline(cin, s)` to read spaces.',
      'Advance `l` while `!isalnum((unsigned char)s[l])`, retreat `r` similarly.',
      'Compare `tolower((unsigned char)s[l])` against `tolower((unsigned char)s[r])`.',
    ],
    solution: `#include <iostream>
#include <string>
#include <cctype>
using namespace std;
int main() {
    string s;
    getline(cin, s);
    int l = 0, r = static_cast<int>(s.size()) - 1;
    while (l < r) {
        while (l < r && !isalnum(static_cast<unsigned char>(s[l]))) l++;
        while (l < r && !isalnum(static_cast<unsigned char>(s[r]))) r--;
        if (tolower(static_cast<unsigned char>(s[l])) != tolower(static_cast<unsigned char>(s[r]))) {
            cout << "NO\\n";
            return 0;
        }
        l++; r--;
    }
    cout << "YES\\n";
    return 0;
}`,
    intuition: 'Filtering on the fly with two pointers uses zero extra string memory.',
    pseudocode: 'skip non-alnum from both ends, compare lowercased chars',
    dryRunMarkdown: '`0P` compares `\'0\'` vs `\'p\'` -> `NO`.',
  },
  {
    code: 'CPP-513',
    topicSlug: 'strings-and-chars',
    subtopicSlug: 'string-algos',
    title: 'Run-Length String Compression',
    statement: 'Compress a string `s` by replacing each consecutive run of character `c` of length `k` with `c` followed by `k` (even when `k == 1`).',
    inputFormat: 'A non-empty string `s` of letters.',
    outputFormat: 'Run-length encoded string.',
    constraintsText: '1 <= |s| <= 10^5',
    difficultyLevel: 3,
    expectedTimeComplexity: 'O(|s|)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['strings', 'rle', 'two-pointers'],
    sampleTests: [{ input: 'aaabbcdddd', output: 'a3b2c1d4' }],
    hiddenTests: [
      { input: 'x', output: 'x1', isBoundary: true },
      { input: 'abcd', output: 'a1b1c1d1', isBoundary: true },
    ],
    hints: [
      'Use an outer index `i = 0` and advance an inner index `j = i` while `j < n && s[j] == s[i]`.',
      'Print `s[i] << (j - i)`, then jump `i = j`.',
    ],
    solution: `#include <iostream>
#include <string>
using namespace std;
int main() {
    string s; cin >> s;
    int n = static_cast<int>(s.size());
    for (int i = 0; i < n; ) {
        int j = i;
        while (j < n && s[j] == s[i]) j++;
        cout << s[i] << (j - i);
        i = j;
    }
    cout << '\\n';
    return 0;
}`,
    intuition: 'Block-pointer iteration avoids forgetting the final run after the loop ends.',
    pseudocode: 'i=0; while i<n: j=i; while s[j]==s[i] j++; print s[i], j-i; i=j',
    dryRunMarkdown: '`aaabbcdddd` -> `a3`, `b2`, `c1`, `d4`.',
  },
  {
    code: 'CPP-514',
    topicSlug: 'strings-and-chars',
    subtopicSlug: 'string-algos',
    title: 'Reverse Order of Words in a Line',
    statement: 'Given a sentence (possibly with multiple spaces or leading/trailing spaces), print the words in reverse order separated by a single space.',
    inputFormat: 'A line of text.',
    outputFormat: 'Reversed words separated by single spaces.',
    constraintsText: '1 <= |line| <= 10^5',
    difficultyLevel: 4,
    expectedTimeComplexity: 'O(|line|)',
    expectedSpaceComplexity: 'O(|line|)',
    tags: ['strings', 'sstream', 'parsing'],
    sampleTests: [{ input: '  hello   world  from cpp  ', output: 'cpp from world hello' }],
    hiddenTests: [
      { input: 'single', output: 'single', isBoundary: true },
      { input: 'a b c', output: 'c b a' },
    ],
    hints: [
      '`std::stringstream` from `<sstream>` automatically skips multiple whitespace!',
      'Push each extracted word into a `vector<string>`.',
      'Iterate backwards from `words.size() - 1` down to `0`.',
    ],
    solution: `#include <iostream>
#include <sstream>
#include <string>
#include <vector>
using namespace std;
int main() {
    string line;
    getline(cin, line);
    stringstream ss(line);
    vector<string> words;
    string w;
    while (ss >> w) words.push_back(w);
    for (int i = static_cast<int>(words.size()) - 1; i >= 0; --i) {
        cout << words[i];
        if (i > 0) cout << ' ';
    }
    cout << '\\n';
    return 0;
}`,
    intuition: '`stringstream` tokenization cleanly strips arbitrary whitespace without messy index bugs.',
    pseudocode: 'split line via stringstream into words[]; print words in reverse',
    dryRunMarkdown: '`["hello","world","from","cpp"]` -> `"cpp from world hello"`.',
  },
];
