import type { SeedQuestion } from './types.js';

export const QUESTIONS_PART_5: SeedQuestion[] = [
  // STAGE 1 EXTRAS (Easy / Mod / Hard)
  {
    code: 'CPP-119',
    topicSlug: 'cpp-basics-io',
    title: 'Data Type Sizes Report',
    statement: 'Read a character label (`i`, `l`, `d`, `c`, `b`) representing `int`, `long long`, `double`, `char`, `bool` and output `sizeof` in bytes on this platform.',
    inputFormat: 'Single character label.',
    outputFormat: 'Integer byte size.',
    constraintsText: 'Input is one of i, l, d, c, b.',
    difficultyLevel: 1,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['sizeof', 'data-types', 'basics'],
    sampleTests: [{ input: 'i', output: '4' }, { input: 'l', output: '8' }],
    hiddenTests: [{ input: 'c', output: '1', isBoundary: true }, { input: 'd', output: '8' }, { input: 'b', output: '1' }],
    hints: ['Use the compile-time `sizeof(type)` operator.', 'Match each letter using `if/else if` or `switch`.'],
    solution: `#include <iostream>
using namespace std;
int main() {
    char t; cin >> t;
    if (t == 'i') cout << sizeof(int) << '\\n';
    else if (t == 'l') cout << sizeof(long long) << '\\n';
    else if (t == 'd') cout << sizeof(double) << '\\n';
    else if (t == 'c') cout << sizeof(char) << '\\n';
    else cout << sizeof(bool) << '\\n';
    return 0;
}`,
    intuition: '`sizeof` reports exact compile-time byte footprints for every C++ type.',
    pseudocode: 'switch type char -> print sizeof(type)',
    dryRunMarkdown: '`sizeof(long long) == 8`, `sizeof(char) == 1`.',
  },
  {
    code: 'CPP-120',
    topicSlug: 'operators-and-math',
    title: 'Manhattan Distance Between Two Points',
    statement: 'Given two 2D points `(x1, y1)` and `(x2, y2)`, compute the Manhattan distance `|x1 - x2| + |y1 - y2|`.',
    inputFormat: 'Four integers `x1 y1 x2 y2`.',
    outputFormat: 'Non-negative Manhattan distance.',
    constraintsText: '-10^9 <= x, y <= 10^9',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['math', 'abs', 'geometry'],
    sampleTests: [{ input: '1 2 4 6', output: '7' }],
    hiddenTests: [{ input: '-1000000000 -1000000000 1000000000 1000000000', output: '4000000000', isBoundary: true }],
    hints: ['Use `long long` because difference can reach `2 * 10^9`.', 'Write a small ternary or `llabs` for absolute value.'],
    solution: `#include <iostream>
#include <cstdlib>
using namespace std;
int main() {
    long long x1, y1, x2, y2;
    cin >> x1 >> y1 >> x2 >> y2;
    long long dx = x1 > x2 ? x1 - x2 : x2 - x1;
    long long dy = y1 > y2 ? y1 - y2 : y2 - y1;
    cout << (dx + dy) << '\\n';
    return 0;
}`,
    intuition: 'Grid movement distance without diagonals equals `|dx| + |dy|`.',
    pseudocode: 'print |x1-x2| + |y1-y2|',
    dryRunMarkdown: '`|1-4| + |2-6| = 3 + 4 = 7`.',
  },
  {
    code: 'CPP-121',
    topicSlug: 'operators-and-math',
    title: 'Modular Product Without 64-Bit Overflow',
    statement: 'Given `a`, `b`, and `m`, compute `(a * b) % m` safely even when `a, b, m <= 10^18` (where `a * b` overflows signed 64-bit!).',
    inputFormat: 'Three non-negative integers `a b m`.',
    outputFormat: '`(a * b) % m`.',
    constraintsText: '0 <= a, b <= 10^15, 1 <= m <= 10^15',
    difficultyLevel: 7,
    expectedTimeComplexity: 'O(log b)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['modular-arithmetic', 'binary-multiplication', 'overflow'],
    sampleTests: [{ input: '100000000000 100000000000 1000000007', output: '490000' }],
    hiddenTests: [
      { input: '0 999999999999 1000000007', output: '0', isBoundary: true },
      { input: '123456789012 987654321098 1000000000039', output: '830513561067' },
    ],
    hints: ['Direct `(a * b) % m` overflows `long long` (`10^15 * 10^15 = 10^30`)!', 'Use Russian Peasant Multiplication (doubling-and-adding mod `m` bit by bit).'],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long a, b, m;
    cin >> a >> b >> m;
    a %= m;
    long long res = 0;
    while (b > 0) {
        if (b & 1) res = (res + a) % m;
        a = (a + a) % m;
        b >>= 1;
    }
    cout << res << '\\n';
    return 0;
}`,
    intuition: 'Adding doubled terms mod `m` keeps every intermediate value under `2m` with zero overflow.',
    pseudocode: 'res=0; while b>0: if odd res=(res+a)%m; a=(a+a)%m; b>>=1',
    dryRunMarkdown: 'Works identically to binary exponentiation, replacing `*` with `+`.',
  },
  {
    code: 'CPP-122',
    topicSlug: 'cpp-basics-io',
    title: 'Sum of Arithmetic Progression Range',
    statement: 'Given first term `a`, common difference `d`, and term count `n`, compute the sum of the AP in O(1) time without loops.',
    inputFormat: 'Three integers `a d n`.',
    outputFormat: 'Sum `n/2 * (2a + (n-1)d)`.',
    constraintsText: '-10^6 <= a, d <= 10^6, 0 <= n <= 10^6',
    difficultyLevel: 4,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['math', 'ap-series', 'long-long'],
    sampleTests: [{ input: '2 3 4', output: '26' }],
    hiddenTests: [{ input: '10 -2 0', output: '0', isBoundary: true }, { input: '-5 5 5', output: '25' }],
    hints: ['Formula: `S = n * (2*a + (n - 1)*d) / 2`.', 'Either `n` or `(2a + (n-1)d)` is always even — divide the even factor by 2 first.'],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long a, d, n;
    cin >> a >> d >> n;
    long long term = 2 * a + (n - 1) * d;
    long long ans = (n % 2 == 0) ? (n / 2) * term : n * (term / 2);
    cout << ans << '\\n';
    return 0;
}`,
    intuition: 'Closed-form series formulas replace O(N) loops with instant O(1) math.',
    pseudocode: 'term = 2a + (n-1)d; divide even factor by 2; multiply',
    dryRunMarkdown: '`2 + 5 + 8 + 11 = 26`.',
  },

  // STAGE 2 EXTRAS
  {
    code: 'CPP-214',
    topicSlug: 'if-else-branching',
    title: 'Valid Calendar Date Checker',
    statement: 'Given `day month year`, print `VALID` if it represents a real Gregorian date (`year >= 1`), else `INVALID`.',
    inputFormat: 'Three integers `d m y`.',
    outputFormat: 'Print `VALID` or `INVALID`.',
    constraintsText: '-100 <= d, m <= 100, -10 <= y <= 10^6',
    difficultyLevel: 4,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['validation', 'leap-year', 'conditionals'],
    sampleTests: [{ input: '29 2 2024', output: 'VALID' }, { input: '29 2 1900', output: 'INVALID' }],
    hiddenTests: [{ input: '31 4 2025', output: 'INVALID', isBoundary: true }, { input: '0 1 2025', output: 'INVALID', isBoundary: true }],
    hints: ['Check `y >= 1`, `1 <= m <= 12`, and `1 <= d <= maxDays(m, y)`.'],
    solution: `#include <iostream>
using namespace std;
int main() {
    int d, m; long long y;
    cin >> d >> m >> y;
    if (y < 1 || m < 1 || m > 12 || d < 1) { cout << "INVALID\\n"; return 0; }
    int days[] = {0,31,28,31,30,31,30,31,31,30,31,30,31};
    bool leap = (y % 400 == 0) || (y % 4 == 0 && y % 100 != 0);
    if (leap) days[2] = 29;
    cout << (d <= days[m] ? "VALID" : "INVALID") << '\\n';
    return 0;
}`,
    intuition: 'Lookup tables simplify multi-branch calendar validation dramatically.',
    pseudocode: 'validate y,m,d>=1; adjust Feb for leap; check d<=days[m]',
    dryRunMarkdown: '1900 is not leap -> `days[2]=28 < 29 -> INVALID`.',
  },
  {
    code: 'CPP-215',
    topicSlug: 'switch-and-ternary',
    title: 'Chessboard Square Color Match',
    statement: 'Given two chessboard coordinates like `a1 h8` (column `a..h`, row `1..8`), print `SAME` if both squares share the same color, else `DIFF`.',
    inputFormat: 'Two 2-character coordinates.',
    outputFormat: 'Print `SAME` or `DIFF`.',
    constraintsText: 'Valid squares a1..h8.',
    difficultyLevel: 3,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['parity', 'chess', 'char'],
    sampleTests: [{ input: 'a1 h8', output: 'SAME' }, { input: 'a1 a2', output: 'DIFF' }],
    hiddenTests: [{ input: 'c3 e5', output: 'SAME', isBoundary: true }],
    hints: ['Square color depends solely on `(col + row) % 2`!'],
    solution: `#include <iostream>
#include <string>
using namespace std;
int main() {
    string s1, s2; cin >> s1 >> s2;
    int p1 = ((s1[0] - 'a') + (s1[1] - '1')) % 2;
    int p2 = ((s2[0] - 'a') + (s2[1] - '1')) % 2;
    cout << (p1 == p2 ? "SAME" : "DIFF") << '\\n';
    return 0;
}`,
    intuition: 'Checkerboard parity reduces geometry to modulo 2.',
    pseudocode: 'compare (col1+row1)%2 == (col2+row2)%2',
    dryRunMarkdown: '`a1`: 0+0=0 (even); `h8`: 7+7=14 (even) -> SAME.',
  },
  {
    code: 'CPP-216',
    topicSlug: 'if-else-branching',
    title: 'Quadratic Equation Roots Nature',
    statement: 'Given integers `a, b, c` (`a != 0`) for `ax^2 + bx + c = 0`, output `TWO_REAL` if discriminant `> 0`, `ONE_REAL` if `== 0`, or `COMPLEX` if `< 0`.',
    inputFormat: 'Three integers `a b c`.',
    outputFormat: 'Exact classification.',
    constraintsText: '-10^6 <= a, b, c <= 10^6, a != 0',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['math', 'discriminant', 'if-else'],
    sampleTests: [{ input: '1 -5 6', output: 'TWO_REAL' }, { input: '1 2 1', output: 'ONE_REAL' }],
    hiddenTests: [{ input: '1 0 1', output: 'COMPLEX', isBoundary: true }],
    hints: ['Discriminant `D = b*b - 4*a*c` using `long long` to avoid overflow!'],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long a, b, c; cin >> a >> b >> c;
    long long d = b * b - 4 * a * c;
    if (d > 0) cout << "TWO_REAL\\n";
    else if (d == 0) cout << "ONE_REAL\\n";
    else cout << "COMPLEX\\n";
    return 0;
}`,
    intuition: 'Checking exact integer discriminant avoids floating-point equality bugs.',
    pseudocode: 'd=b*b-4ac; classify >0, ==0, <0',
    dryRunMarkdown: '`D=25-24=1 > 0 -> TWO_REAL`.',
  },

  // STAGE 3 EXTRAS
  {
    code: 'CPP-321',
    topicSlug: 'loops-and-patterns',
    title: 'Centered Star Diamond',
    statement: 'Given `N`, print a symmetric diamond of `2*N - 1` rows (growing from 1 to `2*N-1` stars, then shrinking back to 1).',
    inputFormat: 'Positive integer `N`.',
    outputFormat: '`2*N - 1` lines.',
    constraintsText: '1 <= N <= 30',
    difficultyLevel: 4,
    expectedTimeComplexity: 'O(N^2)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['patterns', 'nested-loops'],
    sampleTests: [{ input: '3', output: '  *\n ***\n*****\n ***\n  *' }],
    hiddenTests: [{ input: '1', output: '*', isBoundary: true }],
    hints: ['Print upper pyramid `i = 1..N`, then mirror lower inverted pyramid `i = N-1..1`.'],
    solution: `#include <iostream>
using namespace std;
int main() {
    int n; cin >> n;
    for (int i = 1; i <= n; ++i) {
        for (int s = 0; s < n - i; ++s) cout << ' ';
        for (int k = 0; k < 2 * i - 1; ++k) cout << '*';
        cout << '\\n';
    }
    for (int i = n - 1; i >= 1; --i) {
        for (int s = 0; s < n - i; ++s) cout << ' ';
        for (int k = 0; k < 2 * i - 1; ++k) cout << '*';
        cout << '\\n';
    }
    return 0;
}`,
    intuition: 'Symmetry splits the diamond cleanly into two simple pyramids.',
    pseudocode: 'pyramid 1..n then n-1..1',
    dryRunMarkdown: 'Row widths for `n=3`: 1, 3, 5, 3, 1.',
  },
  {
    code: 'CPP-322',
    topicSlug: 'digit-manipulation',
    title: 'Harshad (Niven) Number Check',
    statement: 'A positive integer is a Harshad number if it is divisible by the sum of its digits. Print `YES` or `NO`.',
    inputFormat: 'Positive integer `n`.',
    outputFormat: 'Print `YES` or `NO`.',
    constraintsText: '1 <= n <= 10^12',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(log10 n)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['digits', 'modulo'],
    sampleTests: [{ input: '18', output: 'YES' }, { input: '19', output: 'NO' }],
    hiddenTests: [{ input: '1', output: 'YES', isBoundary: true }, { input: '1729', output: 'YES' }],
    hints: ['Save `orig = n`, sum digits into `s`, check `orig % s == 0`.'],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long n; cin >> n;
    long long t = n, s = 0;
    while (t > 0) { s += t % 10; t /= 10; }
    cout << (n % s == 0 ? "YES" : "NO") << '\\n';
    return 0;
}`,
    intuition: 'Classic preserve-and-extract digit divisibility check.',
    pseudocode: 'sum digits -> check n % sum == 0',
    dryRunMarkdown: '`1729`: `1+7+2+9=19`, `1729 / 19 = 91 -> YES`.',
  },
  {
    code: 'CPP-323',
    topicSlug: 'digit-manipulation',
    title: 'Strong Number Check',
    statement: 'A positive integer is Strong if the sum of factorials of its digits equals the number itself (e.g., `145 = 1! + 4! + 5!`). Print `YES` or `NO`.',
    inputFormat: 'Positive integer `n`.',
    outputFormat: 'Print `YES` or `NO`.',
    constraintsText: '1 <= n <= 10^9',
    difficultyLevel: 3,
    expectedTimeComplexity: 'O(log10 n)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['digits', 'factorial'],
    sampleTests: [{ input: '145', output: 'YES' }, { input: '123', output: 'NO' }],
    hiddenTests: [{ input: '1', output: 'YES', isBoundary: true }, { input: '2', output: 'YES' }, { input: '40585', output: 'YES' }],
    hints: ['Precompute factorials `fact[0..9]` in a tiny lookup array (remember `0! = 1`!).'],
    solution: `#include <iostream>
using namespace std;
int main() {
    int fact[10] = {1,1,2,6,24,120,720,5040,40320,362880};
    long long n; cin >> n;
    long long t = n, sum = 0;
    while (t > 0) { sum += fact[t % 10]; t /= 10; }
    cout << (sum == n ? "YES" : "NO") << '\\n';
    return 0;
}`,
    intuition: 'Precomputing `0!..9!` turns each digit check into O(1).',
    pseudocode: 'sum fact[d] for each digit d; compare to n',
    dryRunMarkdown: '`145 -> 1 + 24 + 120 = 145 -> YES`.',
  },
  {
    code: 'CPP-324',
    topicSlug: 'number-theory-basics',
    title: 'Trailing Zeroes in N!',
    statement: 'Count the number of trailing zeros at the end of `N!` in O(log5 N) time.',
    inputFormat: 'Non-negative integer `N`.',
    outputFormat: 'Trailing zeros count.',
    constraintsText: '0 <= N <= 10^15',
    difficultyLevel: 4,
    expectedTimeComplexity: 'O(log5 N)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['math', 'factorial', 'legendre'],
    sampleTests: [{ input: '5', output: '1' }, { input: '25', output: '6' }],
    hiddenTests: [{ input: '0', output: '0', isBoundary: true }, { input: '100', output: '24', isBoundary: true }],
    hints: ['Every trailing zero comes from a factor of `10 = 2 * 5`. Factors of 2 are plentiful, so count factors of 5!', 'Divide `n /= 5` repeatedly and add `n` each time!'],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long n; cin >> n;
    long long ans = 0;
    while (n >= 5) {
        n /= 5;
        ans += n;
    }
    cout << ans << '\\n';
    return 0;
}`,
    intuition: 'Legendre’s formula counts multiples of 5, 25, 125, ... effortlessly.',
    pseudocode: 'ans=0; while n>=5: n/=5; ans+=n; print ans',
    dryRunMarkdown: '`25`: `25/5=5`, `5/5=1` -> `6`.',
  },
  {
    code: 'CPP-325',
    topicSlug: 'number-theory-basics',
    title: 'Perfect Number Check',
    statement: 'A positive integer is Perfect if it equals the sum of its proper positive divisors (excluding itself), e.g., `28 = 1 + 2 + 4 + 7 + 14`. Print `YES` or `NO`.',
    inputFormat: 'Positive integer `n`.',
    outputFormat: 'Print `YES` or `NO`.',
    constraintsText: '1 <= n <= 10^12',
    difficultyLevel: 3,
    expectedTimeComplexity: 'O(sqrt(N))',
    expectedSpaceComplexity: 'O(1)',
    tags: ['divisors', 'sqrt-n'],
    sampleTests: [{ input: '28', output: 'YES' }, { input: '12', output: 'NO' }],
    hiddenTests: [{ input: '1', output: 'NO', isBoundary: true }, { input: '496', output: 'YES' }],
    hints: ['Start `sum = 1` for `n > 1`, then pair divisors `i` and `n / i` for `i = 2..sqrt(n)`.'],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long n; cin >> n;
    if (n <= 1) { cout << "NO\\n"; return 0; }
    long long sum = 1;
    for (long long i = 2; i * i <= n; ++i) {
        if (n % i == 0) {
            sum += i;
            if (i * i != n) sum += n / i;
        }
    }
    cout << (sum == n ? "YES" : "NO") << '\\n';
    return 0;
}`,
    intuition: 'Pairing divisors finds proper divisor sum in O(sqrt(N)).',
    pseudocode: 'sum=1; add paired divisors <= sqrt(n); check sum==n',
    dryRunMarkdown: '`28`: `1 + (2+14) + (4+7) = 28 -> YES`.',
  },
  {
    code: 'CPP-326',
    topicSlug: 'number-theory-basics',
    title: 'Prime Factorization Sorted',
    statement: 'Given `N >= 2`, output all prime factors of `N` in non-decreasing order with multiplicity, separated by spaces.',
    inputFormat: 'Integer `N`.',
    outputFormat: 'Prime factors separated by spaces.',
    constraintsText: '2 <= N <= 10^12',
    difficultyLevel: 5,
    expectedTimeComplexity: 'O(sqrt(N))',
    expectedSpaceComplexity: 'O(1)',
    tags: ['primes', 'factorization'],
    sampleTests: [{ input: '60', output: '2 2 3 5' }, { input: '13', output: '13' }],
    hiddenTests: [{ input: '2', output: '2', isBoundary: true }, { input: '100', output: '2 2 5 5' }],
    hints: ['Divide out each factor `p` in a `while (n % p == 0)` loop.', 'After the `p * p <= n` loop, if `n > 1`, the leftover `n` is itself a prime factor!'],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long n; cin >> n;
    bool first = true;
    auto emit = [&](long long x) { if (!first) cout << ' '; first = false; cout << x; };
    for (long long p = 2; p * p <= n; ++p) {
        while (n % p == 0) { emit(p); n /= p; }
    }
    if (n > 1) emit(n);
    cout << '\\n';
    return 0;
}`,
    intuition: 'Dividing out small factors guarantees every printed divisor is prime.',
    pseudocode: 'for p=2..sqrt(n) while n%p==0 print p, n/=p; if n>1 print n',
    dryRunMarkdown: '`60 -> 30(2) -> 15(2) -> 5(3) -> 1(5)`.',
  },
  {
    code: 'CPP-327',
    topicSlug: 'loops-and-patterns',
    title: 'Pascal Triangle Row K',
    statement: 'Given `K` (0-indexed), output the `K`-th row of Pascal’s triangle (`C(K, 0) C(K, 1) ... C(K, K)`).',
    inputFormat: 'Integer `K`.',
    outputFormat: '`K + 1` integers separated by spaces.',
    constraintsText: '0 <= K <= 30',
    difficultyLevel: 4,
    expectedTimeComplexity: 'O(K)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['pascal', 'combinatorics', 'loops'],
    sampleTests: [{ input: '4', output: '1 4 6 4 1' }],
    hiddenTests: [{ input: '0', output: '1', isBoundary: true }, { input: '1', output: '1 1', isBoundary: true }],
    hints: ['Each entry relates to the previous: `val = val * (k - i) / (i + 1)`.'],
    solution: `#include <iostream>
using namespace std;
int main() {
    int k; cin >> k;
    long long val = 1;
    for (int i = 0; i <= k; ++i) {
        if (i) cout << ' ';
        cout << val;
        val = val * (k - i) / (i + 1);
    }
    cout << '\\n';
    return 0;
}`,
    intuition: 'Recurrence generates Pascal’s row in O(K) time and O(1) space.',
    pseudocode: 'val=1; print val; val = val*(k-i)/(i+1)',
    dryRunMarkdown: '`K=4`: `1, 4, 6, 4, 1`.',
  },

  // STAGE 4 EXTRAS
  {
    code: 'CPP-409',
    topicSlug: 'recursion-fundamentals',
    title: 'Climbing Stairs (1 or 2 Steps)',
    statement: 'You can climb `1` or `2` steps at a time. Print the number of distinct ways to reach step `N`.',
    inputFormat: 'Integer `N`.',
    outputFormat: 'Distinct ways.',
    constraintsText: '0 <= N <= 80',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(N)',
    tags: ['recursion', 'memoization', 'dp'],
    sampleTests: [{ input: '4', output: '5' }, { input: '2', output: '2' }],
    hiddenTests: [{ input: '0', output: '1', isBoundary: true }, { input: '40', output: '165580141', isBoundary: true }],
    hints: ['`ways(n) = ways(n-1) + ways(n-2)`. Add a memoization vector so `N=40` finishes instantly!'],
    solution: `#include <iostream>
#include <vector>
using namespace std;
long long solve(int n, vector<long long>& memo) {
    if (n <= 1) return 1;
    if (memo[n] != -1) return memo[n];
    return memo[n] = solve(n - 1, memo) + solve(n - 2, memo);
}
int main() {
    int n; cin >> n;
    vector<long long> memo(n + 1, -1);
    cout << solve(n, memo) << '\\n';
    return 0;
}`,
    intuition: 'Memoization transforms exponential recursion into linear top-down DP.',
    pseudocode: 'memo[n] = f(n-1) + f(n-2)',
    dryRunMarkdown: '`ways(4) = ways(3)+ways(2) = 3+2 = 5`.',
  },
  {
    code: 'CPP-410',
    topicSlug: 'recursion-fundamentals',
    title: 'Generate Balanced Parentheses',
    statement: 'Given `N` pairs of parentheses, generate all well-formed combinations in lexicographical order (`(` before `)`).',
    inputFormat: 'Integer `N`.',
    outputFormat: 'One valid string per line.',
    constraintsText: '1 <= N <= 8',
    difficultyLevel: 5,
    expectedTimeComplexity: 'O(Catalan(N) * N)',
    expectedSpaceComplexity: 'O(N)',
    tags: ['recursion', 'backtracking', 'catalan'],
    sampleTests: [{ input: '2', output: '(())\n()()' }],
    hiddenTests: [{ input: '1', output: '()', isBoundary: true }],
    hints: ['Add `(` while `open < n`; add `)` while `close < open`. Try `(` first for sorted output!'],
    solution: `#include <iostream>
#include <string>
using namespace std;
void gen(int n, int open, int close, string& cur) {
    if (static_cast<int>(cur.size()) == 2 * n) { cout << cur << '\\n'; return; }
    if (open < n) { cur.push_back('('); gen(n, open + 1, close, cur); cur.pop_back(); }
    if (close < open) { cur.push_back(')'); gen(n, open, close + 1, cur); cur.pop_back(); }
}
int main() {
    int n; cin >> n;
    string cur;
    gen(n, 0, 0, cur);
    return 0;
}`,
    intuition: 'Pruning invalid prefixes early guarantees every leaf is valid.',
    pseudocode: 'if open<n add (; if close<open add )',
    dryRunMarkdown: '`n=2` emits `(())` then `()()`.',
  },
  {
    code: 'CPP-411',
    topicSlug: 'recursion-fundamentals',
    title: 'Josephus Survivor (1-Indexed)',
    statement: '`N` people stand in a circle numbered `1..N`. Every `K`-th person is eliminated until one remains. Find the survivor position.',
    inputFormat: 'Two integers `N K`.',
    outputFormat: '1-indexed survivor.',
    constraintsText: '1 <= N <= 10^5, 1 <= K <= 10^5',
    difficultyLevel: 6,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['recursion', 'josephus', 'math'],
    sampleTests: [{ input: '5 2', output: '3' }],
    hiddenTests: [{ input: '1 5', output: '1', isBoundary: true }, { input: '7 3', output: '4' }],
    hints: ['0-indexed recurrence: `J(1, k) = 0`, `J(n, k) = (J(n - 1, k) + k) % n`. Add 1 at the end!'],
    solution: `#include <iostream>
using namespace std;
int main() {
    int n, k; cin >> n >> k;
    int pos = 0;
    for (int i = 2; i <= n; ++i) pos = (pos + k) % i;
    cout << (pos + 1) << '\\n';
    return 0;
}`,
    intuition: 'Each elimination shifts the circle frame by `K` positions modulo the remaining size.',
    pseudocode: 'pos=0; for i=2..n pos=(pos+k)%i; print pos+1',
    dryRunMarkdown: '`J(5,2)`: `0->0->2->0->2 -> +1 = 3`.',
  },

  // STAGE 5 EXTRAS (Arrays / Matrix / Strings — Easy / Mod / Hard)
  {
    code: 'CPP-515',
    topicSlug: 'arrays-1d-operations',
    title: 'Majority Element (> N/2 Times)',
    statement: 'Given an array of `N` integers guaranteed to have an element appearing strictly more than `N/2` times, find it in O(N) time and O(1) space.',
    inputFormat: 'Line 1: `N`. Line 2: `N` integers.',
    outputFormat: 'Majority element.',
    constraintsText: '1 <= N <= 2*10^5',
    difficultyLevel: 4,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['boyer-moore', 'arrays'],
    sampleTests: [{ input: '7\n2 2 1 1 1 2 2', output: '2' }],
    hiddenTests: [{ input: '1\n99', output: '99', isBoundary: true }],
    hints: ['Boyer-Moore Voting Algorithm: cancel pairs of distinct elements; the majority always survives!'],
    solution: `#include <iostream>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    long long cand = 0; int count = 0;
    for (int i = 0; i < n; ++i) {
        long long x; cin >> x;
        if (count == 0) { cand = x; count = 1; }
        else if (x == cand) count++;
        else count--;
    }
    cout << cand << '\\n';
    return 0;
}`,
    intuition: 'Cancelling differing votes preserves any element with strictly more than half the votes.',
    pseudocode: 'if count==0 cand=x; count += (x==cand ? 1 : -1)',
    dryRunMarkdown: 'Pairs cancel leaving `2`.',
  },
  {
    code: 'CPP-516',
    topicSlug: 'arrays-1d-operations',
    title: 'Sort Colors (0, 1, 2 — Dutch Flag)',
    statement: 'Sort an array containing only `0`, `1`, and `2` in a single pass with O(1) extra space.',
    inputFormat: 'Line 1: `N`. Line 2: `N` integers in `{0, 1, 2}`.',
    outputFormat: 'Sorted array.',
    constraintsText: '1 <= N <= 2*10^5',
    difficultyLevel: 4,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['dutch-national-flag', 'three-pointers'],
    sampleTests: [{ input: '6\n2 0 2 1 1 0', output: '0 0 1 1 2 2' }],
    hiddenTests: [{ input: '3\n2 2 0', output: '0 2 2', isBoundary: true }],
    hints: ['Three pointers `low, mid, high`: `0` swaps to `low` (`low++, mid++`), `1` skips (`mid++`), `2` swaps to `high` (`high--`, do NOT advance `mid`!).'],
    solution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    int lo = 0, mid = 0, hi = n - 1;
    while (mid <= hi) {
        if (a[mid] == 0) swap(a[lo++], a[mid++]);
        else if (a[mid] == 1) mid++;
        else swap(a[mid], a[hi--]);
    }
    for (int i = 0; i < n; ++i) { if (i) cout << ' '; cout << a[i]; }
    cout << '\\n';
    return 0;
}`,
    intuition: 'Partitioning invariants divide the array into 0s, 1s, unknown, and 2s in one scan.',
    pseudocode: '0->swap(lo++,mid++), 1->mid++, 2->swap(mid,hi--)',
    dryRunMarkdown: '`[2,0,2,1,1,0]` finishes as `[0,0,1,1,2,2]`.',
  },
  {
    code: 'CPP-517',
    topicSlug: 'arrays-1d-operations',
    title: 'Trapping Rain Water',
    statement: 'Given `N` non-negative bar heights, compute how many units of rainwater can be trapped between the bars.',
    inputFormat: 'Line 1: `N`. Line 2: `N` non-negative integers.',
    outputFormat: 'Total trapped water.',
    constraintsText: '1 <= N <= 2*10^5, 0 <= h[i] <= 10^9',
    difficultyLevel: 7,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['two-pointers', 'hard', 'arrays'],
    sampleTests: [{ input: '12\n0 1 0 2 1 0 1 3 2 1 2 1', output: '6' }],
    hiddenTests: [{ input: '3\n3 0 3', output: '3', isBoundary: true }, { input: '3\n1 2 3', output: '0', isBoundary: true }],
    hints: ['Two pointers `l, r` with `leftMax, rightMax`: always advance the smaller side!'],
    solution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<long long> h(n);
    for (int i = 0; i < n; ++i) cin >> h[i];
    int l = 0, r = n - 1;
    long long lm = 0, rm = 0, water = 0;
    while (l < r) {
        if (h[l] <= h[r]) {
            lm = max(lm, h[l]);
            water += lm - h[l];
            l++;
        } else {
            rm = max(rm, h[r]);
            water += rm - h[r];
            r--;
        }
    }
    cout << water << '\\n';
    return 0;
}`,
    intuition: 'Whichever boundary is shorter strictly caps the water height above that pointer.',
    pseudocode: 'advance shorter side updating running max and adding max - h[side]',
    dryRunMarkdown: 'Classic LeetCode 42 — `6` units trapped.',
  },
  {
    code: 'CPP-518',
    topicSlug: 'arrays-2d-matrices',
    title: 'Rotate Square Matrix 90° Clockwise',
    statement: 'Given an `N x N` matrix, rotate it 90 degrees clockwise in-place and print it.',
    inputFormat: 'Line 1: `N`. Next `N` lines: `N` integers.',
    outputFormat: 'Rotated `N x N` matrix.',
    constraintsText: '1 <= N <= 200',
    difficultyLevel: 4,
    expectedTimeComplexity: 'O(N^2)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['matrix', 'rotation'],
    sampleTests: [{ input: '3\n1 2 3\n4 5 6\n7 8 9', output: '7 4 1\n8 5 2\n9 6 3' }],
    hiddenTests: [{ input: '1\n5', output: '5', isBoundary: true }],
    hints: ['Step 1: Transpose (`swap(a[i][j], a[j][i])` for `j > i`). Step 2: Reverse every row!'],
    solution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    int n; cin >> n;
    vector<vector<long long>> a(n, vector<long long>(n));
    for (int i = 0; i < n; ++i)
        for (int j = 0; j < n; ++j) cin >> a[i][j];
    for (int i = 0; i < n; ++i)
        for (int j = i + 1; j < n; ++j) swap(a[i][j], a[j][i]);
    for (int i = 0; i < n; ++i) {
        reverse(a[i].begin(), a[i].end());
        for (int j = 0; j < n; ++j) { if (j) cout << ' '; cout << a[i][j]; }
        cout << '\\n';
    }
    return 0;
}`,
    intuition: 'Transpose + horizontal flip equals a 90° clockwise rotation.',
    pseudocode: 'transpose upper triangle; reverse each row',
    dryRunMarkdown: '`1 2 3` becomes rightmost column top-to-bottom.',
  },
  {
    code: 'CPP-519',
    topicSlug: 'strings-and-chars',
    title: 'Longest Substring Without Repeating Characters',
    statement: 'Given a string `s`, find the length of the longest substring with all unique characters.',
    inputFormat: 'Single non-whitespace string `s`.',
    outputFormat: 'Max unique-character substring length.',
    constraintsText: '1 <= |s| <= 2*10^5',
    difficultyLevel: 5,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['strings', 'sliding-window', 'hash'],
    sampleTests: [{ input: 'abcabcbb', output: '3' }, { input: 'bbbbb', output: '1' }],
    hiddenTests: [{ input: 'pwwkew', output: '3', isBoundary: true }, { input: 'a', output: '1', isBoundary: true }],
    hints: ['Store `lastSeen[256]` initialized to `-1`; jump `left = max(left, lastSeen[c] + 1)`.'],
    solution: `#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    string s; cin >> s;
    vector<int> last(256, -1);
    int left = 0, best = 0;
    for (int r = 0; r < static_cast<int>(s.size()); ++r) {
        unsigned char c = static_cast<unsigned char>(s[r]);
        if (last[c] >= left) left = last[c] + 1;
        last[c] = r;
        best = max(best, r - left + 1);
    }
    cout << best << '\\n';
    return 0;
}`,
    intuition: 'Jumping the left edge past the duplicate keeps every character processed once.',
    pseudocode: 'last[c]>=left -> left=last[c]+1; best=max(best, r-left+1)',
    dryRunMarkdown: '`pwwkew` peaks at `wke` (length 3).',
  },
  {
    code: 'CPP-520',
    topicSlug: 'strings-and-chars',
    title: 'KMP Pattern Occurrence Count',
    statement: 'Given text `T` and pattern `P`, count how many times `P` occurs inside `T` (overlaps allowed) in linear O(|T| + |P|) time.',
    inputFormat: 'Line 1: `T`. Line 2: `P`.',
    outputFormat: 'Total match count.',
    constraintsText: '1 <= |T|, |P| <= 2*10^5',
    difficultyLevel: 7,
    expectedTimeComplexity: 'O(|T| + |P|)',
    expectedSpaceComplexity: 'O(|P|)',
    tags: ['kmp', 'strings', 'hard'],
    sampleTests: [{ input: 'ababa\naba', output: '2' }],
    hiddenTests: [{ input: 'aaaaa\naa', output: '4', isBoundary: true }, { input: 'abc\nz', output: '0', isBoundary: true }],
    hints: ['Build the LPS (Longest Proper Prefix which is also Suffix) array for `P`.', 'On full match `j == m`, increment count and reset `j = lps[j - 1]` to detect overlapping matches!'],
    solution: `#include <iostream>
#include <string>
#include <vector>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    string t, p; cin >> t >> p;
    int n = static_cast<int>(t.size()), m = static_cast<int>(p.size());
    vector<int> lps(m, 0);
    for (int i = 1, len = 0; i < m; ) {
        if (p[i] == p[len]) lps[i++] = ++len;
        else if (len > 0) len = lps[len - 1];
        else lps[i++] = 0;
    }
    int count = 0;
    for (int i = 0, j = 0; i < n; ) {
        if (t[i] == p[j]) { i++; j++; }
        if (j == m) { count++; j = lps[j - 1]; }
        else if (i < n && t[i] != p[j]) {
            if (j > 0) j = lps[j - 1];
            else i++;
        }
    }
    cout << count << '\\n';
    return 0;
}`,
    intuition: 'KMP never moves the text pointer backwards by falling back via LPS.',
    pseudocode: 'compute lps(p); scan t advancing or falling back j=lps[j-1]',
    dryRunMarkdown: '`aba` appears at index 0 and index 2 inside `ababa` -> `2`.',
  },
];
