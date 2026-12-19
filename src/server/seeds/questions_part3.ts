import type { SeedQuestion } from './types.js';

export const QUESTIONS_PART_3: SeedQuestion[] = [
  // ==================== STAGE 6: POINTERS & MEMORY ====================
  {
    code: 'CPP-601',
    topicSlug: 'pointers-and-references',
    subtopicSlug: 'ptr-basics',
    title: 'Pointer Dereference Update',
    statement: 'Read an integer `x` and a delta `d`. Using a pointer `int* p = &x`, update `x` indirectly via `*p += d`, then print the updated value.',
    inputFormat: 'Two integers `x` and `d`.',
    outputFormat: 'Updated value `x + d`.',
    constraintsText: '-10^9 <= x, d <= 10^9',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['pointers', 'address-of', 'dereference'],
    sampleTests: [{ input: '10 7', output: '17' }],
    hiddenTests: [
      { input: '0 -5', output: '-5', isBoundary: true },
      { input: '-100 100', output: '0', isBoundary: true },
    ],
    hints: [
      'Take the address of `x` using `&x`.',
      'Store it in `long long* p = &x;`.',
      'Dereference with `*p` to read or mutate the pointee.',
    ],
    solution: `#include <iostream>
using namespace std;
void addViaPointer(long long* p, long long d) {
    if (p != nullptr) *p += d;
}
int main() {
    long long x, d;
    cin >> x >> d;
    addViaPointer(&x, d);
    cout << x << '\\n';
    return 0;
}`,
    intuition: 'Checking `p != nullptr` before dereferencing is the #1 pointer safety habit.',
    pseudocode: 'if p!=nullptr *p += d; print x',
    dryRunMarkdown: '`p` points to `x`; `*p += 7` changes `x` from `10` to `17`.',
  },
  {
    code: 'CPP-602',
    topicSlug: 'pointers-and-references',
    subtopicSlug: 'ptr-arith',
    title: 'Sum Array Using Pointer Arithmetic',
    statement: 'Read `N` integers into an array and compute their sum strictly by advancing a pointer `p` from `begin` to `end` (no `[]` inside the sum loop).',
    inputFormat: 'Line 1: `N`. Line 2: `N` integers.',
    outputFormat: 'Total sum.',
    constraintsText: '1 <= N <= 10^5, |a[i]| <= 10^9',
    difficultyLevel: 3,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(N)',
    tags: ['pointers', 'pointer-arithmetic'],
    sampleTests: [{ input: '4\n5 10 -3 8', output: '20' }],
    hiddenTests: [{ input: '1\n-42', output: '-42', isBoundary: true }],
    hints: [
      '`data()` gives a raw pointer to the first element of `std::vector`.',
      'Loop `for (const long long* p = a.data(); p < a.data() + n; ++p)`.',
      'Remember `++p` advances by `sizeof(long long)` (8 bytes), not 1 byte!',
    ],
    solution: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    int n; cin >> n;
    vector<long long> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    long long sum = 0;
    const long long* end = a.data() + n;
    for (const long long* p = a.data(); p < end; ++p) sum += *p;
    cout << sum << '\\n';
    return 0;
}`,
    intuition: 'STL iterators generalize the exact `begin` to `end` half-open pointer range.',
    pseudocode: 'for p = begin while p < end: sum += *p; ++p',
    dryRunMarkdown: 'Dereferences `5, 10, -3, 8` -> `20`.',
  },
  {
    code: 'CPP-603',
    topicSlug: 'dynamic-memory-smart-ptrs',
    subtopicSlug: 'smart-ptrs',
    title: 'RAII Dynamic Array with unique_ptr',
    statement: 'Allocate a dynamic array of `N` integers using `std::unique_ptr<long long[]>`, read values, reverse using pointers, and print them cleanly with zero manual `delete[]`.',
    inputFormat: 'Line 1: `N`. Line 2: `N` integers.',
    outputFormat: 'Reversed sequence.',
    constraintsText: '1 <= N <= 10^5',
    difficultyLevel: 4,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(N)',
    tags: ['smart-pointers', 'unique-ptr', 'raii'],
    sampleTests: [{ input: '5\n1 2 3 4 5', output: '5 4 3 2 1' }],
    hiddenTests: [{ input: '1\n99', output: '99', isBoundary: true }],
    hints: [
      'Include `<memory>` for `std::unique_ptr`.',
      'Allocate with `std::unique_ptr<long long[]> arr(new long long[n]);`.',
      'Pass `arr.get()` with `n` to reverse using two pointers `lo` and `hi`.',
      'Memory is automatically released when `arr` leaves scope!',
    ],
    solution: `#include <iostream>
#include <memory>
#include <algorithm>
using namespace std;
int main() {
    int n; cin >> n;
    unique_ptr<long long[]> arr(new long long[n]);
    for (int i = 0; i < n; ++i) cin >> arr[i];
    long long* l = arr.get();
    long long* r = arr.get() + n - 1;
    while (l < r) { swap(*l, *r); ++l; --r; }
    for (int i = 0; i < n; ++i) {
        if (i) cout << ' ';
        cout << arr[i];
    }
    cout << '\\n';
    return 0;
}`,
    intuition: 'RAII smart pointers guarantee exception-safe cleanup without manual `delete[]`.',
    pseudocode: 'unique_ptr<ll[]> arr(new ll[n]); reverse via raw l/r pointers; print',
    dryRunMarkdown: '`unique_ptr` calls `delete[]` automatically on return.',
  },
  {
    code: 'CPP-604',
    topicSlug: 'dynamic-memory-smart-ptrs',
    subtopicSlug: 'heap-raii',
    title: 'Pointer-Based Linked List Sum',
    statement: 'Read `N` integers, insert them into a singly linked list owned by `unique_ptr<Node>`, traverse from head to tail, and output the sum of even-indexed (0-based) nodes.',
    inputFormat: 'Line 1: `N`. Line 2: `N` integers.',
    outputFormat: 'Sum of nodes at indices `0, 2, 4, ...`.',
    constraintsText: '1 <= N <= 10^4',
    difficultyLevel: 4,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(N)',
    tags: ['smart-pointers', 'linked-list', 'heap'],
    sampleTests: [{ input: '5\n10 20 30 40 50', output: '90' }],
    hiddenTests: [{ input: '1\n7', output: '7', isBoundary: true }],
    hints: [
      'Define `struct Node { long long val; unique_ptr<Node> next; Node(long long v): val(v) {} };`.',
      'Keep a non-owning raw pointer `Node* tail` to append in O(1).',
      'Destruct iteratively in a loop if lists can be very deep (avoid recursive destructor overflow!).',
    ],
    solution: `#include <iostream>
#include <memory>
using namespace std;
struct Node {
    long long val;
    unique_ptr<Node> next;
    explicit Node(long long v) : val(v) {}
};
int main() {
    int n; cin >> n;
    unique_ptr<Node> head;
    Node* tail = nullptr;
    for (int i = 0; i < n; ++i) {
        long long x; cin >> x;
        unique_ptr<Node> node(new Node(x));
        if (!head) {
            head = move(node);
            tail = head.get();
        } else {
            tail->next = move(node);
            tail = tail->next.get();
        }
    }
    long long sum = 0;
    int idx = 0;
    for (Node* cur = head.get(); cur != nullptr; cur = cur->next.get(), ++idx) {
        if (idx % 2 == 0) sum += cur->val;
    }
    // Iterative cleanup to avoid deep recursive destruction
    while (head) { head = move(head->next); }
    cout << sum << '\\n';
    return 0;
}`,
    intuition: 'Combine owning `unique_ptr` links with non-owning raw observer pointers for safe O(1) appends.',
    pseudocode: 'append nodes via move; walk even indices; iterative teardown',
    dryRunMarkdown: '`10 + 30 + 50 = 90`.',
  },

  // ==================== STAGE 7: OOP ====================
  {
    code: 'CPP-701',
    topicSlug: 'classes-constructors-encap',
    subtopicSlug: 'class-basics',
    title: 'Encapsulated Bank Account Simulator',
    statement: 'Simulate a `BankAccount` starting with initial balance `B`. Process `Q` operations: `D x` (deposit `x` if `x > 0`), `W x` (withdraw `x` if `0 < x <= balance`). After all ops, print `<final_balance> <rejected_count>`.',
    inputFormat: 'Line 1: `B Q`. Next `Q` lines: `D x` or `W x`.',
    outputFormat: 'Print `<balance> <rejected>`.',
    constraintsText: '0 <= B <= 10^9, 1 <= Q <= 10^4, -10^9 <= x <= 10^9',
    difficultyLevel: 3,
    expectedTimeComplexity: 'O(Q)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['oop', 'encapsulation', 'classes'],
    sampleTests: [{ input: '100 4\nD 50\nW 200\nW 30\nD -10', output: '120 2' }],
    hiddenTests: [
      { input: '0 2\nW 1\nD 25', output: '25 1', isBoundary: true },
      { input: '50 1\nW 50', output: '0 0', isBoundary: true },
    ],
    hints: [
      'Keep `balance_` and `rejected_` strictly `private`.',
      'Expose `deposit(long long)` and `withdraw(long long)` that enforce invariants.',
      'Invalid `D` (`x <= 0`) or overdraft `W` (`x <= 0 || x > balance_`) increments `rejected_`.',
    ],
    solution: `#include <iostream>
using namespace std;
class BankAccount {
    long long balance_;
    int rejected_;
public:
    explicit BankAccount(long long initial) : balance_(initial < 0 ? 0 : initial), rejected_(0) {}
    void deposit(long long amt) {
        if (amt <= 0) { rejected_++; return; }
        balance_ += amt;
    }
    void withdraw(long long amt) {
        if (amt <= 0 || amt > balance_) { rejected_++; return; }
        balance_ -= amt;
    }
    long long balance() const { return balance_; }
    int rejected() const { return rejected_; }
};
int main() {
    long long B; int Q;
    cin >> B >> Q;
    BankAccount acc(B);
    while (Q--) {
        char op; long long x;
        cin >> op >> x;
        if (op == 'D') acc.deposit(x);
        else acc.withdraw(x);
    }
    cout << acc.balance() << ' ' << acc.rejected() << '\\n';
    return 0;
}`,
    intuition: 'Encapsulation guarantees the balance invariant can never be broken from outside the class.',
    pseudocode: 'private balance_, rejected_; validate deposit/withdraw; print both',
    dryRunMarkdown: '`100 +50 -> 150`; `W 200` rejected; `W 30 -> 120`; `D -10` rejected.',
  },
  {
    code: 'CPP-702',
    topicSlug: 'inheritance-poly-ops',
    subtopicSlug: 'inherit-virtual',
    title: 'Polymorphic Shape Area Sum',
    statement: 'Given `N` shapes — either `R w h` (rectangle) or `S a` (square) or `T b h` (right triangle) — store them polymorphically in `vector<unique_ptr<Shape>>` and print the total area to 2 decimal places.',
    inputFormat: 'Line 1: `N`. Next `N` lines describe each shape.',
    outputFormat: 'Total area formatted to 2 decimal places.',
    constraintsText: '1 <= N <= 10^4, dimensions in (0, 10^4].',
    difficultyLevel: 4,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(N)',
    tags: ['oop', 'polymorphism', 'virtual-functions'],
    sampleTests: [{ input: '3\nR 4 5\nS 3\nT 6 4', output: '41.00' }],
    hiddenTests: [{ input: '1\nT 5 3', output: '7.50', isBoundary: true }],
    hints: [
      'Create an abstract base `Shape` with `virtual double area() const = 0;` and `virtual ~Shape() {}`.',
      'Derive `Rect`, `Square`, and `Triangle` overriding `area() const override`.',
      'Store `unique_ptr<Shape>` in a vector to avoid object slicing!',
    ],
    solution: `#include <iostream>
#include <iomanip>
#include <memory>
#include <vector>
using namespace std;
struct Shape {
    virtual double area() const = 0;
    virtual ~Shape() {}
};
struct Rect : Shape {
    double w, h;
    Rect(double w_, double h_) : w(w_), h(h_) {}
    double area() const override { return w * h; }
};
struct Square : Shape {
    double a;
    explicit Square(double a_) : a(a_) {}
    double area() const override { return a * a; }
};
struct Triangle : Shape {
    double b, h;
    Triangle(double b_, double h_) : b(b_), h(h_) {}
    double area() const override { return 0.5 * b * h; }
};
int main() {
    int n; cin >> n;
    vector<unique_ptr<Shape>> shapes;
    for (int i = 0; i < n; ++i) {
        char t; cin >> t;
        if (t == 'R') { double w, h; cin >> w >> h; shapes.push_back(unique_ptr<Shape>(new Rect(w, h))); }
        else if (t == 'S') { double a; cin >> a; shapes.push_back(unique_ptr<Shape>(new Square(a))); }
        else { double b, h; cin >> b >> h; shapes.push_back(unique_ptr<Shape>(new Triangle(b, h))); }
    }
    double total = 0;
    for (const auto& s : shapes) total += s->area();
    cout << fixed << setprecision(2) << total << '\\n';
    return 0;
}`,
    intuition: 'Dynamic dispatch via base pointers prevents slicing and enables open-ended extension.',
    pseudocode: 'abstract Shape; derive Rect/Square/Triangle; sum s->area()',
    dryRunMarkdown: '`20 + 9 + 12 = 41.00`.',
  },
  {
    code: 'CPP-703',
    topicSlug: 'inheritance-poly-ops',
    subtopicSlug: 'op-overload',
    title: 'Complex Number Operator Overloading',
    statement: 'Implement a `Complex` class overloading `+` and `*`. Given two complex numbers `(a, b)` and `(c, d)`, print their sum and product as `r1 i1 r2 i2`.',
    inputFormat: 'Four integers `a b c d`.',
    outputFormat: 'Print `<sum_real> <sum_imag> <prod_real> <prod_imag>`.',
    constraintsText: '-10^6 <= a, b, c, d <= 10^6',
    difficultyLevel: 3,
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['oop', 'operator-overloading'],
    sampleTests: [{ input: '1 2 3 4', output: '4 6 -5 10' }],
    hiddenTests: [{ input: '0 1 0 1', output: '0 2 -1 0', isBoundary: true }],
    hints: [
      '`(a+bi) + (c+di) = (a+c) + (b+d)i`.',
      '`(a+bi) * (c+di) = (ac - bd) + (ad + bc)i`.',
      'Mark `operator+` and `operator*` as `const` methods taking `const Complex&`.',
    ],
    solution: `#include <iostream>
using namespace std;
struct Complex {
    long long re, im;
    Complex(long long r = 0, long long i = 0) : re(r), im(i) {}
    Complex operator+(const Complex& o) const { return Complex(re + o.re, im + o.im); }
    Complex operator*(const Complex& o) const {
        return Complex(re * o.re - im * o.im, re * o.im + im * o.re);
    }
};
int main() {
    long long a, b, c, d;
    cin >> a >> b >> c >> d;
    Complex x(a, b), y(c, d);
    Complex s = x + y, p = x * y;
    cout << s.re << ' ' << s.im << ' ' << p.re << ' ' << p.im << '\\n';
    return 0;
}`,
    intuition: 'Operator overloading makes mathematical user-defined types read like native primitives.',
    pseudocode: 'overload + and * as const methods; evaluate x+y and x*y',
    dryRunMarkdown: '`(1+2i)*(3+4i) = (3-8) + (4+6)i = -5 + 10i`.',
  },

  // ==================== STAGE 8: STL ====================
  {
    code: 'CPP-801',
    topicSlug: 'stl-sequence-containers',
    subtopicSlug: 'stack-queue-deque',
    title: 'Valid Balanced Parentheses',
    statement: 'Given a string consisting of `()`, `{}`, `[]`, print `VALID` if properly balanced and nested, else `INVALID`.',
    inputFormat: 'A single bracket string `s`.',
    outputFormat: 'Print `VALID` or `INVALID`.',
    constraintsText: '1 <= |s| <= 10^5',
    difficultyLevel: 3,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(N)',
    tags: ['stl', 'stack', 'brackets'],
    sampleTests: [
      { input: '{[()]}', output: 'VALID' },
      { input: '([)]', output: 'INVALID' },
    ],
    hiddenTests: [
      { input: ')', output: 'INVALID', isBoundary: true },
      { input: '(((', output: 'INVALID', isBoundary: true },
      { input: '()[]{}', output: 'VALID' },
    ],
    hints: [
      'Push opening brackets onto a `std::stack<char>`.',
      'On a closing bracket, check `st.empty()` FIRST before reading `st.top()`!',
      'At the end, the stack MUST be empty.',
    ],
    solution: `#include <iostream>
#include <stack>
#include <string>
using namespace std;
int main() {
    string s; cin >> s;
    stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '{' || c == '[') st.push(c);
        else {
            if (st.empty()) { cout << "INVALID\\n"; return 0; }
            char t = st.top(); st.pop();
            if ((c == ')' && t != '(') || (c == '}' && t != '{') || (c == ']' && t != '[')) {
                cout << "INVALID\\n"; return 0;
            }
        }
    }
    cout << (st.empty() ? "VALID" : "INVALID") << '\\n';
    return 0;
}`,
    intuition: 'LIFO ordering naturally matches the innermost unclosed opening bracket.',
    pseudocode: 'push openers; on closer verify matching top; ensure empty at end',
    dryRunMarkdown: '`([)]` expects `]` when closing `)` -> `INVALID`.',
  },
  {
    code: 'CPP-802',
    topicSlug: 'stl-associative-algorithms',
    subtopicSlug: 'assoc-heap',
    title: 'Count Distinct Elements (Set)',
    statement: 'Given `N` integers, count how many distinct values appear.',
    inputFormat: 'Line 1: `N`. Line 2: `N` integers.',
    outputFormat: 'Distinct count.',
    constraintsText: '1 <= N <= 2*10^5, |a[i]| <= 10^12',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(N log N)',
    expectedSpaceComplexity: 'O(N)',
    tags: ['stl', 'set', 'sort-unique'],
    sampleTests: [{ input: '6\n2 3 2 2 3 5', output: '3' }],
    hiddenTests: [
      { input: '1\n7', output: '1', isBoundary: true },
      { input: '4\n-1 -1 -1 -1', output: '1', isBoundary: true },
    ],
    hints: [
      '`std::sort` + `std::unique` is even faster and uses less memory than `std::set`!',
      'Or insert into `std::set<long long>` (guaranteed O(N log N), immune to hash collisions).',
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
    sort(a.begin(), a.end());
    a.erase(unique(a.begin(), a.end()), a.end());
    cout << a.size() << '\\n';
    return 0;
}`,
    intuition: '`sort` + `unique` is the idiomatic high-performance C++ deduplication pattern.',
    pseudocode: 'sort(a); erase(unique(a), end); print a.size()',
    dryRunMarkdown: '`[2,3,2,2,3,5]` -> `[2,3,5]` -> `3`.',
  },
  {
    code: 'CPP-803',
    topicSlug: 'stl-associative-algorithms',
    subtopicSlug: 'assoc-heap',
    title: 'Word Frequency Top Lexicographical',
    statement: 'Given `N` words, print each distinct word and its frequency, sorted alphabetically by word.',
    inputFormat: 'Line 1: `N`. Line 2: `N` space-separated words.',
    outputFormat: 'Each line: `<word> <count>`.',
    constraintsText: '1 <= N <= 10^4',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(N log N)',
    expectedSpaceComplexity: 'O(N)',
    tags: ['stl', 'map', 'frequency'],
    sampleTests: [{ input: '5\napple banana apple cherry banana', output: 'apple 2\nbanana 2\ncherry 1' }],
    hiddenTests: [{ input: '1\ncpp', output: 'cpp 1', isBoundary: true }],
    hints: [
      '`std::map<string, int>` automatically keeps keys sorted lexicographically!',
      'Simply do `freq[word]++;` for each word.',
    ],
    solution: `#include <iostream>
#include <map>
#include <string>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n; cin >> n;
    map<string, int> freq;
    for (int i = 0; i < n; ++i) { string w; cin >> w; freq[w]++; }
    for (const auto& kv : freq) cout << kv.first << ' ' << kv.second << '\\n';
    return 0;
}`,
    intuition: 'Ordered maps merge frequency counting and alphabetical sorting automatically.',
    pseudocode: 'read words into map<string,int>; iterate and print',
    dryRunMarkdown: 'Keys print in sorted order: `apple`, `banana`, `cherry`.',
  },
  {
    code: 'CPP-804',
    topicSlug: 'stl-associative-algorithms',
    subtopicSlug: 'assoc-heap',
    title: 'Kth Largest Element via Min-Heap',
    statement: 'Given `N` integers and `K`, output the `K`-th largest element (with duplicates counted).',
    inputFormat: 'Line 1: `N K`. Line 2: `N` integers.',
    outputFormat: 'Single integer: K-th largest.',
    constraintsText: '1 <= K <= N <= 2*10^5',
    difficultyLevel: 4,
    expectedTimeComplexity: 'O(N log K)',
    expectedSpaceComplexity: 'O(K)',
    tags: ['stl', 'priority-queue', 'min-heap'],
    sampleTests: [{ input: '6 2\n3 2 1 5 6 4', output: '5' }],
    hiddenTests: [
      { input: '4 1\n-5 -2 -9 -1', output: '-1', isBoundary: true },
      { input: '4 4\n5 5 5 5', output: '5', isBoundary: true },
    ],
    hints: [
      'Maintain a **min-heap** of size at most `K`: `priority_queue<long long, vector<long long>, greater<long long>>`.',
      'Whenever `pq.size() > K`, pop the smallest element.',
      'After processing all elements, `pq.top()` is the K-th largest!',
    ],
    solution: `#include <iostream>
#include <queue>
#include <vector>
#include <functional>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k; cin >> n >> k;
    priority_queue<long long, vector<long long>, greater<long long>> pq;
    for (int i = 0; i < n; ++i) {
        long long x; cin >> x;
        pq.push(x);
        if (static_cast<int>(pq.size()) > k) pq.pop();
    }
    cout << pq.top() << '\\n';
    return 0;
}`,
    bruteForce: {
      title: 'Sort Descending',
      summary: 'Sort all N values and read index K-1.',
      timeComplexity: 'O(N log N)',
      spaceComplexity: 'O(N)',
    },
    intuition: 'A size-K min-heap evicts everything smaller than the top K candidates.',
    pseudocode: 'push into min-heap; if size>k pop; print top()',
    dryRunMarkdown: 'Top 2 in `[3,2,1,5,6,4]` are `{5, 6}`, heap top = `5`.',
  },
  {
    code: 'CPP-805',
    topicSlug: 'stl-associative-algorithms',
    subtopicSlug: 'stl-algos',
    title: 'Count Occurrences in Sorted Array',
    statement: 'Given a sorted array of `N` integers and `Q` queries `x`, print how many times `x` occurs in the array for each query.',
    inputFormat: 'Line 1: `N Q`. Line 2: sorted array. Next `Q` lines: query `x`.',
    outputFormat: '`Q` lines with the frequency of each `x`.',
    constraintsText: '1 <= N, Q <= 10^5',
    difficultyLevel: 3,
    expectedTimeComplexity: 'O(Q log N)',
    expectedSpaceComplexity: 'O(N)',
    tags: ['stl', 'lower-bound', 'upper-bound'],
    sampleTests: [{ input: '6 3\n1 2 2 2 5 9\n2\n5\n7', output: '3\n1\n0' }],
    hiddenTests: [{ input: '3 1\n4 4 4\n4', output: '3', isBoundary: true }],
    hints: [
      '`lower_bound(a.begin(), a.end(), x)` points to the FIRST element `>= x`.',
      '`upper_bound(a.begin(), a.end(), x)` points to the FIRST element `> x`.',
      'Their difference `upper_bound - lower_bound` equals the exact count!',
    ],
    solution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q; cin >> n >> q;
    vector<long long> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    while (q--) {
        long long x; cin >> x;
        auto lo = lower_bound(a.begin(), a.end(), x);
        auto hi = upper_bound(a.begin(), a.end(), x);
        cout << (hi - lo) << '\\n';
    }
    return 0;
}`,
    intuition: 'STL binary-search bounds compute frequency ranges in O(log N) without extra hash tables.',
    pseudocode: 'for each query x: print upper_bound(x) - lower_bound(x)',
    dryRunMarkdown: 'For `x=2` in `[1,2,2,2,5,9]`: indices `4 - 1 = 3`.',
  },
  {
    code: 'CPP-806',
    topicSlug: 'stl-associative-algorithms',
    subtopicSlug: 'stl-algos',
    title: 'Custom Pair Sorting (Score Desc, Name Asc)',
    statement: 'Given `N` students with `name score`, sort them by descending score; break ties alphabetically by name.',
    inputFormat: 'Line 1: `N`. Next `N` lines: `name score`.',
    outputFormat: '`N` sorted lines: `name score`.',
    constraintsText: '1 <= N <= 10^4',
    difficultyLevel: 3,
    expectedTimeComplexity: 'O(N log N)',
    expectedSpaceComplexity: 'O(N)',
    tags: ['stl', 'sort', 'custom-comparator'],
    sampleTests: [
      {
        input: '4\nZara 90\nAmit 95\nBob 90\nMaya 95',
        output: 'Amit 95\nMaya 95\nBob 90\nZara 90',
      },
    ],
    hiddenTests: [{ input: '1\nSolo 100', output: 'Solo 100', isBoundary: true }],
    hints: [
      'Write a strict weak ordering lambda comparator!',
      'If `a.score != b.score`, return `a.score > b.score`.',
      'Otherwise return `a.name < b.name`. Never use `>=` or `<=`!',
    ],
    solution: `#include <iostream>
#include <vector>
#include <string>
#include <algorithm>
using namespace std;
struct Student { string name; int score; };
int main() {
    int n; cin >> n;
    vector<Student> v(n);
    for (int i = 0; i < n; ++i) cin >> v[i].name >> v[i].score;
    sort(v.begin(), v.end(), [](const Student& a, const Student& b) {
        if (a.score != b.score) return a.score > b.score;
        return a.name < b.name;
    });
    for (const auto& s : v) cout << s.name << ' ' << s.score << '\\n';
    return 0;
}`,
    intuition: 'Multi-key comparator lambdas keep sorting rules expressive and bug-free.',
    pseudocode: 'sort by score desc, tie-break name asc',
    dryRunMarkdown: '`Amit(95), Maya(95), Bob(90), Zara(90)`.',
  },
];
