import type { CompilerDiagnostic } from '../../shared/types.js';

interface PatternRule {
  regex: RegExp;
  plainTitle: string | ((m: RegExpMatchArray) => string);
  explanation: (m: RegExpMatchArray) => string;
  fixHint: (m: RegExpMatchArray) => string;
  wrongExample?: string;
  rightExample?: string;
}

const HEADER_MAP: Record<string, string> = {
  cout: '<iostream>',
  cin: '<iostream>',
  cerr: '<iostream>',
  endl: '<iostream>',
  string: '<string>',
  getline: '<string>',
  stringstream: '<sstream>',
  vector: '<vector>',
  pair: '<utility>',
  swap: '<algorithm>',
  sort: '<algorithm>',
  reverse: '<algorithm>',
  max: '<algorithm>',
  min: '<algorithm>',
  lower_bound: '<algorithm>',
  upper_bound: '<algorithm>',
  unique: '<algorithm>',
  map: '<map>',
  multimap: '<map>',
  unordered_map: '<unordered_map>',
  set: '<set>',
  multiset: '<set>',
  unordered_set: '<unordered_set>',
  stack: '<stack>',
  queue: '<queue>',
  priority_queue: '<queue>',
  deque: '<deque>',
  sqrt: '<cmath>',
  pow: '<cmath>',
  abs: '<cmath>',
  ceil: '<cmath>',
  floor: '<cmath>',
  setprecision: '<iomanip>',
  fixed: '<iomanip>',
  isalpha: '<cctype>',
  isdigit: '<cctype>',
  isalnum: '<cctype>',
  tolower: '<cctype>',
  toupper: '<cctype>',
  INT_MAX: '<climits>',
  INT_MIN: '<climits>',
  LLONG_MAX: '<climits>',
  LLONG_MIN: '<climits>',
  unique_ptr: '<memory>',
  shared_ptr: '<memory>',
  memset: '<cstring>',
};

const TYPO_MAP: Record<string, string> = {
  cuot: 'cout',
  cot: 'cout',
  coud: 'cout',
  out: 'cout',
  cinn: 'cin',
  cn: 'cin',
  edn: 'endl',
  enld: 'endl',
  edl: 'endl',
  retrun: 'return',
  reutrn: 'return',
  rturn: 'return',
  mian: 'main',
  maim: 'main',
  vecotr: 'vector',
  vecter: 'vector',
  strng: 'string',
  srting: 'string',
  lnog: 'long',
  itn: 'int',
  pirntf: 'cout',
  print: 'cout',
  println: 'cout',
  True: 'true',
  False: 'false',
};

const STD_NAMES = new Set(Object.keys(HEADER_MAP));

const DIAGNOSTIC_RULES: PatternRule[] = [
  {
    regex: /expected ['‘’"]?;['‘’"]?\s+before/i,
    plainTitle: 'Missing Semicolon (;)',
    explanation: () =>
      'In C++, every simple statement must end with a semicolon (;). You forgot one at the end of the line RIGHT ABOVE the highlighted line.',
    fixHint: () => 'Look one line above this error and put a `;` at the end of that statement.',
    wrongExample: 'int x = 5\ncout << x;',
    rightExample: 'int x = 5;\ncout << x;',
  },
  {
    regex: /expected ',' or ';' before/i,
    plainTitle: 'Missing Semicolon (;) or Comma (,)',
    explanation: () =>
      'The compiler expected either a comma separating items or a semicolon ending the previous line.',
    fixHint: () => 'Check the end of the line above for a missing `;`, or check multiple variable declarations like `int a, b;`.',
    wrongExample: 'int a = 1\nint b = 2;',
    rightExample: 'int a = 1;\nint b = 2;',
  },
  {
    regex: /'([^']+)' was not declared in this scope/i,
    plainTitle: (m) => {
      const id = m[1];
      if (TYPO_MAP[id]) return `Typo: Did you mean "${TYPO_MAP[id]}"?`;
      if (HEADER_MAP[id]) return `Missing #include ${HEADER_MAP[id]} or "std::"`;
      return `Unknown Name: "${id}"`;
    },
    explanation: (m) => {
      const id = m[1];
      if (TYPO_MAP[id]) {
        return `You wrote \`${id}\`, which C++ doesn't recognize — it looks like a small spelling mistake for \`${TYPO_MAP[id]}\`!`;
      }
      if (HEADER_MAP[id]) {
        return `\`${id}\` is a standard C++ name, but either you forgot \`#include ${HEADER_MAP[id]}\` at the top OR you forgot \`using namespace std;\` (or writing \`std::${id}\`).`;
      }
      return `C++ does not know what \`${id}\` is yet. Either it wasn't created (declared) before this line, it is spelled differently (C++ is case-sensitive: \`Sum\` ≠ \`sum\`), or it belongs to a different \`{ ... }\` block.`;
    },
    fixHint: (m) => {
      const id = m[1];
      if (TYPO_MAP[id]) return `Replace \`${id}\` with \`${TYPO_MAP[id]}\`.`;
      if (HEADER_MAP[id]) return `Add \`#include ${HEADER_MAP[id]}\` at the top of your file (and \`using namespace std;\` or write \`std::${id}\`).`;
      return `Declare \`${id}\` with a type (like \`int ${id} = 0;\`) before using it, and check spelling/CAPITAL letters.`;
    },
    wrongExample: 'cout << total;\nint total = 10;',
    rightExample: 'int total = 10;\ncout << total;',
  },
  {
    regex: /missing terminating " character/i,
    plainTitle: 'Unclosed Double Quote (")',
    explanation: () =>
      'You started a text string with `"` but forgot to close it with another `"` on the same line.',
    fixHint: () => 'Add the missing closing `"` at the end of your text.',
    wrongExample: 'cout << "Hello world;',
    rightExample: 'cout << "Hello world";',
  },
  {
    regex: /stray '\\\d+' in program/i,
    plainTitle: 'Invalid Smart Quote or Hidden Character',
    explanation: () =>
      'Your code contains a non-standard character (usually curly quotes `“ ”` or a smart dash `–` pasted from a document/chat).',
    fixHint: () => 'Retype the quotes as straight keyboard quotes (`"..."` or `\'...\'\`) and dashes as `-`.',
    wrongExample: 'cout << “Hello”;',
    rightExample: 'cout << "Hello";',
  },
  {
    regex: /no match for 'operator<<'/i,
    plainTitle: 'Wrong Arrow Direction or Type with cout <<',
    explanation: () =>
      'You tried to print something using `<<` that C++ does not know how to print, OR you accidentally used `>>` instead of `<<`, OR you forgot `<<` between items.',
    fixHint: () => 'For printing (`cout`), arrows always point LEFT (`<<`). Check that every item is separated by `<<`.',
    wrongExample: 'cout >> a;',
    rightExample: 'cout << a;',
  },
  {
    regex: /no match for 'operator>>'/i,
    plainTitle: 'Wrong Arrow Direction with cin >>',
    explanation: () =>
      'You tried to read input with `cin`, but either the arrows point the wrong way or the right-hand side is not a writable variable (e.g., trying to `cin >> "hello"` or `cin >> endl`).',
    fixHint: () => 'For reading input (`cin`), arrows always point RIGHT (`>>`) into a variable name.',
    wrongExample: 'cin << n;',
    rightExample: 'cin >> n;',
  },
  {
    regex: /expected '\)' before/i,
    plainTitle: 'Missing Closing Parenthesis ")"',
    explanation: () => 'You opened a `(` in a condition, loop, or function call, but forgot its matching `)`.',
    fixHint: () => 'Count opening `(` and closing `)` pairs on this line so they match exactly.',
    wrongExample: 'if (x > 5 {\n    cout << x;\n}',
    rightExample: 'if (x > 5) {\n    cout << x;\n}',
  },
  {
    regex: /expected '\}' at end of input/i,
    plainTitle: 'Missing Closing Curly Brace "}"',
    explanation: () => 'Your file reached the end, but at least one `{` block (like `main()`, a loop, or an `if`) was never closed with `}`.',
    fixHint: () => 'Match every `{` with a closing `}` — usually you are missing one `}` at the very bottom of the program.',
    wrongExample: 'int main() {\n    cout << "Hi";\n    return 0;',
    rightExample: 'int main() {\n    cout << "Hi";\n    return 0;\n}',
  },
  {
    regex: /expected unqualified-id before '\}'/i,
    plainTitle: 'Extra Closing Curly Brace "}"',
    explanation: () => 'You have one too many `}` braces somewhere above this line.',
    fixHint: () => 'Delete the extra `}` or check where an `if`/`for` block closed too early.',
  },
  {
    regex: /expected primary-expression before/i,
    plainTitle: 'Incomplete Expression / Typo in Symbol',
    explanation: () => 'An operator (like `+`, `<<`, `==`, `=`) is missing a value next to it, or there is an extra symbol like `;;` or `cout << ;`.',
    fixHint: () => 'Look right before the highlighted token for a missing variable/number or a stray punctuation mark.',
    wrongExample: 'cout << a + ;',
    rightExample: 'cout << a + b;',
  },
  {
    regex: /expected '::'|\bstd\b.*does not name a type/i,
    plainTitle: 'Namespace or Type Name Issue',
    explanation: () => 'You used a type that C++ doesn’t recognize yet or wrote a bad namespace syntax.',
    fixHint: () => 'Check that you included the right header (e.g., `<string>`, `<vector>`) and spelled the type correctly (`int`, `long long`, `double`, `string`).',
  },
  {
    regex: /invalid operands of types .* to binary 'operator/i,
    plainTitle: 'Cannot Combine These Two Types with That Operator',
    explanation: () => 'You used an operator like `%`, `+`, or `<<` on incompatible types (for example `double % int` — modulo `%` only works on whole integers!).',
    fixHint: () => 'Check the types of both sides. Remember `%` is ONLY for integer types (`int`, `long long`).',
  },
  {
    regex: /no matching function for call to/i,
    plainTitle: 'Wrong Arguments Passed to Function',
    explanation: () => 'The function exists, but you gave it either the wrong NUMBER of inputs or inputs of the wrong TYPE.',
    fixHint: () => 'Double-check the order, count, and types of values inside `(...)`.',
  },
  {
    regex: /invalid conversion from/i,
    plainTitle: 'Type Mismatch (Incompatible Value)',
    explanation: () => 'You tried to put one kind of data into a variable that expects a different kind (e.g., text `"hi"` into an `int`, or an address `int*` into an `int`).',
    fixHint: () => 'Make the variable type match the value (e.g., `string` for text, `int*` for pointers, `double` for decimals).',
  },
  {
    regex: /redefinition of '([^']+)'/i,
    plainTitle: (m) => `Duplicate Name: "${m[1]}" Created Twice`,
    explanation: (m) => `You already declared \`${m[1]}\` earlier in this same block/scope, so C++ won't let you declare it again.`,
    fixHint: () => 'Rename the second one, OR remove the type word if you just meant to update the existing variable.',
    wrongExample: 'int x = 5;\nint x = 10;',
    rightExample: 'int x = 5;\nx = 10;',
  },
  {
    regex: /control reaches end of non-void function/i,
    plainTitle: 'Function Forgot to Return a Value',
    explanation: () => 'Your function promises to return a result (like `int` or `bool`), but there is a path where it finishes without a `return` statement.',
    fixHint: () => 'Add a `return ...;` at the end of every branch (including after your `if/else`).',
  },
  {
    regex: /'::main' must return 'int'/i,
    plainTitle: 'main() Must Return int',
    explanation: () => 'In standard C++, the entry point must always be `int main()`, never `void main()`.',
    fixHint: () => 'Change `void main()` to `int main()` and add `return 0;` at the bottom.',
  },
  {
    regex: /switch quantity not an integer/i,
    plainTitle: 'switch() Only Works on Integers or Characters',
    explanation: () => 'C++ `switch` cannot switch directly on `std::string` or `double`.',
    fixHint: () => 'Use `if / else if / else` for strings or decimals, or switch on `int` / `char`.',
  },
  {
    regex: /comparison between signed and unsigned/i,
    plainTitle: 'Signed vs Unsigned Comparison Warning',
    explanation: () => 'You are comparing a normal `int` (like `i`) with `.size()`, which is unsigned (`size_t`). Usually harmless for small loops, but good to make clean.',
    fixHint: () => 'Write `int n = static_cast<int>(v.size());` and loop `i < n`.',
  },
  {
    regex: /suggest parentheses around assignment used as truth value/i,
    plainTitle: 'Used "=" (Assign) Instead of "==" (Compare)!',
    explanation: () => 'Inside an `if` or `while`, a single `=` CHANGES the variable instead of checking if two things are equal!',
    fixHint: () => 'Change `=` to `==` for equality checks.',
    wrongExample: 'if (x = 5) { ... }',
    rightExample: 'if (x == 5) { ... }',
  },
  {
    regex: /unused variable '([^']+)'/i,
    plainTitle: (m) => `Unused Variable "${m[1]}" (Just a Warning)`,
    explanation: (m) => `You created variable \`${m[1]}\`, but never actually read it. This won't stop compilation, it's just a helpful hint!`,
    fixHint: () => 'Either use it in your calculation/output or delete it to keep your code clean.',
  },
  {
    regex: /division by zero/i,
    plainTitle: 'Division or Modulo by Zero!',
    explanation: () => 'Dividing a number by `0` (or doing `% 0`) is mathematically undefined and crashes programs.',
    fixHint: () => 'Guard every `/` or `%` with `if (b == 0)` before dividing.',
  },
  {
    regex: /undefined reference to 'main'/i,
    plainTitle: 'Missing int main() Function',
    explanation: () => 'Every runnable C++ program must have a function named `int main()` where execution begins.',
    fixHint: () => 'Add `int main() { ... return 0; }` around your program logic.',
  },
  {
    regex: /segmentation fault|SIGSEGV/i,
    plainTitle: 'Crash: Out-of-Bounds Memory Access (SIGSEGV)',
    explanation: () => 'Your program tried to read or write memory it does not own — most commonly accessing `arr[n]` (past the end), dereferencing `nullptr`, or infinite recursion.',
    fixHint: () => 'Check every array index stays between `0` and `n - 1`, and verify recursion always reaches its base case.',
  },
  {
    regex: /floating point exception|SIGFPE/i,
    plainTitle: 'Crash: Division / Modulo by Zero at Runtime',
    explanation: () => 'While running, your code divided or took `%` by `0`.',
    fixHint: () => 'Make sure your divisor variable can never be `0` before computing `/` or `%`.',
  },
];

export function parseCompilerDiagnostics(rawOutput: string, sourceCode?: string): CompilerDiagnostic[] {
  if (!rawOutput.trim()) return [];
  const diagnostics: CompilerDiagnostic[] = [];
  const rawLines = rawOutput.split(/\r?\n/);
  const srcLines = sourceCode ? sourceCode.split(/\r?\n/) : [];

  for (const line of rawLines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const match = trimmed.match(/^(?:.*?:)?(\d+):(?:(\d+):)?\s*(fatal error|error|warning|note):\s*(.+)$/i);
    if (!match) continue;
    const lineNum = Number(match[1]);
    const colNum = match[2] ? Number(match[2]) : null;
    const sevRaw = match[3].toLowerCase();
    const severity: CompilerDiagnostic['severity'] =
      sevRaw.includes('error') ? 'error' : sevRaw === 'warning' ? 'warning' : 'note';
    const message = match[4];

    // Skip verbose gcc "note: candidate:" spam to keep beginner output readable
    if (severity === 'note' && diagnostics.length > 0 && /candidate:|in expansion of macro/i.test(message)) {
      continue;
    }

    const rule = DIAGNOSTIC_RULES.find((r) => r.regex.test(message));
    const regexMatch = rule ? message.match(rule.regex) : null;
    const codeLine =
      lineNum >= 1 && lineNum <= srcLines.length ? srcLines[lineNum - 1].trim() : undefined;

    let plainTitle = severity === 'warning' ? 'Helpful Warning' : 'Syntax / Type Error';
    let explanation = message;
    let fixHint = 'Read the line carefully — check spelling, semicolons (`;`), matching brackets, and variable types.';

    if (rule && regexMatch) {
      plainTitle = typeof rule.plainTitle === 'function' ? rule.plainTitle(regexMatch) : rule.plainTitle;
      explanation = rule.explanation(regexMatch);
      fixHint = rule.fixHint(regexMatch);
    }

    diagnostics.push({
      line: Number.isFinite(lineNum) ? lineNum : null,
      column: colNum !== null && Number.isFinite(colNum) ? colNum : null,
      severity,
      plainTitle,
      codeLine,
      raw: trimmed,
      explanation,
      fixHint,
      wrongExample: rule?.wrongExample,
      rightExample: rule?.rightExample,
    });
    if (diagnostics.length >= 8) break;
  }

  if (diagnostics.length === 0 && rawOutput.trim().length > 0) {
    const fallbackRule = DIAGNOSTIC_RULES.find((r) => r.regex.test(rawOutput));
    const fm = fallbackRule ? rawOutput.match(fallbackRule.regex) : null;
    diagnostics.push({
      line: null,
      column: null,
      severity: 'error',
      plainTitle: fallbackRule && fm
        ? typeof fallbackRule.plainTitle === 'function'
          ? fallbackRule.plainTitle(fm)
          : fallbackRule.plainTitle
        : 'Could Not Compile / Run Your Code',
      raw: rawOutput.slice(0, 600),
      explanation: fallbackRule && fm ? fallbackRule.explanation(fm) : 'Check your code starting from the first error line.',
      fixHint: fallbackRule && fm ? fallbackRule.fixHint(fm) : 'Look for missing semicolons, misspelled names, or missing headers.',
      wrongExample: fallbackRule?.wrongExample,
      rightExample: fallbackRule?.rightExample,
    });
  }

  // Sort real errors before warnings so beginners see the root cause first!
  diagnostics.sort((a, b) => {
    const rank = { error: 0, warning: 1, note: 2 };
    return rank[a.severity] - rank[b.severity];
  });

  return diagnostics;
}

export function explainWrongAnswer(expected: string, actual: string): string {
  const exp = expected.replace(/\r\n/g, '\n').trim();
  const act = actual.replace(/\r\n/g, '\n').trim();
  if (!act && exp) {
    return 'Your program printed nothing! Make sure you actually write the answer using `cout << ...`.';
  }
  if (exp.toLowerCase() === act.toLowerCase() && exp !== act) {
    return `Almost there! The letters match, only UPPERCASE/lowercase differs. Expected "${exp}", you printed "${act}".`;
  }
  if (exp.replace(/\s+/g, '') === act.replace(/\s+/g, '') && exp !== act) {
    return 'Almost there! Your values match, only spacing or line breaks differ. Check spaces and newlines (`\\n`).';
  }
  if (exp.length < 40 && act.length < 40 && /^-?\d+$/.test(exp) && /^-?\d+$/.test(act)) {
    const eNum = Number(exp);
    const aNum = Number(act);
    if (aNum === eNum + 1 || aNum === eNum - 1) {
      return `Off by 1! Expected ${exp}, got ${act}. Check your loop bound (< vs <=) or starting index (0 vs 1).`;
    }
    if (aNum === -eNum) {
      return `Right number, opposite sign! Expected ${exp}, got ${act}. Check subtraction order or negative modulo handling.`;
    }
  }
  return 'Trace the sample input step-by-step on paper and compare each variable against your printed output.';
}

export interface StaticCodeFinding {
  category: 'bug' | 'overflow' | 'edge_case' | 'style' | 'security' | 'complexity';
  message: string;
  suggestion: string;
}

export function analyzeCppStatically(code: string): StaticCodeFinding[] {
  const findings: StaticCodeFinding[] = [];
  const stripped = code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '');

  if (/\bif\s*\(\s*[A-Za-z_]\w*\s*=\s*[^=][^)]*\)/.test(stripped)) {
    findings.push({
      category: 'bug',
      message: 'Possible assignment (`=`) inside an `if` condition instead of equality (`==`).',
      suggestion: 'Double-check whether you meant `==` for comparison.',
    });
  }

  if (/for\s*\([^;]*;\s*\w+\s*<=\s*\w+\.size\(\)/.test(stripped)) {
    findings.push({
      category: 'bug',
      message: 'Loop condition uses `<= v.size()`, which accesses one past the last valid index.',
      suggestion: 'Change `<=` to `<` (valid indices are `0` to `size() - 1`).',
    });
  }

  if (/\bgets\s*\(/.test(stripped)) {
    findings.push({
      category: 'security',
      message: '`gets()` is unsafe and removed from modern C++ standards.',
      suggestion: 'Use `std::getline(std::cin, s)` instead.',
    });
  }

  if (/\bint\s+\w*(sum|ans|prod|fact|res|total)\w*\s*=/.test(stripped) && !/\blong\s+long\b/.test(stripped)) {
    findings.push({
      category: 'overflow',
      message: 'Accumulator variable uses 32-bit `int` (max ~2.14e9), which can overflow on large sums/products.',
      suggestion: 'Consider using `long long` for accumulators, products, factorials, and prefix sums.',
    });
  }

  if (/\bpow\s*\(/.test(stripped)) {
    findings.push({
      category: 'edge_case',
      message: '`std::pow` operates on floating-point `double`, which can lose precision on integer problems.',
      suggestion: 'Use integer multiplication or binary exponentiation for exact integer powers.',
    });
  }

  // Flag missing headers for common std names used without explicit header
  for (const name of STD_NAMES) {
    if (name === 'max' || name === 'min' || name === 'abs' || name === 'string') continue;
    if (new RegExp(`\\b${name}\\b`).test(stripped)) {
      const hdr = HEADER_MAP[name].slice(1, -1);
      if (!new RegExp(`#\\s*include\\s*[<"]${hdr}[>"]`).test(code) && !/bits\/stdc\+\+\.h/.test(code)) {
        findings.push({
          category: 'bug',
          message: `You used \`${name}\`, which needs \`#include <${hdr}>\`.`,
          suggestion: `Add \`#include <${hdr}>\` at the top of your file.`,
        });
        break;
      }
    }
  }

  const nestedLoops = (stripped.match(/\b(for|while)\s*\(/g) || []).length;
  if (nestedLoops >= 3) {
    findings.push({
      category: 'complexity',
      message: `Detected ${nestedLoops} loop constructs; watch out for O(N^2) or O(N^3) time complexity on large constraints.`,
      suggestion: 'Check whether sorting, hashing (`unordered_map`), prefix sums, or two pointers can eliminate a nested loop.',
    });
  }

  return findings;
}
