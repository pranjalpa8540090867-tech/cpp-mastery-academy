import type { SeedQuestion } from './types.js';

export const QUESTIONS_PART_6: SeedQuestion[] = [
  // STAGE 6-8 EXTRAS
  {
    code: 'CPP-605',
    topicSlug: 'pointers-and-references',
    title: 'Pointer Min & Max Swap Output',
    statement: 'Given `N` integers, find pointers to the minimum and maximum elements, swap their values via pointers, and print the modified array.',
    inputFormat: 'Line 1: `N`. Line 2: `N` integers.',
    outputFormat: 'Array with min and max swapped.',
    constraintsText: '1 <= N <= 10^4',
    difficultyLevel: 3,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(N)',
    tags: ['pointers', 'arrays'],
    sampleTests: [{ input: '5\n3 9 1 7 4', output: '3 1 9 7 4' }],
    hiddenTests: [{ input: '1\n5', output: '5', isBoundary: true }],
    hints: ['Track `long long* pMin = &a[0]; long long* pMax = &a[0];`, then swap `*pMin` and `*pMax`.'],
    solution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    int n; cin >> n;
    vector<long long> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    long long *mn = &a[0], *mx = &a[0];
    for (int i = 1; i < n; ++i) {
        if (a[i] < *mn) mn = &a[i];
        if (a[i] > *mx) mx = &a[i];
    }
    swap(*mn, *mx);
    for (int i = 0; i < n; ++i) { if (i) cout << ' '; cout << a[i]; }
    cout << '\\n';
    return 0;
}`,
    intuition: 'Storing pointers lets you mutate extrema directly without tracking separate indices.',
    pseudocode: 'find pointers mn, mx; swap(*mn, *mx); print array',
    dryRunMarkdown: '`9` and `1` trade positions -> `3 1 9 7 4`.',
  },
  {
    code: 'CPP-704',
    topicSlug: 'classes-constructors-encap',
    title: 'Fraction Reduction with Operator+',
    statement: 'Implement a `Fraction` class storing `num/den` reduced to lowest terms (`den > 0`). Read `n1 d1 n2 d2` and print their reduced sum `num/den`.',
    inputFormat: 'Four integers `n1 d1 n2 d2` (`d1, d2 > 0`).',
    outputFormat: 'Print `<num>/<den>` reduced.',
    constraintsText: '-10^5 <= n <= 10^5, 1 <= d <= 10^5',
    difficultyLevel: 4,
    expectedTimeComplexity: 'O(log min)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['oop', 'operator-overloading', 'gcd'],
    sampleTests: [{ input: '1 4 1 4', output: '1/2' }, { input: '1 2 1 3', output: '5/6' }],
    hiddenTests: [{ input: '-1 2 1 2', output: '0/1', isBoundary: true }],
    hints: ['Normalize inside constructor using `gcd(|num|, den)` so every `Fraction` is always simplified!'],
    solution: `#include <iostream>
using namespace std;
long long myGcd(long long a, long long b) {
    if (a < 0) a = -a; if (b < 0) b = -b;
    while (b) { long long t = a % b; a = b; b = t; }
    return a == 0 ? 1 : a;
}
struct Fraction {
    long long num, den;
    Fraction(long long n, long long d) : num(n), den(d) {
        if (den < 0) { num = -num; den = -den; }
        long long g = myGcd(num, den);
        num /= g; den /= g;
    }
    Fraction operator+(const Fraction& o) const {
        return Fraction(num * o.den + o.num * den, den * o.den);
    }
};
int main() {
    long long n1, d1, n2, d2; cin >> n1 >> d1 >> n2 >> d2;
    Fraction res = Fraction(n1, d1) + Fraction(n2, d2);
    cout << res.num << '/' << res.den << '\\n';
    return 0;
}`,
    intuition: 'Enforcing invariants inside constructors prevents unsimplified fractions anywhere.',
    pseudocode: 'add cross-products; simplify in constructor via GCD',
    dryRunMarkdown: '`1/4 + 1/4 = 8/16 -> 1/2`.',
  },
  {
    code: 'CPP-807',
    topicSlug: 'stl-sequence-containers',
    title: 'Sliding Window Maximum (Deque)',
    statement: 'Given `N` integers and window size `K`, output the maximum value inside every contiguous window of length `K`.',
    inputFormat: 'Line 1: `N K`. Line 2: `N` integers.',
    outputFormat: '`N - K + 1` maximums separated by spaces.',
    constraintsText: '1 <= K <= N <= 2*10^5',
    difficultyLevel: 6,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(K)',
    tags: ['stl', 'deque', 'monotonic-queue'],
    sampleTests: [{ input: '8 3\n1 3 -1 -3 5 3 6 7', output: '3 3 5 5 6 7' }],
    hiddenTests: [{ input: '3 1\n4 2 9', output: '4 2 9', isBoundary: true }],
    hints: ['Keep indices in a monotonic decreasing `std::deque<int>`; drop out-of-window front and smaller back elements.'],
    solution: `#include <iostream>
#include <deque>
#include <vector>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, k; cin >> n >> k;
    vector<long long> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    deque<int> dq;
    bool first = true;
    for (int i = 0; i < n; ++i) {
        if (!dq.empty() && dq.front() <= i - k) dq.pop_front();
        while (!dq.empty() && a[dq.back()] <= a[i]) dq.pop_back();
        dq.push_back(i);
        if (i >= k - 1) {
            if (!first) cout << ' ';
            first = false;
            cout << a[dq.front()];
        }
    }
    cout << '\\n';
    return 0;
}`,
    intuition: 'Deque stores only potentially maximal indices in decreasing order -> O(N) total.',
    pseudocode: 'evict front <= i-k; pop back <= a[i]; push i; output a[front]',
    dryRunMarkdown: 'Classic LeetCode 239 — outputs `3 3 5 5 6 7`.',
  },
  {
    code: 'CPP-808',
    topicSlug: 'stl-associative-algorithms',
    title: 'Two Sum Indices via Hashing',
    statement: 'Given `N` integers and `target`, find 0-based indices `i < j` such that `a[i] + a[j] == target` (guaranteed exactly one solution or print `-1`).',
    inputFormat: 'Line 1: `N target`. Line 2: `N` integers.',
    outputFormat: 'Print `i j` or `-1`.',
    constraintsText: '2 <= N <= 2*10^5',
    difficultyLevel: 2,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(N)',
    tags: ['stl', 'unordered-map', 'two-sum', 'leetcode-1'],
    sampleTests: [{ input: '4 9\n2 7 11 15', output: '0 1' }],
    hiddenTests: [{ input: '3 6\n3 2 4', output: '1 2', isBoundary: true }, { input: '2 10\n1 2', output: '-1' }],
    hints: ['Check whether `target - a[i]` is already in your map BEFORE inserting `a[i]`.'],
    solution: `#include <iostream>
#include <map>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; long long target; cin >> n >> target;
    map<long long, int> seen;
    for (int i = 0; i < n; ++i) {
        long long x; cin >> x;
        auto it = seen.find(target - x);
        if (it != seen.end()) {
            cout << it->second << ' ' << i << '\\n';
            return 0;
        }
        seen[x] = i;
    }
    cout << -1 << '\\n';
    return 0;
}`,
    intuition: 'Checking complement before insert handles duplicate halves like `3 + 3 = 6` cleanly.',
    pseudocode: 'if target-x in seen return (seen[target-x], i); seen[x]=i',
    dryRunMarkdown: '`i=1 (7)` finds `9-7=2` at index `0` -> `0 1`.',
  },
  {
    code: 'CPP-809',
    topicSlug: 'stl-associative-algorithms',
    title: 'Next Lexicographical Permutation',
    statement: 'Given `N` integers, transform the array into its next lexicographically greater permutation (or sorted ascending if already largest).',
    inputFormat: 'Line 1: `N`. Line 2: `N` integers.',
    outputFormat: 'Next permutation.',
    constraintsText: '1 <= N <= 10^5',
    difficultyLevel: 5,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['stl', 'algorithm', 'permutation'],
    sampleTests: [{ input: '3\n1 2 3', output: '1 3 2' }, { input: '3\n3 2 1', output: '1 2 3' }],
    hiddenTests: [{ input: '3\n1 1 5', output: '1 5 1', isBoundary: true }],
    hints: ['Find pivot `i` from right where `a[i] < a[i+1]`, swap with smallest larger suffix element, reverse suffix — or `std::next_permutation`!'],
    solution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    int n; cin >> n;
    vector<long long> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    next_permutation(a.begin(), a.end());
    for (int i = 0; i < n; ++i) { if (i) cout << ' '; cout << a[i]; }
    cout << '\\n';
    return 0;
}`,
    intuition: 'Understanding the pivot-swap-reverse rule makes `std::next_permutation` crystal clear.',
    pseudocode: 'call next_permutation(begin, end)',
    dryRunMarkdown: '`3 2 1` wraps around cleanly to `1 2 3`.',
  },

  // STAGE 9 & 10 DP + DSA EXTRAS (Complete Easy -> Mod -> Hard DP Ladder!)
  {
    code: 'CPP-910',
    topicSlug: 'graphs-greedy-dp',
    title: 'House Robber (Non-Adjacent Max Sum DP)',
    statement: 'Given `N` non-negative house values in a row, maximize total value stolen without picking two adjacent houses.',
    inputFormat: 'Line 1: `N`. Line 2: `N` non-negative ints.',
    outputFormat: 'Maximum achievable sum.',
    constraintsText: '1 <= N <= 2*10^5, 0 <= a[i] <= 10^9',
    difficultyLevel: 4,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['dp', 'house-robber', 'easy-dp'],
    sampleTests: [{ input: '4\n1 2 3 1', output: '4' }, { input: '5\n2 7 9 3 1', output: '12' }],
    hiddenTests: [{ input: '1\n9', output: '9', isBoundary: true }, { input: '2\n10 5', output: '10', isBoundary: true }],
    hints: ['Choice at house `i`: skip (`prev1`) OR rob (`prev2 + a[i]`).'],
    solution: `#include <iostream>
#include <algorithm>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    long long prev2 = 0, prev1 = 0;
    for (int i = 0; i < n; ++i) {
        long long x; cin >> x;
        long long cur = max(prev1, prev2 + x);
        prev2 = prev1;
        prev1 = cur;
    }
    cout << prev1 << '\\n';
    return 0;
}`,
    intuition: 'Classic pick / not-pick linear DP compressed to two rolling variables.',
    pseudocode: 'cur = max(prev1, prev2 + x); roll prev2, prev1',
    dryRunMarkdown: '`2 + 9 + 1 = 12`.',
  },
  {
    code: 'CPP-911',
    topicSlug: 'graphs-greedy-dp',
    title: 'Unique Grid Paths (DP)',
    statement: 'Count distinct paths from top-left `(0, 0)` to bottom-right `(R-1, C-1)` moving only RIGHT or DOWN, modulo `10^9 + 7`.',
    inputFormat: 'Two integers `R C`.',
    outputFormat: 'Paths mod `10^9 + 7`.',
    constraintsText: '1 <= R, C <= 500',
    difficultyLevel: 4,
    expectedTimeComplexity: 'O(R * C)',
    expectedSpaceComplexity: 'O(C)',
    tags: ['dp', 'grid-dp'],
    sampleTests: [{ input: '3 7', output: '28' }, { input: '3 2', output: '3' }],
    hiddenTests: [{ input: '1 1', output: '1', isBoundary: true }],
    hints: ['1D DP row update: `dp[j] = (dp[j] + dp[j - 1]) % MOD`.'],
    solution: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    const long long MOD = 1000000007LL;
    int R, C; cin >> R >> C;
    vector<long long> dp(C, 1);
    for (int i = 1; i < R; ++i)
        for (int j = 1; j < C; ++j)
            dp[j] = (dp[j] + dp[j - 1]) % MOD;
    cout << dp[C - 1] << '\\n';
    return 0;
}`,
    intuition: 'Every cell sums paths from directly above (`dp[j]`) and left (`dp[j-1]`).',
    pseudocode: 'dp[0..C-1]=1; for each row: dp[j] += dp[j-1]',
    dryRunMarkdown: '`3x7 -> C(8,2) = 28`.',
  },
  {
    code: 'CPP-912',
    topicSlug: 'graphs-greedy-dp',
    title: 'Longest Common Subsequence (LCS)',
    statement: 'Given two strings `a` and `b`, print the length of their longest common subsequence.',
    inputFormat: 'Two strings `a b`.',
    outputFormat: 'LCS length.',
    constraintsText: '1 <= |a|, |b| <= 1000',
    difficultyLevel: 5,
    expectedTimeComplexity: 'O(|a| * |b|)',
    expectedSpaceComplexity: 'O(|b|)',
    tags: ['dp', 'lcs', 'strings'],
    sampleTests: [{ input: 'abcde ace', output: '3' }, { input: 'abc def', output: '0' }],
    hiddenTests: [{ input: 'a a', output: '1', isBoundary: true }],
    hints: ['If `a[i-1] == b[j-1]`, `1 + prev[j-1]`; else `max(prev[j], cur[j-1])`.'],
    solution: `#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    string a, b; cin >> a >> b;
    int n = static_cast<int>(a.size()), m = static_cast<int>(b.size());
    vector<int> prev(m + 1, 0), cur(m + 1, 0);
    for (int i = 1; i <= n; ++i) {
        fill(cur.begin(), cur.end(), 0);
        for (int j = 1; j <= m; ++j) {
            if (a[i - 1] == b[j - 1]) cur[j] = 1 + prev[j - 1];
            else cur[j] = max(prev[j], cur[j - 1]);
        }
        swap(prev, cur);
    }
    cout << prev[m] << '\\n';
    return 0;
}`,
    intuition: 'Matching characters extend diagonal; mismatches choose the best prefix skip.',
    pseudocode: 'if match 1+prev[j-1] else max(prev[j], cur[j-1])',
    dryRunMarkdown: '`ace` is common to `abcde` and `ace` -> `3`.',
  },
  {
    code: 'CPP-913',
    topicSlug: 'graphs-greedy-dp',
    title: 'Partition Equal Subset Sum (DP)',
    statement: 'Given `N` positive integers, print `YES` if the array can be split into two subsets with equal sum, else `NO`.',
    inputFormat: 'Line 1: `N`. Line 2: `N` positive integers.',
    outputFormat: 'Print `YES` or `NO`.',
    constraintsText: '1 <= N <= 200, sum <= 20000',
    difficultyLevel: 6,
    expectedTimeComplexity: 'O(N * S)',
    expectedSpaceComplexity: 'O(S)',
    tags: ['dp', 'subset-sum', 'knapsack'],
    sampleTests: [{ input: '4\n1 5 11 5', output: 'YES' }, { input: '4\n1 2 3 5', output: 'NO' }],
    hiddenTests: [{ input: '1\n2', output: 'NO', isBoundary: true }, { input: '2\n7 7', output: 'YES', isBoundary: true }],
    hints: ['Odd total sum is immediately `NO`. Otherwise check if subset sum `total / 2` is reachable using 1D boolean DP (loop backwards!).'],
    solution: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    int n; cin >> n;
    vector<int> a(n);
    int total = 0;
    for (int i = 0; i < n; ++i) { cin >> a[i]; total += a[i]; }
    if (total % 2 != 0) { cout << "NO\\n"; return 0; }
    int target = total / 2;
    vector<char> dp(target + 1, 0);
    dp[0] = 1;
    for (int x : a) {
        for (int s = target; s >= x; --s) {
            if (dp[s - x]) dp[s] = 1;
        }
    }
    cout << (dp[target] ? "YES" : "NO") << '\\n';
    return 0;
}`,
    intuition: 'Reduces directly to 0/1 Knapsack reachability for `total / 2`.',
    pseudocode: 'if sum odd NO; backwards bool dp for target=sum/2',
    dryRunMarkdown: '`{1,5,5} = {11} = 11 -> YES`.',
  },
  {
    code: 'CPP-914',
    topicSlug: 'graphs-greedy-dp',
    title: 'Connected Components Count (DFS)',
    statement: 'Given an undirected graph with `N` vertices (`1..N`) and `M` edges, output the number of connected components.',
    inputFormat: 'Line 1: `N M`. Next `M` lines: `u v`.',
    outputFormat: 'Component count.',
    constraintsText: '1 <= N <= 10^5, 0 <= M <= 2*10^5',
    difficultyLevel: 4,
    expectedTimeComplexity: 'O(N + M)',
    expectedSpaceComplexity: 'O(N + M)',
    tags: ['graphs', 'dfs', 'components'],
    sampleTests: [{ input: '5 3\n1 2\n2 3\n4 5', output: '2' }],
    hiddenTests: [{ input: '4 0', output: '4', isBoundary: true }],
    hints: ['Run iterative DFS/BFS from every unvisited node `1..N`, incrementing component count each start!'],
    solution: `#include <iostream>
#include <vector>
#include <stack>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, m; cin >> n >> m;
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < m; ++i) {
        int u, v; cin >> u >> v;
        adj[u].push_back(v); adj[v].push_back(u);
    }
    vector<char> vis(n + 1, 0);
    int comps = 0;
    for (int i = 1; i <= n; ++i) {
        if (vis[i]) continue;
        comps++;
        stack<int> st; st.push(i); vis[i] = 1;
        while (!st.empty()) {
            int u = st.top(); st.pop();
            for (int v : adj[u]) if (!vis[v]) { vis[v] = 1; st.push(v); }
        }
    }
    cout << comps << '\\n';
    return 0;
}`,
    intuition: 'Iterative stack DFS avoids call-stack overflow on huge chain graphs (`N = 10^5`).',
    pseudocode: 'for i=1..n if !vis[i] comps++, DFS mark component',
    dryRunMarkdown: '`{1,2,3}` and `{4,5}` -> `2`.',
  },
  {
    code: 'CPP-915',
    topicSlug: 'graphs-greedy-dp',
    title: 'Minimum Spanning Tree Weight (Kruskal)',
    statement: 'Given a connected undirected weighted graph (`N` nodes, `M` edges), output the total weight of its Minimum Spanning Tree (or `-1` if disconnected).',
    inputFormat: 'Line 1: `N M`. Next `M` lines: `u v w`.',
    outputFormat: 'MST weight or `-1`.',
    constraintsText: '1 <= N <= 10^5, 0 <= M <= 2*10^5',
    difficultyLevel: 7,
    expectedTimeComplexity: 'O(M log M)',
    expectedSpaceComplexity: 'O(N + M)',
    tags: ['mst', 'kruskal', 'dsu', 'graphs'],
    sampleTests: [{ input: '4 5\n1 2 1\n2 3 2\n1 3 4\n3 4 3\n2 4 5', output: '6' }],
    hiddenTests: [{ input: '3 1\n1 2 5', output: '-1', isBoundary: true }],
    hints: ['Sort edges ascending by weight; unite endpoints with DSU if in different components; check `used == N - 1`.'],
    solution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
struct Edge { int u, v; long long w; };
struct DSU {
    vector<int> p, r;
    explicit DSU(int n) : p(n + 1), r(n + 1, 0) { for (int i = 0; i <= n; ++i) p[i] = i; }
    int find(int x) { return p[x] == x ? x : p[x] = find(p[x]); }
    bool unite(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;
        if (r[a] < r[b]) swap(a, b);
        p[b] = a; if (r[a] == r[b]) r[a]++;
        return true;
    }
};
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, m; cin >> n >> m;
    vector<Edge> e(m);
    for (int i = 0; i < m; ++i) cin >> e[i].u >> e[i].v >> e[i].w;
    sort(e.begin(), e.end(), [](const Edge& a, const Edge& b) { return a.w < b.w; });
    DSU dsu(n);
    long long total = 0; int used = 0;
    for (const auto& ed : e) {
        if (dsu.unite(ed.u, ed.v)) { total += ed.w; used++; }
    }
    cout << (used == n - 1 ? total : -1) << '\\n';
    return 0;
}`,
    intuition: 'Kruskal greedily adds the cheapest cycle-free edge until all nodes connect.',
    pseudocode: 'sort edges by w; union if disjoint; check used==n-1',
    dryRunMarkdown: 'Picks weights `1 + 2 + 3 = 6`.',
  },
  {
    code: 'CPP-1011',
    topicSlug: 'dsu-topo-shortest-adv-dp',
    title: 'Matrix Chain Multiplication (Interval DP)',
    statement: 'Given `N` matrices whose dimensions are described by `N + 1` integers `dims[0..N]`, find the minimum scalar multiplications required to multiply them all.',
    inputFormat: 'Line 1: `N`. Line 2: `N + 1` integers.',
    outputFormat: 'Minimum multiplication cost.',
    constraintsText: '1 <= N <= 100, 1 <= dims[i] <= 200',
    difficultyLevel: 8,
    expectedTimeComplexity: 'O(N^3)',
    expectedSpaceComplexity: 'O(N^2)',
    tags: ['interval-dp', 'mcm', 'hard-dp'],
    sampleTests: [{ input: '3\n10 30 5 60', output: '4500' }],
    hiddenTests: [{ input: '1\n10 20', output: '0', isBoundary: true }, { input: '3\n1 2 3 4', output: '18' }],
    hints: ['Iterate chain length `len = 2..N`; split `[i..j]` at every `k` in `[i..j-1]`.', 'Cost = `dp[i][k] + dp[k+1][j] + dims[i]*dims[k+1]*dims[j+1]`.'],
    solution: `#include <iostream>
#include <vector>
#include <algorithm>
#include <climits>
using namespace std;
int main() {
    int n; cin >> n;
    vector<long long> d(n + 1);
    for (int i = 0; i <= n; ++i) cin >> d[i];
    vector<vector<long long>> dp(n, vector<long long>(n, 0));
    for (int len = 2; len <= n; ++len) {
        for (int i = 0; i + len - 1 < n; ++i) {
            int j = i + len - 1;
            dp[i][j] = LLONG_MAX / 4;
            for (int k = i; k < j; ++k) {
                dp[i][j] = min(dp[i][j], dp[i][k] + dp[k + 1][j] + d[i] * d[k + 1] * d[j + 1]);
            }
        }
    }
    cout << dp[0][n - 1] << '\\n';
    return 0;
}`,
    intuition: 'Interval DP builds optimal parenthesizations strictly bottom-up by chain length.',
    pseudocode: 'for len=2..n, for i..j, try split k minimizing left+right+merge',
    dryRunMarkdown: '`(A*B)*C = 10*30*5 + 10*5*60 = 1500 + 3000 = 4500`.',
  },
  {
    code: 'CPP-1012',
    topicSlug: 'complexity-search-sort',
    title: 'Peak Element Index (Binary Search)',
    statement: 'Find any index `i` in array `a[0..N-1]` such that `a[i]` is strictly greater than its existing neighbors (output index of ANY valid peak; for test consistency, print the peak value or index with a single unique peak).',
    inputFormat: 'Line 1: `N`. Line 2: `N` distinct integers (unimodal/single peak guaranteed).',
    outputFormat: '0-based peak index.',
    constraintsText: '1 <= N <= 2*10^5',
    difficultyLevel: 5,
    expectedTimeComplexity: 'O(log N)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['binary-search', 'peak'],
    sampleTests: [{ input: '5\n1 3 8 5 2', output: '2' }],
    hiddenTests: [{ input: '1\n42', output: '0', isBoundary: true }, { input: '3\n1 2 3', output: '2', isBoundary: true }],
    hints: ['Compare `a[mid]` with `a[mid + 1]`: if rising, a peak lies to the right (`lo = mid + 1`), else at or left (`hi = mid`).'],
    solution: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<long long> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    int lo = 0, hi = n - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < a[mid + 1]) lo = mid + 1;
        else hi = mid;
    }
    cout << lo << '\\n';
    return 0;
}`,
    intuition: 'Following the uphill slope always converges on a local maximum in O(log N).',
    pseudocode: 'while lo<hi: if a[mid]<a[mid+1] lo=mid+1 else hi=mid; print lo',
    dryRunMarkdown: '`a[2]=8` is the peak of `[1,3,8,5,2]`.',
  },
  {
    code: 'CPP-1013',
    topicSlug: 'bits-monotonic-bsearch-ans',
    title: 'Count Set Bits for Multiple Queries',
    statement: 'Given `Q` non-negative 64-bit integers `x`, print the number of `1` bits in the binary representation of each `x`.',
    inputFormat: 'Line 1: `Q`. Next `Q` lines: `x`.',
    outputFormat: 'Set bit count per line.',
    constraintsText: '1 <= Q <= 10^5, 0 <= x <= 10^18',
    difficultyLevel: 3,
    expectedTimeComplexity: 'O(Q * popcount)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['bits', 'kernighan'],
    sampleTests: [{ input: '3\n0\n7\n12', output: '0\n3\n2' }],
    hiddenTests: [{ input: '1\n1023', output: '10', isBoundary: true }],
    hints: ['Brian Kernighan trick: `x &= (x - 1)` clears the lowest set bit each iteration!'],
    solution: `#include <iostream>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int q; cin >> q;
    while (q--) {
        unsigned long long x; cin >> x;
        int c = 0;
        while (x) { x &= (x - 1); ++c; }
        cout << c << '\\n';
    }
    return 0;
}`,
    intuition: 'Loop runs only once per set bit instead of scanning all 64 positions.',
    pseudocode: 'while x>0: x &= (x-1); c++',
    dryRunMarkdown: '`12 (1100) -> 8 (1000) -> 0` = `2` set bits.',
  },
  {
    code: 'CPP-1014',
    topicSlug: 'linear-ds-hashing',
    title: 'Longest Consecutive Sequence',
    statement: 'Given `N` unsorted integers, find the length of the longest sequence of consecutive integer values (e.g., `1, 2, 3, 4`) in O(N) average time.',
    inputFormat: 'Line 1: `N`. Line 2: `N` integers.',
    outputFormat: 'Longest consecutive run length.',
    constraintsText: '1 <= N <= 2*10^5',
    difficultyLevel: 5,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(N)',
    tags: ['hashing', 'unordered-set', 'leetcode-128'],
    sampleTests: [{ input: '6\n100 4 200 1 3 2', output: '4' }],
    hiddenTests: [{ input: '4\n5 5 5 5', output: '1', isBoundary: true }],
    hints: ['Only start counting upward from `x` when `x - 1` is NOT in the set!'],
    solution: `#include <iostream>
#include <unordered_set>
#include <algorithm>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    unordered_set<long long> s;
    for (int i = 0; i < n; ++i) { long long x; cin >> x; s.insert(x); }
    int best = 0;
    for (long long x : s) {
        if (!s.count(x - 1)) {
            int len = 1;
            while (s.count(x + len)) len++;
            best = max(best, len);
        }
    }
    cout << best << '\\n';
    return 0;
}`,
    intuition: 'Checking `!count(x - 1)` ensures every consecutive chain is scanned strictly once.',
    pseudocode: 'put all in set; only walk upward from sequence starts (no x-1)',
    dryRunMarkdown: '`{1,2,3,4}` gives length `4`.',
  },
  {
    code: 'CPP-1015',
    topicSlug: 'trees-heaps-tries',
    title: 'BST Lowest Common Ancestor (LCA)',
    statement: 'Insert `N` distinct integers into a BST, then given two values `u` and `v` present in the BST, output their Lowest Common Ancestor.',
    inputFormat: 'Line 1: `N u v`. Line 2: `N` distinct integers.',
    outputFormat: 'Value of LCA.',
    constraintsText: '1 <= N <= 2000',
    difficultyLevel: 5,
    expectedTimeComplexity: 'O(H)',
    expectedSpaceComplexity: 'O(N)',
    tags: ['bst', 'lca', 'trees'],
    sampleTests: [{ input: '7 2 4\n6 2 8 0 4 7 9', output: '2' }],
    hiddenTests: [{ input: '7 0 9\n6 2 8 0 4 7 9', output: '6', isBoundary: true }],
    hints: ['While both `u, v < cur->val`, move left; while both `> cur->val`, move right; otherwise `cur` IS the split point (LCA)!'],
    solution: `#include <iostream>
#include <memory>
using namespace std;
struct Node {
    long long val; unique_ptr<Node> l, r;
    explicit Node(long long v) : val(v) {}
};
void ins(unique_ptr<Node>& root, long long v) {
    if (!root) { root.reset(new Node(v)); return; }
    if (v < root->val) ins(root->l, v); else if (v > root->val) ins(root->r, v);
}
int main() {
    int n; long long u, v; cin >> n >> u >> v;
    unique_ptr<Node> root;
    for (int i = 0; i < n; ++i) { long long x; cin >> x; ins(root, x); }
    const Node* cur = root.get();
    while (cur) {
        if (u < cur->val && v < cur->val) cur = cur->l.get();
        else if (u > cur->val && v > cur->val) cur = cur->r.get();
        else { cout << cur->val << '\\n'; break; }
    }
    return 0;
}`,
    intuition: 'BST ordering steers directly to the first split node without scanning the tree.',
    pseudocode: 'walk left if both < cur, right if both > cur, else found LCA',
    dryRunMarkdown: 'For `2, 4` under root `6 -> 2(0,4)`, split happens at `2`.',
  },
];
