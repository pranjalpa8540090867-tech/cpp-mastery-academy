import type { SeedQuestion } from './types.js';

export const QUESTIONS_PART_1: SeedQuestion[] = [
  // ==================== STAGE 1: FUNDAMENTALS (cpp-basics-io) ====================
  {
    code: 'CPP-101',
    topicSlug: 'cpp-basics-io',
    subtopicSlug: 'program-structure',
    title: 'Welcome to C++ Mastery',
    statement: 'Write your very first C++ program that prints the exact greeting `Hello, C++ Mastery!` followed by a newline.',
    inputFormat: 'No input is provided.',
    outputFormat: 'Print `Hello, C++ Mastery!` on a single line.',
    constraintsText: 'Exact spelling, punctuation, and capitalization matter.',
    difficultyLevel: 1,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['basics', 'stdout', 'hello-world'],
    sampleTests: [{ input: '', output: 'Hello, C++ Mastery!', explanation: 'Exact literal output.' }],
    hiddenTests: [{ input: '', output: 'Hello, C++ Mastery!', isBoundary: true }],
    hints: [
      'Every standalone C++ program starts execution inside `int main()`.',
      'Include the `<iostream>` header to access `std::cout`.',
      'Use `cout << "text" << \'\\n\';` to output text and a newline.',
      'Check every character carefully: capital H, comma, space, `C++`, space, capital M, exclamation mark.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    cout << "Hello, C++ Mastery!\\n";
    return 0;
}`,
    intuition: 'Verify that your compiler toolchain builds and executes standard output correctly.',
    pseudocode: '1. Enter main()\n2. Output "Hello, C++ Mastery!"\n3. Return 0',
    dryRunMarkdown: 'Execution prints the string literal directly to stdout and exits with status 0.',
  },
  {
    code: 'CPP-102',
    topicSlug: 'cpp-basics-io',
    subtopicSlug: 'io-variables',
    title: 'Echo Your Name',
    statement: 'Given a single first name (no spaces), print `Welcome, <name>!`.',
    inputFormat: 'A single word string `name`.',
    outputFormat: 'Print `Welcome, <name>!`.',
    constraintsText: '1 <= |name| <= 50, letters only.',
    difficultyLevel: 1,
    expectedTimeComplexity: 'O(|name|)',
    expectedSpaceComplexity: 'O(|name|)',
    tags: ['io', 'string', 'variables'],
    sampleTests: [
      { input: 'Aarav', output: 'Welcome, Aarav!' },
      { input: 'Maya', output: 'Welcome, Maya!' },
    ],
    hiddenTests: [
      { input: 'Z', output: 'Welcome, Z!', isBoundary: true },
      { input: 'CodeLearner', output: 'Welcome, CodeLearner!' },
    ],
    hints: [
      'Use `std::string` from `#include <string>` to store text.',
      'Read a single whitespace-delimited word with `cin >> name;`.',
      'Chain output segments using `<<`: prefix, variable, suffix.',
      'Make sure there is a space after the comma and no space before `!`.',
    ],
    solution: `#include <iostream>
#include <string>
using namespace std;
int main() {
    string name;
    cin >> name;
    cout << "Welcome, " << name << "!\\n";
    return 0;
}`,
    intuition: 'Variables hold runtime input so output can adapt dynamically.',
    pseudocode: '1. Read string name\n2. Print "Welcome, " + name + "!"',
    dryRunMarkdown: 'Input `Aarav` stores `"Aarav"` in `name`, then concatenates onto `cout`.',
  },
  {
    code: 'CPP-103',
    topicSlug: 'cpp-basics-io',
    subtopicSlug: 'io-variables',
    title: 'Sum of Two Integers',
    statement: 'Read two integers `a` and `b` and print their sum. Watch out for large 64-bit values!',
    inputFormat: 'Two space-separated integers `a` and `b`.',
    outputFormat: 'Print `a + b`.',
    constraintsText: '-10^12 <= a, b <= 10^12',
    difficultyLevel: 1,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['io', 'long-long', 'overflow'],
    sampleTests: [
      { input: '7 5', output: '12' },
      { input: '-10 4', output: '-6' },
    ],
    hiddenTests: [
      { input: '0 0', output: '0', isBoundary: true },
      { input: '1000000000000 1000000000000', output: '2000000000000', isBoundary: true },
      { input: '-1000000000000 500000000000', output: '-500000000000' },
    ],
    hints: [
      'Notice the constraint goes up to `10^12`!',
      'A 32-bit `int` only holds up to about `2.14 * 10^9`.',
      'Declare both variables using `long long`.',
      'Read with `cin >> a >> b;` and output `a + b`.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long a, b;
    cin >> a >> b;
    cout << (a + b) << '\\n';
    return 0;
}`,
    intuition: 'Always size integer types to the problem constraints to avoid silent overflow.',
    pseudocode: '1. Declare long long a, b\n2. Read a and b\n3. Output a + b',
    dryRunMarkdown: '`10^12 + 10^12 = 2 * 10^12`, safely inside `long long` (max `9.22 * 10^18`).',
  },
  {
    code: 'CPP-104',
    topicSlug: 'cpp-basics-io',
    subtopicSlug: 'io-variables',
    title: 'Swap Two Numbers',
    statement: 'Read two integers `a` and `b`, swap their values, and print them separated by a single space.',
    inputFormat: 'Two integers `a` and `b`.',
    outputFormat: 'Print `b` followed by `a`, separated by one space.',
    constraintsText: '-10^9 <= a, b <= 10^9',
    difficultyLevel: 1,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['variables', 'swap'],
    sampleTests: [
      { input: '3 9', output: '9 3' },
      { input: '-5 12', output: '12 -5' },
    ],
    hiddenTests: [
      { input: '7 7', output: '7 7', isBoundary: true },
      { input: '0 -1000000000', output: '-1000000000 0', isBoundary: true },
    ],
    hints: [
      'If you write `a = b;` immediately, you overwrite the original value of `a`.',
      'Save `a` in a temporary variable first.',
      'Then set `a = b;` and finally `b = temp;`.',
      'Alternatively, C++ provides `std::swap(a, b)` in `<utility>` / `<algorithm>`.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long a, b;
    cin >> a >> b;
    long long temp = a;
    a = b;
    b = temp;
    cout << a << ' ' << b << '\\n';
    return 0;
}`,
    intuition: 'A temporary variable preserves state before an overwriting assignment.',
    pseudocode: '1. Read a, b\n2. temp = a; a = b; b = temp\n3. Print a, b',
    dryRunMarkdown: '`a=3, b=9 -> temp=3 -> a=9 -> b=3 -> prints "9 3"`.',
  },
  {
    code: 'CPP-105',
    topicSlug: 'cpp-basics-io',
    subtopicSlug: 'data-types',
    title: 'ASCII Code of Character',
    statement: 'Read a single printable character and output its integer ASCII code.',
    inputFormat: 'A single non-whitespace character `c`.',
    outputFormat: 'An integer representing the ASCII value of `c`.',
    constraintsText: 'Printable ASCII character (33..126).',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['char', 'ascii', 'type-conversion'],
    sampleTests: [
      { input: 'A', output: '65' },
      { input: 'a', output: '97' },
      { input: '0', output: '48' },
    ],
    hiddenTests: [
      { input: 'Z', output: '90', isBoundary: true },
      { input: 'z', output: '122', isBoundary: true },
      { input: '!', output: '33' },
    ],
    hints: [
      'In C++, `char` is a small integer type storing the character code.',
      'Convert it explicitly using `static_cast<int>(c)`.',
      'Store the input in `char c;` and read with `cin >> c;`.',
      'Print `static_cast<int>(c)` followed by a newline.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    char c;
    cin >> c;
    cout << static_cast<int>(static_cast<unsigned char>(c)) << '\\n';
    return 0;
}`,
    intuition: 'Characters are stored numerically using ASCII encoding.',
    pseudocode: '1. Read char c\n2. Cast c to int\n3. Print value',
    dryRunMarkdown: 'Character `\'A\'` has ASCII code `65`.',
  },
  {
    code: 'CPP-106',
    topicSlug: 'cpp-basics-io',
    subtopicSlug: 'data-types',
    title: 'Rectangle Area and Perimeter',
    statement: 'Given integer length `L` and width `W` of a rectangle, print its area and perimeter on the same line separated by a space.',
    inputFormat: 'Two integers `L` and `W`.',
    outputFormat: 'Print `<area> <perimeter>`.',
    constraintsText: '1 <= L, W <= 10^9',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['geometry', 'long-long', 'formulas'],
    sampleTests: [{ input: '5 3', output: '15 16' }],
    hiddenTests: [
      { input: '1 1', output: '1 4', isBoundary: true },
      { input: '100000000 100000000', output: '10000000000000000 400000000', isBoundary: true },
    ],
    hints: [
      'Area = `L * W`, Perimeter = `2 * (L + W)`.',
      'With `L, W = 10^9`, `L * W = 10^18` overflows 32-bit `int`!',
      'Use `long long` for both inputs and computed outputs.',
      'Separate the two numbers with a single space.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long L, W;
    cin >> L >> W;
    cout << (L * W) << ' ' << (2 * (L + W)) << '\\n';
    return 0;
}`,
    intuition: 'Simple geometry formulas still demand overflow-aware data types.',
    pseudocode: '1. Read long long L, W\n2. area = L * W\n3. perim = 2 * (L + W)\n4. Print area and perim',
    dryRunMarkdown: 'For `L=5, W=3`: `area=15`, `perim=16`.',
  },
  {
    code: 'CPP-107',
    topicSlug: 'cpp-basics-io',
    subtopicSlug: 'data-types',
    title: 'Celsius to Fahrenheit',
    statement: 'Convert a temperature `C` in Celsius to Fahrenheit using `F = C * 9 / 5 + 32`. Print the result rounded to 2 decimal places.',
    inputFormat: 'A floating-point number `C`.',
    outputFormat: 'Temperature in Fahrenheit formatted to exactly 2 decimal places.',
    constraintsText: '-273.15 <= C <= 10^5',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['double', 'iomanip', 'formulas'],
    sampleTests: [
      { input: '0', output: '32.00' },
      { input: '100', output: '212.00' },
    ],
    hiddenTests: [
      { input: '-40', output: '-40.00', isBoundary: true },
      { input: '37', output: '98.60' },
    ],
    hints: [
      'Use `double` for `C` so decimal inputs work.',
      'Avoid integer division: write `9.0 / 5.0` or `C * 9.0 / 5.0 + 32.0`.',
      'Include `<iomanip>` to format decimals.',
      'Use `cout << fixed << setprecision(2) << F << \'\\n\';`.',
    ],
    solution: `#include <iostream>
#include <iomanip>
using namespace std;
int main() {
    double c;
    cin >> c;
    double f = c * 9.0 / 5.0 + 32.0;
    cout << fixed << setprecision(2) << f << '\\n';
    return 0;
}`,
    intuition: 'Fixed decimal formatting prevents precision surprises.',
    pseudocode: '1. Read double c\n2. f = c * 9.0 / 5.0 + 32.0\n3. Print fixed setprecision(2)',
    dryRunMarkdown: '`-40 * 9 / 5 + 32 = -72 + 32 = -40.00`.',
  },
  {
    code: 'CPP-108',
    topicSlug: 'cpp-basics-io',
    subtopicSlug: 'data-types',
    title: 'Full Line Input Parser',
    statement: 'Read an integer `n`, followed on the next line by a full sentence (which may contain spaces). Print the sentence first, then the integer on the next line.',
    inputFormat: 'Line 1: integer `n`. Line 2: a non-empty sentence.',
    outputFormat: 'Line 1: the sentence. Line 2: `n`.',
    constraintsText: '-10^6 <= n <= 10^6, sentence length <= 200.',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(|sentence|)',
    expectedSpaceComplexity: 'O(|sentence|)',
    tags: ['getline', 'cin-ignore', 'io'],
    sampleTests: [{ input: '42\nC++ is powerful', output: 'C++ is powerful\n42' }],
    hiddenTests: [
      { input: '0\nHello', output: 'Hello\n0', isBoundary: true },
      { input: '-7\nKeep practicing every day', output: 'Keep practicing every day\n-7' },
    ],
    hints: [
      'After `cin >> n;`, the newline character `\\n` remains in the input buffer.',
      'If you call `getline(cin, s)` immediately, it reads an empty line!',
      'Clear the leftover newline first with `cin.ignore();` or `getline(cin >> ws, s);`.',
      'Then print `s`, newline, `n`, newline.',
    ],
    solution: `#include <iostream>
#include <string>
using namespace std;
int main() {
    int n;
    cin >> n;
    string line;
    getline(cin >> ws, line);
    cout << line << '\\n' << n << '\\n';
    return 0;
}`,
    intuition: 'Mixing formatted extraction (`>>`) with line reading (`getline`) requires consuming leftover whitespace.',
    pseudocode: '1. Read int n\n2. Consume leading whitespace and getline into line\n3. Print line then n',
    dryRunMarkdown: '`cin >> ws` skips the newline after `42`, so `getline` captures `"C++ is powerful"`.',
  },

  // ==================== STAGE 1: OPERATORS & MATH (operators-and-math) ====================
  {
    code: 'CPP-109',
    topicSlug: 'operators-and-math',
    subtopicSlug: 'arithmetic-assign',
    title: 'Quotient and Remainder',
    statement: 'Given two positive integers `a` and `b`, print the integer quotient and remainder of `a` divided by `b`.',
    inputFormat: 'Two positive integers `a` and `b`.',
    outputFormat: 'Print `<quotient> <remainder>`.',
    constraintsText: '1 <= a, b <= 10^9',
    difficultyLevel: 1,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['arithmetic', 'modulo', 'division'],
    sampleTests: [
      { input: '17 5', output: '3 2' },
      { input: '20 4', output: '5 0' },
    ],
    hiddenTests: [
      { input: '3 10', output: '0 3', isBoundary: true },
      { input: '1000000000 7', output: '142857142 6' },
    ],
    hints: [
      'Integer division operator is `/`.',
      'Modulo (remainder) operator is `%`.',
      'Make sure `a` is the dividend and `b` is the divisor.',
      'Print `(a / b) << " " << (a % b)`.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long a, b;
    cin >> a >> b;
    cout << (a / b) << ' ' << (a % b) << '\\n';
    return 0;
}`,
    intuition: 'Division and modulo satisfy `a = (a / b) * b + (a % b)`.',
    pseudocode: '1. Read a, b\n2. Print a / b and a % b',
    dryRunMarkdown: '`17 = 3 * 5 + 2`, so quotient=3, remainder=2.',
  },
  {
    code: 'CPP-110',
    topicSlug: 'operators-and-math',
    subtopicSlug: 'arithmetic-assign',
    title: 'Last Digit of an Integer',
    statement: 'Given an integer `n` (which may be negative or zero), print its non-negative last digit.',
    inputFormat: 'A single integer `n`.',
    outputFormat: 'A single digit `0..9`.',
    constraintsText: '-10^18 <= n <= 10^18',
    difficultyLevel: 1,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['modulo', 'negative-numbers'],
    sampleTests: [
      { input: '1234', output: '4' },
      { input: '-589', output: '9' },
    ],
    hiddenTests: [
      { input: '0', output: '0', isBoundary: true },
      { input: '-100', output: '0', isBoundary: true },
      { input: '999999999999999997', output: '7' },
    ],
    hints: [
      'Taking `% 10` gives the last digit for positive numbers.',
      'In C++, `-589 % 10` evaluates to `-9`, NOT `9`!',
      'Take the absolute value of `n % 10` (avoid `abs(LLONG_MIN)` if needed).',
      'Compute `long long d = n % 10; if (d < 0) d = -d;`.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long n;
    cin >> n;
    long long d = n % 10;
    if (d < 0) d = -d;
    cout << d << '\\n';
    return 0;
}`,
    intuition: 'Negating only the remainder handles even `LLONG_MIN` safely without overflow.',
    pseudocode: '1. Read long long n\n2. d = n % 10\n3. If d < 0 then d = -d\n4. Print d',
    dryRunMarkdown: '`-589 % 10 = -9`, flipped to `9`.',
  },
  {
    code: 'CPP-111',
    topicSlug: 'operators-and-math',
    subtopicSlug: 'type-casting',
    title: 'Average of Three Integers',
    statement: 'Read three integers and output their exact arithmetic mean formatted to 2 decimal places.',
    inputFormat: 'Three space-separated integers `a`, `b`, `c`.',
    outputFormat: 'Average rounded to 2 decimal places.',
    constraintsText: '-10^9 <= a, b, c <= 10^9',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['type-casting', 'precision'],
    sampleTests: [
      { input: '1 2 4', output: '2.33' },
      { input: '10 20 30', output: '20.00' },
    ],
    hiddenTests: [
      { input: '-1 -2 -4', output: '-2.33', isBoundary: true },
      { input: '1000000000 1000000000 1000000000', output: '1000000000.00', isBoundary: true },
    ],
    hints: [
      'Sum three `int`s as `long long` first to avoid overflow.',
      'Dividing an integer sum by `3` truncates the decimal part.',
      'Divide by `3.0` or use `static_cast<double>(sum) / 3`.',
      'Print using `fixed << setprecision(2)`.',
    ],
    solution: `#include <iostream>
#include <iomanip>
using namespace std;
int main() {
    long long a, b, c;
    cin >> a >> b >> c;
    double avg = static_cast<double>(a + b + c) / 3.0;
    cout << fixed << setprecision(2) << avg << '\\n';
    return 0;
}`,
    intuition: 'Combine safe widening (`long long`) with explicit floating conversion (`static_cast<double>`).',
    pseudocode: '1. Read long long a, b, c\n2. avg = double(a + b + c) / 3.0\n3. Print fixed 2 decimals',
    dryRunMarkdown: '`(1 + 2 + 4) / 3.0 = 2.3333... -> 2.33`.',
  },
  {
    code: 'CPP-112',
    topicSlug: 'operators-and-math',
    subtopicSlug: 'type-casting',
    title: 'Sum of First N Natural Numbers',
    statement: 'Given a positive integer `N`, compute `1 + 2 + ... + N` in O(1) time without a loop.',
    inputFormat: 'A single integer `N`.',
    outputFormat: 'Sum from `1` to `N`.',
    constraintsText: '0 <= N <= 10^9',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['math', 'gauss-formula', 'long-long'],
    sampleTests: [
      { input: '5', output: '15' },
      { input: '100', output: '5050' },
    ],
    hiddenTests: [
      { input: '0', output: '0', isBoundary: true },
      { input: '1', output: '1', isBoundary: true },
      { input: '1000000000', output: '500000000500000000', isBoundary: true },
    ],
    hints: [
      'A loop up to `10^9` would be slow; use Gauss formula!',
      'Formula: `N * (N + 1) / 2`.',
      'Watch overflow: `10^9 * 10^9 = 10^18` fits inside `long long`.',
      'Even safer: divide whichever of `N` or `N + 1` is even before multiplying.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long n;
    cin >> n;
    long long sum = (n % 2 == 0) ? (n / 2) * (n + 1) : n * ((n + 1) / 2);
    cout << sum << '\\n';
    return 0;
}`,
    bruteForce: {
      title: 'Loop Summation',
      summary: 'Iterate i from 1 to N and add to accumulator.',
      timeComplexity: 'O(N)',
      spaceComplexity: 'O(1)',
    },
    intuition: 'Pairing `(1+N), (2+N-1), ...` gives `N/2` equal pairs.',
    pseudocode: '1. Read long long n\n2. Divide even factor by 2 first\n3. Multiply and print',
    dryRunMarkdown: '`N=100 -> (100/2) * 101 = 5050`.',
  },
  {
    code: 'CPP-113',
    topicSlug: 'operators-and-math',
    subtopicSlug: 'arithmetic-assign',
    title: 'Seconds to HH:MM:SS',
    statement: 'Convert a total number of seconds `S` into `hours:minutes:seconds` format (no zero padding required, just `H M S`? Wait — print exact `H:M:S` where each is an integer).',
    inputFormat: 'A non-negative integer `S`.',
    outputFormat: 'Print `H:M:S` (integers separated by colons).',
    constraintsText: '0 <= S <= 10^9',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['modulo', 'division', 'time'],
    sampleTests: [
      { input: '3661', output: '1:1:1' },
      { input: '59', output: '0:0:59' },
    ],
    hiddenTests: [
      { input: '0', output: '0:0:0', isBoundary: true },
      { input: '86400', output: '24:0:0', isBoundary: true },
    ],
    hints: [
      '1 hour = 3600 seconds.',
      'After extracting hours `h = s / 3600`, take `rem = s % 3600`.',
      'Minutes `m = rem / 60`, seconds `sec = rem % 60`.',
      'Print `h << ":" << m << ":" << sec`.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long s;
    cin >> s;
    long long h = s / 3600;
    s %= 3600;
    long long m = s / 60;
    long long sec = s % 60;
    cout << h << ':' << m << ':' << sec << '\\n';
    return 0;
}`,
    intuition: 'Repeatedly divide by unit size and keep the remainder.',
    pseudocode: '1. h = s / 3600; s %= 3600\n2. m = s / 60; sec = s % 60\n3. Print h:m:sec',
    dryRunMarkdown: '`3661`: `h=1`, `s=61`, `m=1`, `sec=1`.',
  },
  {
    code: 'CPP-114',
    topicSlug: 'operators-and-math',
    subtopicSlug: 'relational-logical',
    title: 'Boolean Range Check',
    statement: 'Given three integers `x`, `L`, and `R`, print `1` if `x` lies inclusively inside `[L, R]`, otherwise print `0`.',
    inputFormat: 'Three integers `x`, `L`, `R`.',
    outputFormat: 'Print `1` or `0`.',
    constraintsText: '-10^9 <= x, L, R <= 10^9, L <= R',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['relational', 'logical-and', 'bool'],
    sampleTests: [
      { input: '5 1 10', output: '1' },
      { input: '12 1 10', output: '0' },
    ],
    hiddenTests: [
      { input: '1 1 10', output: '1', isBoundary: true },
      { input: '10 1 10', output: '1', isBoundary: true },
      { input: '-5 -10 -1', output: '1' },
    ],
    hints: [
      'Do NOT write `L <= x <= R` in C++!',
      '`(L <= x) <= R` compares a boolean (`0`/`1`) against `R` — wrong!',
      'Combine two conditions with logical AND (`&&`).',
      'Print `(x >= L && x <= R)`.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long x, L, R;
    cin >> x >> L >> R;
    cout << ((x >= L && x <= R) ? 1 : 0) << '\\n';
    return 0;
}`,
    intuition: 'Every relational condition in C++ is independent and must be joined with `&&` or `||`.',
    pseudocode: '1. Read x, L, R\n2. Output 1 if x >= L AND x <= R else 0',
    dryRunMarkdown: '`x=1, L=1, R=10`: both `1>=1` and `1<=10` are true -> `1`.',
  },
  {
    code: 'CPP-115',
    topicSlug: 'operators-and-math',
    subtopicSlug: 'type-casting',
    title: 'Simple & Compound Interest Diff',
    statement: 'Given principal `P`, annual rate `R` (%), and years `T` (integer), compute Simple Interest `SI = P*R*T/100` and print `SI` rounded to 2 decimal places.',
    inputFormat: 'Three numbers `P`, `R`, `T` (`P, R` may be decimals, `T` is integer).',
    outputFormat: 'Print simple interest with 2 decimal places.',
    constraintsText: '0 <= P <= 10^8, 0 <= R <= 100, 0 <= T <= 100',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['math', 'double', 'finance'],
    sampleTests: [{ input: '1000 5 2', output: '100.00' }],
    hiddenTests: [
      { input: '0 7.5 3', output: '0.00', isBoundary: true },
      { input: '2500.5 4.2 3', output: '315.06' },
    ],
    hints: [
      'Use `double` for `P` and `R` so fractional rates work.',
      'Formula: `(P * R * T) / 100.0`.',
      'Divide by `100.0` (not integer `100`).',
      'Format output with `fixed << setprecision(2)`.',
    ],
    solution: `#include <iostream>
#include <iomanip>
using namespace std;
int main() {
    double P, R;
    int T;
    cin >> P >> R >> T;
    double si = (P * R * T) / 100.0;
    cout << fixed << setprecision(2) << si << '\\n';
    return 0;
}`,
    intuition: 'Financial formulas are direct applications of floating-point arithmetic.',
    pseudocode: '1. Read P, R, T\n2. si = P * R * T / 100.0\n3. Print formatted si',
    dryRunMarkdown: '`1000 * 5 * 2 / 100 = 100.00`.',
  },
  {
    code: 'CPP-116',
    topicSlug: 'operators-and-math',
    subtopicSlug: 'type-casting',
    title: 'Ceiling Integer Division',
    statement: 'Given two positive integers `a` and `b`, compute `ceil(a / b)` using pure integer arithmetic (zero floating-point rounding bugs!).',
    inputFormat: 'Two positive integers `a` and `b`.',
    outputFormat: 'Smallest integer >= `a / b`.',
    constraintsText: '1 <= a, b <= 10^18',
    difficultyLevel: 3,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['math', 'integer-ceil', 'precision'],
    sampleTests: [
      { input: '10 3', output: '4' },
      { input: '12 4', output: '3' },
    ],
    hiddenTests: [
      { input: '1 1', output: '1', isBoundary: true },
      { input: '1000000000000000000 3', output: '333333333333333334', isBoundary: true },
    ],
    hints: [
      'A `double` only has ~15-17 digits of precision, so `ceil(double(10^18)/3)` is WRONG!',
      'Using exact integers, `ceil(a / b) = a / b + (a % b != 0 ? 1 : 0)`.',
      'Why is that safer than `(a + b - 1) / b`?',
      'Because `a + b - 1` can overflow `long long` when `a` is near `10^18`!',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long a, b;
    cin >> a >> b;
    long long ans = (a / b) + (a % b != 0 ? 1 : 0);
    cout << ans << '\\n';
    return 0;
}`,
    intuition: 'Exact integer math avoids both floating-point inaccuracy and addition overflow.',
    pseudocode: '1. Read long long a, b\n2. ans = a / b + (1 if a % b != 0 else 0)\n3. Print ans',
    dryRunMarkdown: '`10 / 3 = 3`, `10 % 3 = 1 != 0 -> 4`.',
  },
  {
    code: 'CPP-117',
    topicSlug: 'operators-and-math',
    subtopicSlug: 'arithmetic-assign',
    title: 'Sum of Digits of a 3-Digit Number',
    statement: 'Given a 3-digit positive integer `n`, compute the sum of its hundreds, tens, and ones digits using only arithmetic operators (no loops or strings).',
    inputFormat: 'A single 3-digit integer `n`.',
    outputFormat: 'Sum of its three digits.',
    constraintsText: '100 <= n <= 999',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['digits', 'arithmetic'],
    sampleTests: [{ input: '348', output: '15' }],
    hiddenTests: [
      { input: '100', output: '1', isBoundary: true },
      { input: '999', output: '27', isBoundary: true },
    ],
    hints: [
      'Ones digit: `n % 10`.',
      'Tens digit: `(n / 10) % 10`.',
      'Hundreds digit: `n / 100`.',
      'Add all three digits and output the sum.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    int n;
    cin >> n;
    cout << (n / 100) + ((n / 10) % 10) + (n % 10) << '\\n';
    return 0;
}`,
    intuition: 'Base-10 positional extraction generalizes directly into digit loops in Stage 3.',
    pseudocode: '1. d1 = n / 100\n2. d2 = (n / 10) % 10\n3. d3 = n % 10\n4. Print d1 + d2 + d3',
    dryRunMarkdown: '`348 -> 3 + 4 + 8 = 15`.',
  },
  {
    code: 'CPP-118',
    topicSlug: 'operators-and-math',
    subtopicSlug: 'arithmetic-assign',
    title: 'Increment Trace Prediction',
    statement: 'Given an integer `x`, compute the exact value of `a + b` after running: `int a = x++; int b = ++x;`.',
    inputFormat: 'A single integer `x`.',
    outputFormat: 'Print `<final_x> <a_plus_b>`.',
    constraintsText: '-10^8 <= x <= 10^8',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['increment', 'operators'],
    sampleTests: [{ input: '5', output: '7 12' }],
    hiddenTests: [
      { input: '0', output: '2 2', isBoundary: true },
      { input: '-3', output: '-1 -4' },
    ],
    hints: [
      '`x++` returns the OLD value of `x`, then increments `x` by 1.',
      '`++x` increments `x` by 1 FIRST, then returns the NEW value.',
      'Start with `x = 5`: `a = 5` (now `x=6`), `b = 7` (now `x=7`).',
      'So `a + b = 5 + 7 = 12`, and final `x` is `7`.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long x;
    cin >> x;
    long long a = x++;
    long long b = ++x;
    cout << x << ' ' << (a + b) << '\\n';
    return 0;
}`,
    intuition: 'Always trace side effects step by step; never modify the same variable twice inside one expression.',
    pseudocode: '1. Read x\n2. a = x++; b = ++x\n3. Print x and a + b',
    dryRunMarkdown: '`x=5 -> a=5, x=6 -> b=7, x=7 -> prints 7 12`.',
  },

  // ==================== STAGE 2: CONDITIONALS (if-else-branching) ====================
  {
    code: 'CPP-201',
    topicSlug: 'if-else-branching',
    subtopicSlug: 'basic-if-else',
    title: 'Even or Odd',
    statement: 'Given an integer `n` (possibly negative or zero), print `EVEN` if it is divisible by 2, else print `ODD`.',
    inputFormat: 'A single integer `n`.',
    outputFormat: 'Print `EVEN` or `ODD`.',
    constraintsText: '-10^18 <= n <= 10^18',
    difficultyLevel: 1,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['if-else', 'parity'],
    sampleTests: [
      { input: '4', output: 'EVEN' },
      { input: '-7', output: 'ODD' },
    ],
    hiddenTests: [
      { input: '0', output: 'EVEN', isBoundary: true },
      { input: '-1000000000000000000', output: 'EVEN', isBoundary: true },
    ],
    hints: [
      'A number is even iff its remainder when divided by 2 is 0.',
      'Checking `n % 2 == 0` works correctly for negative numbers too!',
      'Avoid checking `n % 2 == 1` because `-7 % 2` is `-1` in C++.',
      'Print `EVEN` when `n % 2 == 0`, otherwise `ODD`.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long n;
    cin >> n;
    if (n % 2 == 0) cout << "EVEN\\n";
    else cout << "ODD\\n";
    return 0;
}`,
    intuition: 'Prefer `n % 2 == 0` over `n % 2 == 1` so negative integers never surprise you.',
    pseudocode: '1. Read n\n2. If n % 2 == 0 print EVEN else ODD',
    dryRunMarkdown: '`-7 % 2 = -1 != 0 -> ODD`.',
  },
  {
    code: 'CPP-202',
    topicSlug: 'if-else-branching',
    subtopicSlug: 'basic-if-else',
    title: 'Positive, Negative, or Zero',
    statement: 'Classify a given integer `n` as `POSITIVE`, `NEGATIVE`, or `ZERO`.',
    inputFormat: 'A single integer `n`.',
    outputFormat: 'Print `POSITIVE`, `NEGATIVE`, or `ZERO`.',
    constraintsText: '-10^18 <= n <= 10^18',
    difficultyLevel: 1,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['else-if', 'sign'],
    sampleTests: [
      { input: '12', output: 'POSITIVE' },
      { input: '0', output: 'ZERO' },
    ],
    hiddenTests: [
      { input: '-1', output: 'NEGATIVE', isBoundary: true },
      { input: '1', output: 'POSITIVE', isBoundary: true },
    ],
    hints: [
      'There are three mutually exclusive outcomes.',
      'Use `if (n > 0)` ... `else if (n < 0)` ... `else`.',
      'Use `long long` for large constraints.',
      'Check exact uppercase spelling.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long n;
    cin >> n;
    if (n > 0) cout << "POSITIVE\\n";
    else if (n < 0) cout << "NEGATIVE\\n";
    else cout << "ZERO\\n";
    return 0;
}`,
    intuition: 'Clean three-way partitioning handles zero explicitly.',
    pseudocode: 'if n>0 POSITIVE else if n<0 NEGATIVE else ZERO',
    dryRunMarkdown: '`0` fails both `> 0` and `< 0`, falling into `else`.',
  },
  {
    code: 'CPP-203',
    topicSlug: 'if-else-branching',
    subtopicSlug: 'else-if-nested',
    title: 'Largest of Three Numbers',
    statement: 'Given three integers `a`, `b`, `c`, print the largest among them.',
    inputFormat: 'Three space-separated integers.',
    outputFormat: 'Print the maximum integer.',
    constraintsText: '-10^18 <= a, b, c <= 10^18',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['conditionals', 'max'],
    sampleTests: [{ input: '14 9 27', output: '27' }],
    hiddenTests: [
      { input: '-5 -2 -10', output: '-2', isBoundary: true },
      { input: '7 7 7', output: '7', isBoundary: true },
      { input: '10 10 3', output: '10' },
    ],
    hints: [
      'Watch out for ties! Use `>=` instead of `>` when comparing.',
      'Even simpler: initialize `ans = a;`, then update `if (b > ans) ans = b; if (c > ans) ans = c;`.',
      'This pattern extends cleanly to arrays in Stage 5!',
      'Use `long long` for constraints.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long a, b, c;
    cin >> a >> b >> c;
    long long mx = a;
    if (b > mx) mx = b;
    if (c > mx) mx = c;
    cout << mx << '\\n';
    return 0;
}`,
    intuition: 'Running-maximum updates handle ties and negative inputs effortlessly.',
    pseudocode: 'mx = a; if b>mx mx=b; if c>mx mx=c; print mx',
    dryRunMarkdown: '`a=-5, b=-2, c=-10 -> mx=-5 -> mx=-2 -> prints -2`.',
  },
  {
    code: 'CPP-204',
    topicSlug: 'if-else-branching',
    subtopicSlug: 'else-if-nested',
    title: 'Leap Year Validator',
    statement: 'Given a year `Y`, print `LEAP` if it is a Gregorian leap year, otherwise print `COMMON`.',
    inputFormat: 'A positive integer year `Y`.',
    outputFormat: 'Print `LEAP` or `COMMON`.',
    constraintsText: '1 <= Y <= 10^9',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['boolean-logic', 'calendar'],
    sampleTests: [
      { input: '2024', output: 'LEAP' },
      { input: '1900', output: 'COMMON' },
      { input: '2000', output: 'LEAP' },
    ],
    hiddenTests: [
      { input: '2023', output: 'COMMON', isBoundary: true },
      { input: '2400', output: 'LEAP', isBoundary: true },
      { input: '2100', output: 'COMMON' },
    ],
    hints: [
      'Divisible by 4 is NOT the complete rule!',
      'Century years (divisible by 100) are NOT leap years...',
      '...EXCEPT years divisible by 400 ARE leap years!',
      'Combine: `(y % 400 == 0) || (y % 4 == 0 && y % 100 != 0)`.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long y;
    cin >> y;
    if ((y % 400 == 0) || (y % 4 == 0 && y % 100 != 0)) cout << "LEAP\\n";
    else cout << "COMMON\\n";
    return 0;
}`,
    intuition: 'Parenthesize compound `&&` and `||` rules explicitly so intent is crystal clear.',
    pseudocode: 'if (y%400==0) OR (y%4==0 AND y%100!=0) LEAP else COMMON',
    dryRunMarkdown: '`1900`: `%400 != 0`, `%100 == 0 -> COMMON`. `2000`: `%400 == 0 -> LEAP`.',
  },
  {
    code: 'CPP-205',
    topicSlug: 'if-else-branching',
    subtopicSlug: 'else-if-nested',
    title: 'Student Grade Calculator',
    statement: 'Given marks `m` out of 100, output `INVALID` if outside `[0, 100]`, otherwise: `A` (90–100), `B` (80–89), `C` (70–79), `D` (60–69), `F` (0–59).',
    inputFormat: 'A single integer `m`.',
    outputFormat: 'Print the grade letter or `INVALID`.',
    constraintsText: '-100 <= m <= 200',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['else-if-ladder', 'validation'],
    sampleTests: [
      { input: '85', output: 'B' },
      { input: '105', output: 'INVALID' },
    ],
    hiddenTests: [
      { input: '90', output: 'A', isBoundary: true },
      { input: '60', output: 'D', isBoundary: true },
      { input: '59', output: 'F', isBoundary: true },
      { input: '-1', output: 'INVALID', isBoundary: true },
    ],
    hints: [
      'Validate invalid inputs first: `m < 0 || m > 100`.',
      'Then check thresholds in strictly descending order.',
      'Because earlier `if` blocks already caught higher scores, `else if (m >= 80)` automatically means `80..89`.',
      'Everything remaining goes to `else` (`F`).',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    int m;
    cin >> m;
    if (m < 0 || m > 100) cout << "INVALID\\n";
    else if (m >= 90) cout << "A\\n";
    else if (m >= 80) cout << "B\\n";
    else if (m >= 70) cout << "C\\n";
    else if (m >= 60) cout << "D\\n";
    else cout << "F\\n";
    return 0;
}`,
    intuition: 'Always guard invalid domains before walking an ordered `else-if` ladder.',
    pseudocode: 'validate [0,100] -> >=90 A -> >=80 B -> >=70 C -> >=60 D -> F',
    dryRunMarkdown: '`m=90` hits the `>=90` branch -> `A`.',
  },
  {
    code: 'CPP-206',
    topicSlug: 'if-else-branching',
    subtopicSlug: 'else-if-nested',
    title: 'Triangle Classifier',
    statement: 'Given three integer side lengths `a`, `b`, `c`, print `INVALID` if they cannot form a non-degenerate triangle; otherwise print `EQUILATERAL`, `ISOSCELES`, or `SCALENE`.',
    inputFormat: 'Three integers `a`, `b`, `c`.',
    outputFormat: 'One of `INVALID`, `EQUILATERAL`, `ISOSCELES`, `SCALENE`.',
    constraintsText: '-10^9 <= a, b, c <= 10^9',
    difficultyLevel: 3,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['geometry', 'nested-if', 'edge-cases'],
    sampleTests: [
      { input: '3 4 5', output: 'SCALENE' },
      { input: '1 2 3', output: 'INVALID' },
    ],
    hiddenTests: [
      { input: '5 5 5', output: 'EQUILATERAL', isBoundary: true },
      { input: '5 5 8', output: 'ISOSCELES' },
      { input: '0 4 4', output: 'INVALID', isBoundary: true },
    ],
    hints: [
      'First check all sides are strictly positive (`a > 0 && b > 0 && c > 0`).',
      'Triangle inequality: sum of ANY two sides must be strictly greater than the third (use `long long`!).',
      'Check `EQUILATERAL` (`a == b && b == c`) BEFORE `ISOSCELES`.',
      'Otherwise `a == b || b == c || a == c` is `ISOSCELES`, else `SCALENE`.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long a, b, c;
    cin >> a >> b >> c;
    if (a <= 0 || b <= 0 || c <= 0 || a + b <= c || a + c <= b || b + c <= a) {
        cout << "INVALID\\n";
    } else if (a == b && b == c) {
        cout << "EQUILATERAL\\n";
    } else if (a == b || b == c || a == c) {
        cout << "ISOSCELES\\n";
    } else {
        cout << "SCALENE\\n";
    }
    return 0;
}`,
    intuition: 'Specific cases (degenerate check, equilateral) must precede broader cases (isosceles).',
    pseudocode: '1. Check positive & triangle inequality\n2. All equal -> EQUILATERAL\n3. Any two equal -> ISOSCELES\n4. Else SCALENE',
    dryRunMarkdown: '`1+2 <= 3` fails strict inequality -> `INVALID`.',
  },
  {
    code: 'CPP-207',
    topicSlug: 'if-else-branching',
    subtopicSlug: 'else-if-nested',
    title: 'Cartesian Quadrant Finder',
    statement: 'Given coordinates `(x, y)`, output `ORIGIN`, `X_AXIS`, `Y_AXIS`, or quadrant `Q1`, `Q2`, `Q3`, `Q4`.',
    inputFormat: 'Two integers `x` and `y`.',
    outputFormat: 'Exact label among `ORIGIN`, `X_AXIS`, `Y_AXIS`, `Q1`, `Q2`, `Q3`, `Q4`.',
    constraintsText: '-10^9 <= x, y <= 10^9',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['geometry', 'conditionals'],
    sampleTests: [
      { input: '-3 4', output: 'Q2' },
      { input: '0 5', output: 'Y_AXIS' },
    ],
    hiddenTests: [
      { input: '0 0', output: 'ORIGIN', isBoundary: true },
      { input: '7 0', output: 'X_AXIS', isBoundary: true },
      { input: '-4 -9', output: 'Q3' },
      { input: '5 -2', output: 'Q4' },
    ],
    hints: [
      'Check `x == 0 && y == 0` first for `ORIGIN`.',
      'Then check `y == 0` (`X_AXIS`) and `x == 0` (`Y_AXIS`).',
      'Once both are non-zero, check signs of `x` and `y`.',
      'Q1:(+,+), Q2:(-,+), Q3:(-,-), Q4:(+,-).',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long x, y;
    cin >> x >> y;
    if (x == 0 && y == 0) cout << "ORIGIN\\n";
    else if (y == 0) cout << "X_AXIS\\n";
    else if (x == 0) cout << "Y_AXIS\\n";
    else if (x > 0 && y > 0) cout << "Q1\\n";
    else if (x < 0 && y > 0) cout << "Q2\\n";
    else if (x < 0 && y < 0) cout << "Q3\\n";
    else cout << "Q4\\n";
    return 0;
}`,
    intuition: 'Handling boundary axes first keeps quadrant checks clean.',
    pseudocode: 'Origin -> X_AXIS -> Y_AXIS -> Q1/Q2/Q3/Q4',
    dryRunMarkdown: '`x=0, y=5`: not origin, `y!=0`, `x==0 -> Y_AXIS`.',
  },
  {
    code: 'CPP-208',
    topicSlug: 'if-else-branching',
    subtopicSlug: 'else-if-nested',
    title: 'Vowel or Consonant Checker',
    statement: 'Given a single character `c`, print `NOT_LETTER` if it is not an English letter, `VOWEL` if it is a/e/i/o/u (case-insensitive), else `CONSONANT`.',
    inputFormat: 'A single non-whitespace character `c`.',
    outputFormat: 'Print `VOWEL`, `CONSONANT`, or `NOT_LETTER`.',
    constraintsText: 'Printable ASCII character.',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['char', 'cctype', 'conditionals'],
    sampleTests: [
      { input: 'E', output: 'VOWEL' },
      { input: '7', output: 'NOT_LETTER' },
    ],
    hiddenTests: [
      { input: 'z', output: 'CONSONANT', isBoundary: true },
      { input: 'u', output: 'VOWEL' },
      { input: '@', output: 'NOT_LETTER', isBoundary: true },
    ],
    hints: [
      'Use `isalpha` and `tolower` from `<cctype>` (cast to `unsigned char`).',
      'Guard `!isalpha(uc)` first -> `NOT_LETTER`.',
      'Lowercase once so you only check 5 vowels instead of 10!',
      'If `lc` matches `a/e/i/o/u` print `VOWEL`, else `CONSONANT`.',
    ],
    solution: `#include <iostream>
#include <cctype>
using namespace std;
int main() {
    char c;
    cin >> c;
    unsigned char uc = static_cast<unsigned char>(c);
    if (!isalpha(uc)) {
        cout << "NOT_LETTER\\n";
    } else {
        char lc = static_cast<char>(tolower(uc));
        if (lc == 'a' || lc == 'e' || lc == 'i' || lc == 'o' || lc == 'u')
            cout << "VOWEL\\n";
        else
            cout << "CONSONANT\\n";
    }
    return 0;
}`,
    intuition: 'Normalizing case simplifies branching logic and reduces bug surface.',
    pseudocode: 'if !letter NOT_LETTER -> lowercase -> check a,e,i,o,u',
    dryRunMarkdown: '`\'E\' -> \'e\' -> VOWEL`.',
  },

  // ==================== STAGE 2: SWITCH & TERNARY (switch-and-ternary) ====================
  {
    code: 'CPP-209',
    topicSlug: 'switch-and-ternary',
    subtopicSlug: 'switch-stmt',
    title: 'Simple Switch Calculator',
    statement: 'Read `a op b` (two integers and an operator `+`, `-`, `*`, `/`, `%`). Print the integer result, or `DIV_ZERO` if dividing/modulo by 0, or `INVALID_OP` for any other operator.',
    inputFormat: 'Two integers `a`, `b` and a char `op` in order `a op b`.',
    outputFormat: 'Integer result, `DIV_ZERO`, or `INVALID_OP`.',
    constraintsText: '-10^9 <= a, b <= 10^9',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['switch', 'calculator', 'guards'],
    sampleTests: [
      { input: '12 + 8', output: '20' },
      { input: '9 / 0', output: 'DIV_ZERO' },
    ],
    hiddenTests: [
      { input: '10 % 0', output: 'DIV_ZERO', isBoundary: true },
      { input: '4 ^ 2', output: 'INVALID_OP', isBoundary: true },
      { input: '1000000000 * 5', output: '5000000000' },
    ],
    hints: [
      'Read in exact order: `cin >> a >> op >> b;`.',
      'Use `switch (op)` with `break;` at the end of every case.',
      'Check `b == 0` inside both `case \'/\':` and `case \'%\':`!',
      'Handle unknown operators in `default:`.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long a, b;
    char op;
    cin >> a >> op >> b;
    switch (op) {
        case '+': cout << (a + b) << '\\n'; break;
        case '-': cout << (a - b) << '\\n'; break;
        case '*': cout << (a * b) << '\\n'; break;
        case '/':
            if (b == 0) cout << "DIV_ZERO\\n";
            else cout << (a / b) << '\\n';
            break;
        case '%':
            if (b == 0) cout << "DIV_ZERO\\n";
            else cout << (a % b) << '\\n';
            break;
        default: cout << "INVALID_OP\\n";
    }
    return 0;
}`,
    intuition: 'Switch cleanly models exact discrete command dispatch.',
    pseudocode: 'switch op: +,-,*,/ (check b==0), % (check b==0), default INVALID_OP',
    dryRunMarkdown: '`9 / 0` enters `case \'/\'`, catches `b == 0`, prints `DIV_ZERO`.',
  },
  {
    code: 'CPP-210',
    topicSlug: 'switch-and-ternary',
    subtopicSlug: 'switch-stmt',
    title: 'Days in a Month',
    statement: 'Given a month number `m` (1–12) and year `y`, print the number of days in that month (accounting for leap years in February). Print `-1` if `m` is invalid.',
    inputFormat: 'Two integers `m` and `y`.',
    outputFormat: 'Number of days (`28`, `29`, `30`, `31`) or `-1`.',
    constraintsText: '-5 <= m <= 20, 1 <= y <= 10^9',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['switch', 'fallthrough', 'calendar'],
    sampleTests: [
      { input: '2 2024', output: '29' },
      { input: '4 2023', output: '30' },
    ],
    hiddenTests: [
      { input: '2 1900', output: '28', isBoundary: true },
      { input: '13 2024', output: '-1', isBoundary: true },
      { input: '12 2025', output: '31' },
    ],
    hints: [
      'Intentional switch fall-through groups months sharing 31 days or 30 days!',
      'Months 1,3,5,7,8,10,12 -> 31 days. Months 4,6,9,11 -> 30 days.',
      'Month 2 checks the Gregorian leap year formula.',
      'Default branch outputs `-1`.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    int m;
    long long y;
    cin >> m >> y;
    switch (m) {
        case 1: case 3: case 5: case 7: case 8: case 10: case 12:
            cout << 31 << '\\n'; break;
        case 4: case 6: case 9: case 11:
            cout << 30 << '\\n'; break;
        case 2: {
            bool leap = (y % 400 == 0) || (y % 4 == 0 && y % 100 != 0);
            cout << (leap ? 29 : 28) << '\\n';
            break;
        }
        default:
            cout << -1 << '\\n';
    }
    return 0;
}`,
    intuition: 'Grouped switch cases remove redundant branching cleanly.',
    pseudocode: 'switch m: 31-day group, 30-day group, Feb leap check, default -1',
    dryRunMarkdown: '`m=2, y=1900`: `leap=false -> 28`.',
  },
  {
    code: 'CPP-211',
    topicSlug: 'switch-and-ternary',
    subtopicSlug: 'ternary-rules',
    title: 'Absolute Value via Ternary',
    statement: 'Print the absolute value of an integer `n` using the conditional (ternary) operator `?:`.',
    inputFormat: 'A single integer `n`.',
    outputFormat: 'Non-negative magnitude of `n`.',
    constraintsText: '-10^18 <= n <= 10^18',
    difficultyLevel: 1,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['ternary', 'math'],
    sampleTests: [
      { input: '-42', output: '42' },
      { input: '19', output: '19' },
    ],
    hiddenTests: [
      { input: '0', output: '0', isBoundary: true },
      { input: '-1000000000000000000', output: '1000000000000000000', isBoundary: true },
    ],
    hints: [
      'Ternary syntax: `condition ? value_if_true : value_if_false`.',
      'If `n < 0`, return `-n`, otherwise return `n`.',
      'Use `long long` for large constraints.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long n;
    cin >> n;
    cout << (n < 0 ? -n : n) << '\\n';
    return 0;
}`,
    intuition: 'Ternary is ideal for concise, readable two-way value expressions.',
    pseudocode: 'print (n < 0 ? -n : n)',
    dryRunMarkdown: '`n=-42 -> -(-42) = 42`.',
  },
  {
    code: 'CPP-212',
    topicSlug: 'switch-and-ternary',
    subtopicSlug: 'ternary-rules',
    title: 'Tiered Electricity Bill',
    statement: 'Compute a tiered electricity bill for `u` units: first 100 units cost 5/unit, next 100 units (101–200) cost 7/unit, and any units above 200 cost 10/unit. If `u < 0`, print `INVALID`.',
    inputFormat: 'An integer `u` representing units consumed.',
    outputFormat: 'Total bill amount (integer) or `INVALID`.',
    constraintsText: '-100 <= u <= 10^6',
    difficultyLevel: 3,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['real-world', 'slab-billing', 'conditionals'],
    sampleTests: [
      { input: '150', output: '850' },
      { input: '250', output: '1700' },
    ],
    hiddenTests: [
      { input: '0', output: '0', isBoundary: true },
      { input: '100', output: '500', isBoundary: true },
      { input: '200', output: '1200', isBoundary: true },
      { input: '-5', output: 'INVALID', isBoundary: true },
    ],
    hints: [
      'Slab billing charges each slice at its own rate, NOT all units at the top rate!',
      'For `u = 150`: 100 * 5 + 50 * 7 = 850.',
      'For `u = 250`: 100 * 5 + 100 * 7 + 50 * 10 = 1700.',
      'Check `u < 0` first and use `long long`.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long u;
    cin >> u;
    if (u < 0) cout << "INVALID\\n";
    else if (u <= 100) cout << u * 5 << '\\n';
    else if (u <= 200) cout << 100 * 5 + (u - 100) * 7 << '\\n';
    else cout << 100 * 5 + 100 * 7 + (u - 200) * 10 << '\\n';
    return 0;
}`,
    intuition: 'Always verify continuity at slab boundaries (`u=100` gives 500 in both branches!).',
    pseudocode: 'u<=100: 5u; u<=200: 500 + 7(u-100); else: 1200 + 10(u-200)',
    dryRunMarkdown: '`u=250`: `500 + 700 + 500 = 1700`.',
  },
  {
    code: 'CPP-213',
    topicSlug: 'switch-and-ternary',
    subtopicSlug: 'ternary-rules',
    title: 'FizzBuzz Classifier',
    statement: 'Given an integer `n`, print `FizzBuzz` if divisible by both 3 and 5, `Fizz` if divisible only by 3, `Buzz` if divisible only by 5, else print `n`.',
    inputFormat: 'A single integer `n`.',
    outputFormat: 'Exact classification string or `n`.',
    constraintsText: '-10^9 <= n <= 10^9',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['modulo', 'branch-order'],
    sampleTests: [
      { input: '15', output: 'FizzBuzz' },
      { input: '9', output: 'Fizz' },
      { input: '7', output: '7' },
    ],
    hiddenTests: [
      { input: '0', output: 'FizzBuzz', isBoundary: true },
      { input: '-10', output: 'Buzz' },
    ],
    hints: [
      'Check the most specific condition (`% 15 == 0`) FIRST!',
      'If you check `% 3 == 0` first, `15` prints `Fizz` instead of `FizzBuzz`.',
      'Order: 15 -> 3 -> 5 -> number.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long n;
    cin >> n;
    if (n % 15 == 0) cout << "FizzBuzz\\n";
    else if (n % 3 == 0) cout << "Fizz\\n";
    else if (n % 5 == 0) cout << "Buzz\\n";
    else cout << n << '\\n';
    return 0;
}`,
    intuition: 'Combined divisibility checks must always precede individual checks.',
    pseudocode: 'if n%15==0 FizzBuzz else if n%3==0 Fizz else if n%5==0 Buzz else n',
    dryRunMarkdown: '`0 % 15 == 0 -> FizzBuzz`.',
  },

  // ==================== STAGE 3: LOOPS & PATTERNS (loops-and-patterns) ====================
  {
    code: 'CPP-301',
    topicSlug: 'loops-and-patterns',
    subtopicSlug: 'basic-loops',
    title: 'Print Numbers from 1 to N',
    statement: 'Given a positive integer `N`, print all integers from `1` to `N` separated by single spaces.',
    inputFormat: 'A positive integer `N`.',
    outputFormat: 'Integers `1 2 ... N` on one line.',
    constraintsText: '1 <= N <= 10^5',
    difficultyLevel: 1,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['for-loop', 'counting'],
    sampleTests: [{ input: '5', output: '1 2 3 4 5' }],
    hiddenTests: [
      { input: '1', output: '1', isBoundary: true },
      { input: '10', output: '1 2 3 4 5 6 7 8 9 10' },
    ],
    hints: [
      'Initialize a loop counter `i = 1`.',
      'Keep running while `i <= N` and increment `++i`.',
      'Avoid printing a trailing space after `N` (print space when `i > 1`).',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    int n;
    cin >> n;
    for (int i = 1; i <= n; ++i) {
        if (i > 1) cout << ' ';
        cout << i;
    }
    cout << '\\n';
    return 0;
}`,
    intuition: 'Your foundational counting loop — master initialization, bound, and step.',
    pseudocode: 'for i = 1 to n: print i',
    dryRunMarkdown: 'Prints `1`, ` 2`, ` 3`, ` 4`, ` 5`.',
  },
  {
    code: 'CPP-302',
    topicSlug: 'loops-and-patterns',
    subtopicSlug: 'basic-loops',
    title: 'Print Numbers from N to 1',
    statement: 'Given a positive integer `N`, print all integers from `N` down to `1` separated by single spaces.',
    inputFormat: 'A positive integer `N`.',
    outputFormat: 'Integers `N N-1 ... 1` on one line.',
    constraintsText: '1 <= N <= 10^5',
    difficultyLevel: 1,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['for-loop', 'countdown'],
    sampleTests: [{ input: '5', output: '5 4 3 2 1' }],
    hiddenTests: [{ input: '1', output: '1', isBoundary: true }],
    hints: [
      'Start at `i = n` and stop when `i >= 1` becomes false.',
      'Decrement with `--i` on each iteration.',
      'Print space before each number except the first (`i < n`).',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    int n;
    cin >> n;
    for (int i = n; i >= 1; --i) {
        if (i < n) cout << ' ';
        cout << i;
    }
    cout << '\\n';
    return 0;
}`,
    intuition: 'Reverse iteration is critical later for suffix loops and 0/1 Knapsack.',
    pseudocode: 'for i = n down to 1: print i',
    dryRunMarkdown: '`5 4 3 2 1`.',
  },
  {
    code: 'CPP-303',
    topicSlug: 'loops-and-patterns',
    subtopicSlug: 'basic-loops',
    title: 'Print All Even Numbers up to N',
    statement: 'Given an integer `N`, print all even integers from `2` to `N` separated by spaces. If none exist (`N < 2`), print `NONE`.',
    inputFormat: 'An integer `N`.',
    outputFormat: 'Even numbers `2 4 ...` or `NONE`.',
    constraintsText: '0 <= N <= 10^5',
    difficultyLevel: 1,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['loops', 'even', 'step'],
    sampleTests: [{ input: '10', output: '2 4 6 8 10' }],
    hiddenTests: [
      { input: '1', output: 'NONE', isBoundary: true },
      { input: '2', output: '2', isBoundary: true },
      { input: '7', output: '2 4 6' },
    ],
    hints: [
      'Handle `N < 2` explicitly by printing `NONE`.',
      'Step by 2 directly: `for (int i = 2; i <= n; i += 2)`.',
      'That cuts the number of iterations in half!',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    int n;
    cin >> n;
    if (n < 2) {
        cout << "NONE\\n";
        return 0;
    }
    for (int i = 2; i <= n; i += 2) {
        if (i > 2) cout << ' ';
        cout << i;
    }
    cout << '\\n';
    return 0;
}`,
    intuition: 'Choosing the right loop step avoids unnecessary checks inside the loop.',
    pseudocode: 'if n<2 NONE; else for i=2..n step 2 print i',
    dryRunMarkdown: '`n=7 -> 2 4 6`.',
  },
  {
    code: 'CPP-304',
    topicSlug: 'loops-and-patterns',
    subtopicSlug: 'basic-loops',
    title: 'Print All Odd Numbers up to N',
    statement: 'Given a positive integer `N`, print all odd integers from `1` to `N` separated by single spaces.',
    inputFormat: 'A positive integer `N`.',
    outputFormat: 'Odd numbers `1 3 5 ...`.',
    constraintsText: '1 <= N <= 10^5',
    difficultyLevel: 1,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['loops', 'odd'],
    sampleTests: [{ input: '9', output: '1 3 5 7 9' }],
    hiddenTests: [
      { input: '1', output: '1', isBoundary: true },
      { input: '6', output: '1 3 5' },
    ],
    hints: [
      'Start at `i = 1` and increment by `2` each step.',
      'Loop condition `i <= n`.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    int n;
    cin >> n;
    for (int i = 1; i <= n; i += 2) {
        if (i > 1) cout << ' ';
        cout << i;
    }
    cout << '\\n';
    return 0;
}`,
    intuition: 'Even/odd progression builds comfort with arbitrary stride loops.',
    pseudocode: 'for i=1..n step 2 print i',
    dryRunMarkdown: '`n=6 -> 1 3 5`.',
  },
  {
    code: 'CPP-305',
    topicSlug: 'loops-and-patterns',
    subtopicSlug: 'basic-loops',
    title: 'Factorial of N',
    statement: 'Compute `N! = 1 * 2 * ... * N`. Remember `0! = 1`.',
    inputFormat: 'A single integer `N`.',
    outputFormat: 'Exact value of `N!`.',
    constraintsText: '0 <= N <= 20',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['loops', 'factorial', 'long-long'],
    sampleTests: [
      { input: '5', output: '120' },
      { input: '0', output: '1' },
    ],
    hiddenTests: [
      { input: '1', output: '1', isBoundary: true },
      { input: '20', output: '2432902008176640000', isBoundary: true },
    ],
    hints: [
      'Initialize accumulator `fact = 1` (never `0`!).',
      '`20!` is `2.43 * 10^18` — overflows 32-bit `int` at `13!`!',
      'Use `long long fact = 1;`.',
      'Loop `i = 2..N` multiplying `fact *= i`.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    int n;
    cin >> n;
    long long fact = 1;
    for (int i = 2; i <= n; ++i) fact *= i;
    cout << fact << '\\n';
    return 0;
}`,
    intuition: 'Multiplicative identity is `1`, so `0!` naturally evaluates to `1`.',
    pseudocode: 'fact = 1; for i=2..n fact *= i; print fact',
    dryRunMarkdown: '`n=5 -> 1*2*3*4*5 = 120`.',
  },
  {
    code: 'CPP-306',
    topicSlug: 'loops-and-patterns',
    subtopicSlug: 'basic-loops',
    title: 'Sum of N Given Numbers',
    statement: 'Read `N`, then read `N` integers and output their sum.',
    inputFormat: 'Line 1: `N`. Line 2: `N` integers.',
    outputFormat: 'Single integer sum.',
    constraintsText: '0 <= N <= 10^5, |a[i]| <= 10^9',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['accumulator', 'loops'],
    sampleTests: [{ input: '5\n1 2 3 4 5', output: '15' }],
    hiddenTests: [
      { input: '0', output: '0', isBoundary: true },
      { input: '3\n1000000000 1000000000 1000000000', output: '3000000000', isBoundary: true },
    ],
    hints: [
      'Initialize `long long sum = 0;`.',
      'Loop `N` times reading each value directly without needing an array.',
      'Add each read value into `sum`.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    if (!(cin >> n)) return 0;
    long long sum = 0, x;
    for (int i = 0; i < n; ++i) {
        cin >> x;
        sum += x;
    }
    cout << sum << '\\n';
    return 0;
}`,
    intuition: 'Streaming aggregation needs only O(1) memory.',
    pseudocode: 'sum = 0; repeat N times: read x, sum += x; print sum',
    dryRunMarkdown: 'Three `10^9` values sum to `3 * 10^9`, requiring `long long`.',
  },
  {
    code: 'CPP-307',
    topicSlug: 'loops-and-patterns',
    subtopicSlug: 'patterns',
    title: 'Right-Angled Star Triangle',
    statement: 'Given `N`, print a right-angled triangle of `*` with `N` rows, where row `i` contains `i` stars.',
    inputFormat: 'A positive integer `N`.',
    outputFormat: '`N` lines of stars.',
    constraintsText: '1 <= N <= 50',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(N^2)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['nested-loops', 'patterns'],
    sampleTests: [{ input: '4', output: '*\n**\n***\n****' }],
    hiddenTests: [{ input: '1', output: '*', isBoundary: true }],
    hints: [
      'Use an outer loop for rows `i = 1..N`.',
      'Use an inner loop printing `*` exactly `i` times.',
      'Print `\\n` after the inner loop ends.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    int n;
    cin >> n;
    for (int i = 1; i <= n; ++i) {
        for (int j = 1; j <= i; ++j) cout << '*';
        cout << '\\n';
    }
    return 0;
}`,
    intuition: 'Relate inner-loop count directly to outer-loop row index `i`.',
    pseudocode: 'for i=1..n: print i stars, newline',
    dryRunMarkdown: 'Rows print 1, 2, 3, 4 stars.',
  },
  {
    code: 'CPP-308',
    topicSlug: 'loops-and-patterns',
    subtopicSlug: 'patterns',
    title: 'Centered Star Pyramid',
    statement: 'Given `N`, print a centered pyramid of `N` rows. Row `i` (1-indexed) has `N - i` leading spaces followed by `2*i - 1` stars.',
    inputFormat: 'A positive integer `N`.',
    outputFormat: '`N` lines forming a centered pyramid.',
    constraintsText: '1 <= N <= 40',
    difficultyLevel: 3,
    expectedTimeComplexity: 'O(N^2)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['nested-loops', 'patterns', 'symmetry'],
    sampleTests: [{ input: '3', output: '  *\n ***\n*****' }],
    hiddenTests: [{ input: '1', output: '*', isBoundary: true }],
    hints: [
      'Break each row into two sequential inner loops: spaces, then stars.',
      'Leading spaces on row `i`: `n - i`.',
      'Stars on row `i`: `2 * i - 1`.',
      'Do NOT print trailing spaces after the stars.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    int n;
    cin >> n;
    for (int i = 1; i <= n; ++i) {
        for (int s = 0; s < n - i; ++s) cout << ' ';
        for (int k = 0; k < 2 * i - 1; ++k) cout << '*';
        cout << '\\n';
    }
    return 0;
}`,
    intuition: 'Every symmetric pattern is just a formula mapping row index to spaces + symbols.',
    pseudocode: 'for i=1..n: print (n-i) spaces, print (2i-1) stars, newline',
    dryRunMarkdown: '`n=3`: row1=`  *`, row2=` ***`, row3=`*****`.',
  },
  {
    code: 'CPP-309',
    topicSlug: 'loops-and-patterns',
    subtopicSlug: 'patterns',
    title: 'Hollow Square Frame',
    statement: 'Given `N`, print an `N x N` square border made of `*`, with spaces inside.',
    inputFormat: 'A positive integer `N`.',
    outputFormat: '`N` lines of length `N`.',
    constraintsText: '1 <= N <= 40',
    difficultyLevel: 3,
    expectedTimeComplexity: 'O(N^2)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['nested-loops', 'patterns', 'conditions'],
    sampleTests: [{ input: '4', output: '****\n*  *\n*  *\n****' }],
    hiddenTests: [
      { input: '1', output: '*', isBoundary: true },
      { input: '2', output: '**\n**', isBoundary: true },
    ],
    hints: [
      'Cell `(i, j)` lies on the border iff `i == 0 || i == n-1 || j == 0 || j == n-1`.',
      'Print `*` for border cells and a space ` ` otherwise.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    int n;
    cin >> n;
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < n; ++j) {
            if (i == 0 || i == n - 1 || j == 0 || j == n - 1) cout << '*';
            else cout << ' ';
        }
        cout << '\\n';
    }
    return 0;
}`,
    intuition: 'Combine nested loops with boundary predicates.',
    pseudocode: 'for i,j in 0..n-1: print * if on border else space',
    dryRunMarkdown: 'Only interior cells `(1,1),(1,2),(2,1),(2,2)` print spaces for `n=4`.',
  },
  {
    code: 'CPP-310',
    topicSlug: 'loops-and-patterns',
    subtopicSlug: 'patterns',
    title: 'Floyd Number Triangle',
    statement: 'Given `N`, print `N` rows of consecutive integers starting from `1`. Row `i` contains `i` space-separated numbers.',
    inputFormat: 'A positive integer `N`.',
    outputFormat: '`N` lines forming Floyd’s triangle.',
    constraintsText: '1 <= N <= 30',
    difficultyLevel: 3,
    expectedTimeComplexity: 'O(N^2)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['patterns', 'stateful-loops'],
    sampleTests: [{ input: '4', output: '1\n2 3\n4 5 6\n7 8 9 10' }],
    hiddenTests: [{ input: '1', output: '1', isBoundary: true }],
    hints: [
      'Keep a counter `cur = 1` declared OUTSIDE both loops.',
      'Print `cur++` inside the inner loop.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    int n;
    cin >> n;
    int cur = 1;
    for (int i = 1; i <= n; ++i) {
        for (int j = 1; j <= i; ++j) {
            if (j > 1) cout << ' ';
            cout << cur++;
        }
        cout << '\\n';
    }
    return 0;
}`,
    intuition: 'Outer-scoped state persists across loop rows.',
    pseudocode: 'cur=1; for i=1..n: for j=1..i: print cur++',
    dryRunMarkdown: 'Rows: `1`, `2 3`, `4 5 6`, `7 8 9 10`.',
  },

  // ==================== STAGE 3: DIGIT MANIPULATION (digit-manipulation) ====================
  {
    code: 'CPP-311',
    topicSlug: 'digit-manipulation',
    subtopicSlug: 'digits-core',
    title: 'Count Digits of an Integer',
    statement: 'Given an integer `n` (positive, zero, or negative), count how many base-10 digits it contains (ignore any minus sign).',
    inputFormat: 'A single integer `n`.',
    outputFormat: 'Number of digits.',
    constraintsText: '-10^18 <= n <= 10^18',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(log10 |n|)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['digits', 'while-loop'],
    sampleTests: [
      { input: '12345', output: '5' },
      { input: '0', output: '1' },
    ],
    hiddenTests: [
      { input: '-987', output: '3', isBoundary: true },
      { input: '1000000000000000000', output: '19', isBoundary: true },
    ],
    hints: [
      'A `do-while` loop handles `n == 0` gracefully!',
      'Divide `n /= 10` on each iteration and increment `count`.',
      'Dividing a negative number by 10 moves toward 0 in C++, so `while (n != 0)` works for negatives too!',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long n;
    cin >> n;
    int count = 0;
    do {
        count++;
        n /= 10;
    } while (n != 0);
    cout << count << '\\n';
    return 0;
}`,
    intuition: 'Every `do-while` iteration strips one base-10 digit; even `0` executes once -> `1`.',
    pseudocode: 'count=0; do { count++; n/=10 } while n!=0; print count',
    dryRunMarkdown: '`n=0 -> count=1, n=0 -> stops -> 1`.',
  },
  {
    code: 'CPP-312',
    topicSlug: 'digit-manipulation',
    subtopicSlug: 'digits-core',
    title: 'Reverse a Number',
    statement: 'Given a non-negative integer `n`, reverse its decimal digits (leading zeros in the reversed number are dropped naturally).',
    inputFormat: 'A non-negative integer `n`.',
    outputFormat: 'Reversed integer.',
    constraintsText: '0 <= n <= 10^12',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(log10 n)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['digits', 'reverse', 'while-loop'],
    sampleTests: [
      { input: '1234', output: '4321' },
      { input: '1200', output: '21' },
    ],
    hiddenTests: [
      { input: '0', output: '0', isBoundary: true },
      { input: '7', output: '7', isBoundary: true },
    ],
    hints: [
      'Extract the last digit with `n % 10`.',
      'Shift your accumulated answer left by one decimal place: `rev = rev * 10 + digit`.',
      'Use `long long` so large reversed values never overflow.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long n;
    cin >> n;
    long long rev = 0;
    while (n > 0) {
        rev = rev * 10 + (n % 10);
        n /= 10;
    }
    cout << rev << '\\n';
    return 0;
}`,
    intuition: 'Multiplying by 10 shifts existing digits left to make room for the next extracted digit.',
    pseudocode: 'rev=0; while n>0: rev = rev*10 + n%10; n/=10',
    dryRunMarkdown: '`1200 -> 0 -> 0 -> 2 -> 21`.',
  },
  {
    code: 'CPP-313',
    topicSlug: 'digit-manipulation',
    subtopicSlug: 'special-numbers',
    title: 'Palindrome Number Check',
    statement: 'Given an integer `n`, print `YES` if it reads the same forward and backward (negative numbers are NOT palindromes), else `NO`.',
    inputFormat: 'A single integer `n`.',
    outputFormat: 'Print `YES` or `NO`.',
    constraintsText: '-10^12 <= n <= 10^12',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(log10 n)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['palindrome', 'digits'],
    sampleTests: [
      { input: '12321', output: 'YES' },
      { input: '-121', output: 'NO' },
    ],
    hiddenTests: [
      { input: '0', output: 'YES', isBoundary: true },
      { input: '10', output: 'NO', isBoundary: true },
      { input: '1221', output: 'YES' },
    ],
    hints: [
      'Immediately print `NO` for negative inputs.',
      'Save `orig = n` BEFORE reversing `n`!',
      'Compare `rev == orig` after the loop finishes.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long n;
    cin >> n;
    if (n < 0) {
        cout << "NO\\n";
        return 0;
    }
    long long orig = n, rev = 0;
    while (n > 0) {
        rev = rev * 10 + (n % 10);
        n /= 10;
    }
    cout << (rev == orig ? "YES" : "NO") << '\\n';
    return 0;
}`,
    intuition: 'Preserving `orig` prevents comparing against the loop-exhausted `0`.',
    pseudocode: 'if n<0 NO; reverse copy into rev; print YES if rev==orig',
    dryRunMarkdown: '`orig=12321`, `rev=12321 -> YES`.',
  },
  {
    code: 'CPP-314',
    topicSlug: 'digit-manipulation',
    subtopicSlug: 'special-numbers',
    title: 'Armstrong Number Check',
    statement: 'An Armstrong (narcissistic) number of `k` digits equals the sum of its digits each raised to the `k`-th power (e.g., `153 = 1^3 + 5^3 + 3^3`). Print `YES` or `NO`.',
    inputFormat: 'A non-negative integer `n`.',
    outputFormat: 'Print `YES` or `NO`.',
    constraintsText: '0 <= n <= 10^9',
    difficultyLevel: 3,
    expectedTimeComplexity: 'O(k^2)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['armstrong', 'digits', 'integer-power'],
    sampleTests: [
      { input: '153', output: 'YES' },
      { input: '9474', output: 'YES' },
      { input: '123', output: 'NO' },
    ],
    hiddenTests: [
      { input: '0', output: 'YES', isBoundary: true },
      { input: '7', output: 'YES', isBoundary: true },
      { input: '370', output: 'YES' },
      { input: '372', output: 'NO' },
    ],
    hints: [
      'First count the number of digits `k` (remember `0` has 1 digit!).',
      'Then loop over digits again, raising each digit to the `k`-th power using integer multiplication.',
      'Avoid `std::pow` because floating-point rounding can miscalculate `5^3 = 124.9999`!',
      'Compare `sum == orig`.',
    ],
    solution: `#include <iostream>
using namespace std;

long long intPow(long long base, int exp) {
    long long res = 1;
    for (int i = 0; i < exp; ++i) res *= base;
    return res;
}

int main() {
    long long n;
    cin >> n;
    int k = 0;
    long long t = n;
    do { k++; t /= 10; } while (t > 0);
    long long sum = 0;
    t = n;
    do {
        sum += intPow(t % 10, k);
        t /= 10;
    } while (t > 0);
    cout << (sum == n ? "YES" : "NO") << '\\n';
    return 0;
}`,
    intuition: 'Exact integer exponentiation avoids classic `pow()` precision traps.',
    pseudocode: '1. Count digits k\n2. Sum intPow(d, k) over digits\n3. Check sum == n',
    dryRunMarkdown: '`9474` has 4 digits: `9^4+4^4+7^4+4^4 = 6561+256+2401+256 = 9474`.',
  },
  {
    code: 'CPP-315',
    topicSlug: 'digit-manipulation',
    subtopicSlug: 'digits-core',
    title: 'Digital Root (Repeated Digit Sum)',
    statement: 'Given a non-negative integer `n`, repeatedly sum its digits until a single digit remains.',
    inputFormat: 'A non-negative integer `n`.',
    outputFormat: 'Single digit `0..9`.',
    constraintsText: '0 <= n <= 10^18',
    difficultyLevel: 3,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['digits', 'modular-math'],
    sampleTests: [
      { input: '9875', output: '2' },
      { input: '0', output: '0' },
    ],
    hiddenTests: [
      { input: '9', output: '9', isBoundary: true },
      { input: '999999999999999999', output: '9', isBoundary: true },
    ],
    hints: [
      'Simulation works: loop `while (n >= 10)` summing digits.',
      'Number theory shortcut: since `10 ≡ 1 (mod 9)`, a number shares the same remainder mod 9 as its digit sum!',
      'So for `n > 0`, digital root = `1 + (n - 1) % 9`.',
      'For `n == 0`, return `0`.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long n;
    cin >> n;
    if (n == 0) cout << 0 << '\\n';
    else cout << (1 + (n - 1) % 9) << '\\n';
    return 0;
}`,
    bruteForce: {
      title: 'Repeated Loop Reduction',
      summary: 'Keep summing digits while n >= 10.',
      timeComplexity: 'O(log10 n)',
      spaceComplexity: 'O(1)',
    },
    intuition: 'Base-10 congruence mod 9 collapses the entire loop into one O(1) formula.',
    pseudocode: 'if n==0 print 0 else print 1 + (n - 1) % 9',
    dryRunMarkdown: '`9875 -> 29 -> 11 -> 2`. Formula: `1 + 9874 % 9 = 1 + 1 = 2`.',
  },

  // ==================== STAGE 3: NUMBER THEORY (number-theory-basics) ====================
  {
    code: 'CPP-316',
    topicSlug: 'number-theory-basics',
    subtopicSlug: 'primes-divisors',
    title: 'Prime Number Check',
    statement: 'Given an integer `n`, print `PRIME` if `n` is a prime number, else `NOT_PRIME`.',
    inputFormat: 'A single integer `n`.',
    outputFormat: 'Print `PRIME` or `NOT_PRIME`.',
    constraintsText: '-10^6 <= n <= 10^12',
    difficultyLevel: 3,
    expectedTimeComplexity: 'O(sqrt(N))',
    expectedSpaceComplexity: 'O(1)',
    tags: ['primes', 'sqrt-n'],
    sampleTests: [
      { input: '29', output: 'PRIME' },
      { input: '1', output: 'NOT_PRIME' },
    ],
    hiddenTests: [
      { input: '2', output: 'PRIME', isBoundary: true },
      { input: '0', output: 'NOT_PRIME', isBoundary: true },
      { input: '1000000007', output: 'PRIME', isBoundary: true },
      { input: '999966000289', output: 'NOT_PRIME', isBoundary: true },
    ],
    hints: [
      'Numbers `< 2` are never prime!',
      'Handle `n == 2` and even numbers cleanly.',
      'Only test odd divisors `i` while `i * i <= n` (use `long long`!).',
      'Testing up to `n - 1` times out when `n = 10^12`.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long n;
    cin >> n;
    bool isPrime = n >= 2;
    if (n > 2 && n % 2 == 0) isPrime = false;
    for (long long i = 3; isPrime && i * i <= n; i += 2) {
        if (n % i == 0) isPrime = false;
    }
    cout << (isPrime ? "PRIME" : "NOT_PRIME") << '\\n';
    return 0;
}`,
    bruteForce: {
      title: 'Check All Divisors up to N-1',
      summary: 'Loop i from 2 to n-1.',
      timeComplexity: 'O(N)',
      spaceComplexity: 'O(1)',
    },
    intuition: 'If `n = a * b`, the smaller factor cannot exceed `sqrt(n)`.',
    pseudocode: 'if n<2 false; if n>2 && even false; test odd i where i*i<=n',
    dryRunMarkdown: '`1000000007` only requires ~15,811 odd checks.',
  },
  {
    code: 'CPP-317',
    topicSlug: 'number-theory-basics',
    subtopicSlug: 'gcd-lcm',
    title: 'GCD and LCM of Two Numbers',
    statement: 'Given two positive integers `a` and `b`, output `GCD LCM` on one line.',
    inputFormat: 'Two positive integers `a` and `b`.',
    outputFormat: 'Print `<gcd> <lcm>`.',
    constraintsText: '1 <= a, b <= 10^9',
    difficultyLevel: 3,
    expectedTimeComplexity: 'O(log min(a,b))',
    expectedSpaceComplexity: 'O(1)',
    tags: ['euclidean', 'gcd', 'lcm'],
    sampleTests: [{ input: '12 18', output: '6 36' }],
    hiddenTests: [
      { input: '1 1', output: '1 1', isBoundary: true },
      { input: '1000000000 999999999', output: '1 999999999000000000', isBoundary: true },
    ],
    hints: [
      'Implement Euclid’s algorithm: `while (b != 0) { t = a % b; a = b; b = t; }`.',
      'Relationship: `LCM(a, b) = (a / GCD(a, b)) * b`.',
      'Divide FIRST before multiplying to avoid overflowing `long long`!',
    ],
    solution: `#include <iostream>
using namespace std;

long long gcdVal(long long a, long long b) {
    while (b != 0) {
        long long t = a % b;
        a = b;
        b = t;
    }
    return a;
}

int main() {
    long long a, b;
    cin >> a >> b;
    long long g = gcdVal(a, b);
    long long l = (a / g) * b;
    cout << g << ' ' << l << '\\n';
    return 0;
}`,
    intuition: 'Euclidean remainder reduction shrinks values exponentially.',
    pseudocode: 'g = gcd(a, b); l = (a / g) * b; print g, l',
    dryRunMarkdown: '`gcd(12, 18) = 6`, `lcm = (12 / 6) * 18 = 36`.',
  },
  {
    code: 'CPP-318',
    topicSlug: 'number-theory-basics',
    subtopicSlug: 'primes-divisors',
    title: 'Count All Divisors of N',
    statement: 'Given a positive integer `N`, print the total number of positive divisors of `N`.',
    inputFormat: 'A positive integer `N`.',
    outputFormat: 'Count of divisors.',
    constraintsText: '1 <= N <= 10^12',
    difficultyLevel: 3,
    expectedTimeComplexity: 'O(sqrt(N))',
    expectedSpaceComplexity: 'O(1)',
    tags: ['divisors', 'sqrt-n'],
    sampleTests: [
      { input: '12', output: '6' },
      { input: '36', output: '9' },
    ],
    hiddenTests: [
      { input: '1', output: '1', isBoundary: true },
      { input: '1000000007', output: '2', isBoundary: true },
    ],
    hints: [
      'Divisors come in pairs `(i, n / i)`.',
      'Loop `i` while `i * i <= n`.',
      'When `i` divides `n`: add `1` if `i == n / i` (perfect square!), else add `2`.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    long long n;
    cin >> n;
    long long cnt = 0;
    for (long long i = 1; i * i <= n; ++i) {
        if (n % i == 0) {
            if (i * i == n) cnt += 1;
            else cnt += 2;
        }
    }
    cout << cnt << '\\n';
    return 0;
}`,
    intuition: 'Pairing divisors avoids scanning past `sqrt(n)`.',
    pseudocode: 'for i=1..sqrt(n): if n%i==0 cnt += (i*i==n ? 1 : 2)',
    dryRunMarkdown: '`36`: `(1,36),(2,18),(3,12),(4,9),(6,6)` -> `2+2+2+2+1 = 9`.',
  },
  {
    code: 'CPP-319',
    topicSlug: 'number-theory-basics',
    subtopicSlug: 'gcd-lcm',
    title: 'Nth Fibonacci Number',
    statement: 'Print the `N`-th Fibonacci number where `F(0) = 0, F(1) = 1, F(n) = F(n-1) + F(n-2)`.',
    inputFormat: 'An integer `N`.',
    outputFormat: 'Exact value of `F(N)`.',
    constraintsText: '0 <= N <= 90',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['fibonacci', 'iterative'],
    sampleTests: [
      { input: '0', output: '0' },
      { input: '10', output: '55' },
    ],
    hiddenTests: [
      { input: '1', output: '1', isBoundary: true },
      { input: '50', output: '12586269025', isBoundary: true },
    ],
    hints: [
      'Naive recursion takes O(2^N) and hangs on `N = 50`!',
      'Keep only the last two values `a = 0, b = 1` and roll them forward.',
      'Use `long long` (`F(90)` fits comfortably inside signed 64-bit).',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    int n;
    cin >> n;
    if (n == 0) { cout << 0 << '\\n'; return 0; }
    long long a = 0, b = 1;
    for (int i = 2; i <= n; ++i) {
        long long c = a + b;
        a = b;
        b = c;
    }
    cout << b << '\\n';
    return 0;
}`,
    intuition: 'Rolling two variables computes Fibonacci in linear time and O(1) space.',
    pseudocode: 'if n==0 print 0; a=0,b=1; repeat n-1: c=a+b, a=b, b=c; print b',
    dryRunMarkdown: '`0,1,1,2,3,5,8,13,21,34,55`.',
  },
  {
    code: 'CPP-320',
    topicSlug: 'number-theory-basics',
    subtopicSlug: 'primes-divisors',
    title: 'Count Primes up to N (Sieve)',
    statement: 'Given an integer `N`, count how many prime numbers exist in the range `[2, N]`.',
    inputFormat: 'An integer `N`.',
    outputFormat: 'Number of primes `<= N`.',
    constraintsText: '0 <= N <= 10^6',
    difficultyLevel: 4,
    expectedTimeComplexity: 'O(N log log N)',
    expectedSpaceComplexity: 'O(N)',
    tags: ['sieve-of-eratosthenes', 'primes'],
    sampleTests: [
      { input: '10', output: '4' },
      { input: '1', output: '0' },
    ],
    hiddenTests: [
      { input: '2', output: '1', isBoundary: true },
      { input: '100', output: '25' },
      { input: '10000', output: '1229' },
    ],
    hints: [
      'Calling `isPrime(i)` for every number up to `10^6` is too slow for large limits.',
      'Use the Sieve of Eratosthenes: boolean array `isPrime(n+1, true)`.',
      'For each prime `p` with `p * p <= n`, mark multiples starting at `p * p` as `false`!',
      'Count remaining `true` entries from `2` to `n`.',
    ],
    solution: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    int n;
    cin >> n;
    if (n < 2) { cout << 0 << '\\n'; return 0; }
    vector<char> isPrime(n + 1, 1);
    isPrime[0] = isPrime[1] = 0;
    for (int p = 2; 1LL * p * p <= n; ++p) {
        if (isPrime[p]) {
            for (int m = p * p; m <= n; m += p) isPrime[m] = 0;
        }
    }
    int count = 0;
    for (int i = 2; i <= n; ++i) count += isPrime[i];
    cout << count << '\\n';
    return 0;
}`,
    bruteForce: {
      title: 'Trial Division per Number',
      summary: 'Run O(sqrt(i)) primality check for every i in 2..N.',
      timeComplexity: 'O(N sqrt(N))',
      spaceComplexity: 'O(1)',
    },
    intuition: 'Crossing out multiples eliminates composite numbers systematically in near-linear time.',
    pseudocode: 'mark 2..n true; for p where p*p<=n: if prime[p], mark p*p, p*p+p... false; count true',
    dryRunMarkdown: 'For `N=10`: primes are `{2, 3, 5, 7}` -> `4`.',
  },
];
