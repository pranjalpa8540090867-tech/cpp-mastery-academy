import type { SeedQuestion } from './types.js';

export const QUESTIONS_PART_4: SeedQuestion[] = [
  // ==================== STAGE 9: DSA ====================
  {
    code: 'CPP-901',
    topicSlug: 'complexity-search-sort',
    subtopicSlug: 'bigo-bsearch',
    title: 'Search in Rotated Sorted Array',
    statement: 'Given a rotated strictly-increasing array of `N` integers and a `target`, return its 0-based index or `-1` if absent.',
    inputFormat: 'Line 1: `N target`. Line 2: `N` distinct integers.',
    outputFormat: '0-based index or `-1`.',
    constraintsText: '1 <= N <= 2*10^5',
    difficultyLevel: 5,
    expectedTimeComplexity: 'O(log N)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['binary-search', 'rotated-array'],
    sampleTests: [
      { input: '7 0\n4 5 6 7 0 1 2', output: '4' },
      { input: '7 3\n4 5 6 7 0 1 2', output: '-1' },
    ],
    hiddenTests: [
      { input: '1 5\n5', output: '0', isBoundary: true },
      { input: '2 1\n3 1', output: '1', isBoundary: true },
    ],
    hints: [
      'At least ONE half (`[lo, mid]` or `[mid, hi]`) is ALWAYS completely sorted!',
      'If `a[lo] <= a[mid]`, left half is sorted — check if `a[lo] <= target < a[mid]`.',
      'Otherwise right half is sorted — check if `a[mid] < target <= a[hi]`.',
    ],
    solution: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n; long long target;
    cin >> n >> target;
    vector<long long> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    int lo = 0, hi = n - 1, ans = -1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == target) { ans = mid; break; }
        if (a[lo] <= a[mid]) {
            if (a[lo] <= target && target < a[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {
            if (a[mid] < target && target <= a[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    cout << ans << '\\n';
    return 0;
}`,
    intuition: 'Identifying the sorted half preserves binary search’s logarithmic halving.',
    pseudocode: 'pick sorted half; discard half that cannot hold target',
    dryRunMarkdown: '`mid=3(7)`: left `[4..7]` sorted, `0` not in `[4..7)` -> search right.',
  },
  {
    code: 'CPP-902',
    topicSlug: 'complexity-search-sort',
    subtopicSlug: 'sorting-algos',
    title: 'Count Inversions (Merge Sort)',
    statement: 'Count pairs `(i, j)` with `i < j` and `a[i] > a[j]` using divide-and-conquer Merge Sort.',
    inputFormat: 'Line 1: `N`. Line 2: `N` integers.',
    outputFormat: 'Total inversion count.',
    constraintsText: '1 <= N <= 10^5, |a[i]| <= 10^9',
    difficultyLevel: 6,
    expectedTimeComplexity: 'O(N log N)',
    expectedSpaceComplexity: 'O(N)',
    tags: ['merge-sort', 'inversions', 'divide-and-conquer'],
    sampleTests: [{ input: '5\n2 4 1 3 5', output: '3' }],
    hiddenTests: [
      { input: '4\n4 3 2 1', output: '6', isBoundary: true },
      { input: '4\n1 2 3 4', output: '0', isBoundary: true },
    ],
    hints: [
      'A reverse-sorted array of size `10^5` has `~5 * 10^9` inversions — MUST use `long long`!',
      'During merge, when `a[j] < a[i]` (where `i` is in left half `[l..mid]`), every remaining element `a[i..mid]` forms an inversion with `a[j]`!',
      'Add `mid - i + 1` to the inversion count.',
    ],
    solution: `#include <iostream>
#include <vector>
using namespace std;

long long mergeCount(vector<long long>& a, vector<long long>& tmp, int l, int r) {
    if (l >= r) return 0;
    int mid = l + (r - l) / 2;
    long long inv = mergeCount(a, tmp, l, mid) + mergeCount(a, tmp, mid + 1, r);
    int i = l, j = mid + 1, k = l;
    while (i <= mid && j <= r) {
        if (a[i] <= a[j]) tmp[k++] = a[i++];
        else { tmp[k++] = a[j++]; inv += (mid - i + 1); }
    }
    while (i <= mid) tmp[k++] = a[i++];
    while (j <= r) tmp[k++] = a[j++];
    for (int idx = l; idx <= r; ++idx) a[idx] = tmp[idx];
    return inv;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n; cin >> n;
    vector<long long> a(n), tmp(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    cout << mergeCount(a, tmp, 0, n - 1) << '\\n';
    return 0;
}`,
    bruteForce: {
      title: 'Nested Pair Loop',
      summary: 'Check all i < j pairs.',
      timeComplexity: 'O(N^2)',
      spaceComplexity: 'O(1)',
    },
    intuition: 'Merging two sorted halves counts cross-half inversions in linear time.',
    pseudocode: 'inv = left + right + merge_cross_inversions',
    dryRunMarkdown: '`[2,4,1,3,5]` has inversions `(2,1),(4,1),(4,3)` = `3`.',
  },
  {
    code: 'CPP-903',
    topicSlug: 'linear-ds-hashing',
    subtopicSlug: 'stack-queue-hash',
    title: 'Subarrays with Exact Sum K',
    statement: 'Given an array of `N` integers (may include negatives and zeros) and target `K`, count the number of contiguous subarrays whose sum equals `K`.',
    inputFormat: 'Line 1: `N K`. Line 2: `N` integers.',
    outputFormat: 'Count of subarrays summing to `K`.',
    constraintsText: '1 <= N <= 2*10^5, |a[i]| <= 10^9, |K| <= 10^14',
    difficultyLevel: 5,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(N)',
    tags: ['hashing', 'prefix-sum', 'subarrays'],
    sampleTests: [
      { input: '3 2\n1 1 1', output: '2' },
      { input: '5 0\n1 -1 1 -1 0', output: '7' },
    ],
    hiddenTests: [{ input: '1 0\n0', output: '1', isBoundary: true }],
    hints: [
      'Sliding window FAILS here because elements can be negative!',
      'Subarray `[l..r]` sums to `K` iff `pref[r] - pref[l-1] == K`, i.e., `pref[l-1] == pref[r] - K`.',
      'Use `map` or `unordered_map` counting seen prefix sums, initialized with `freq[0] = 1`!',
    ],
    solution: `#include <iostream>
#include <map>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n; long long k;
    cin >> n >> k;
    map<long long, long long> freq;
    freq[0] = 1;
    long long sum = 0, ans = 0;
    for (int i = 0; i < n; ++i) {
        long long x; cin >> x;
        sum += x;
        auto it = freq.find(sum - k);
        if (it != freq.end()) ans += it->second;
        freq[sum]++;
    }
    cout << ans << '\\n';
    return 0;
}`,
    intuition: 'Transforming subarray sum into prefix difference reduces O(N^2) search to frequency lookup.',
    pseudocode: 'freq[0]=1; for x: sum+=x; ans+=freq[sum-k]; freq[sum]++',
    dryRunMarkdown: '`[1,-1,1,-1,0]` prefixes: `0,1,0,1,0,0` -> `0` matches `C(3,2)=3`? wait pairs of 0s = `1+2+3=6`? `1`s pair `1` -> total `6+1=7`!',
  },
  {
    code: 'CPP-904',
    topicSlug: 'trees-heaps-tries',
    subtopicSlug: 'trees-bst',
    title: 'BST Insert, Height & Inorder Traversal',
    statement: 'Insert `N` integers sequentially into a Binary Search Tree (ignore duplicates). Print the BST height (empty=0, single node=1) on line 1, and its sorted inorder traversal on line 2.',
    inputFormat: 'Line 1: `N`. Line 2: `N` integers.',
    outputFormat: 'Line 1: height. Line 2: inorder values.',
    constraintsText: '1 <= N <= 2000',
    difficultyLevel: 4,
    expectedTimeComplexity: 'O(N * H)',
    expectedSpaceComplexity: 'O(N)',
    tags: ['bst', 'trees', 'recursion'],
    sampleTests: [{ input: '5\n50 30 70 20 40', output: '3\n20 30 40 50 70' }],
    hiddenTests: [{ input: '1\n10', output: '1\n10', isBoundary: true }],
    hints: [
      'Insert smaller values into `left`, larger into `right`, ignore equal keys.',
      'Height: `if (!node) return 0; return 1 + max(h(node->left), h(node->right));`.',
      'Inorder traversal (`left -> root -> right`) outputs BST keys in sorted order.',
    ],
    solution: `#include <iostream>
#include <algorithm>
#include <memory>
#include <vector>
using namespace std;
struct Node {
    long long val;
    unique_ptr<Node> left, right;
    explicit Node(long long v) : val(v) {}
};
void insertNode(unique_ptr<Node>& root, long long v) {
    if (!root) { root.reset(new Node(v)); return; }
    if (v < root->val) insertNode(root->left, v);
    else if (v > root->val) insertNode(root->right, v);
}
int height(const Node* root) {
    if (!root) return 0;
    return 1 + max(height(root->left.get()), height(root->right.get()));
}
void inorder(const Node* root, vector<long long>& out) {
    if (!root) return;
    inorder(root->left.get(), out);
    out.push_back(root->val);
    inorder(root->right.get(), out);
}
int main() {
    int n; cin >> n;
    unique_ptr<Node> root;
    for (int i = 0; i < n; ++i) { long long x; cin >> x; insertNode(root, x); }
    cout << height(root.get()) << '\\n';
    vector<long long> out;
    inorder(root.get(), out);
    for (size_t i = 0; i < out.size(); ++i) {
        if (i) cout << ' ';
        cout << out[i];
    }
    cout << '\\n';
    return 0;
}`,
    intuition: 'The BST ordering invariant converts tree structure directly into sorted traversal.',
    pseudocode: 'insert each key; print height(root); print inorder(root)',
    dryRunMarkdown: 'Root `50` -> left `30(20,40)`, right `70` -> height `3`.',
  },
  {
    code: 'CPP-905',
    topicSlug: 'trees-heaps-tries',
    subtopicSlug: 'heaps-tries',
    title: 'Trie Prefix Word Counter',
    statement: 'Insert `N` lowercase dictionary words into a Trie, then answer `Q` queries asking how many inserted words start with prefix `p`.',
    inputFormat: 'Line 1: `N Q`. Next `N` lines: words. Next `Q` lines: prefixes.',
    outputFormat: '`Q` integers giving matching prefix counts.',
    constraintsText: '1 <= N, Q <= 10^4, total length <= 2*10^5',
    difficultyLevel: 6,
    expectedTimeComplexity: 'O(total chars)',
    expectedSpaceComplexity: 'O(total chars * 26)',
    tags: ['trie', 'strings', 'prefix'],
    sampleTests: [{ input: '4 3\napp\napple\napply\nbat\napp\nappl\nca', output: '3\n2\n0' }],
    hiddenTests: [{ input: '2 1\na\naa\na', output: '2', isBoundary: true }],
    hints: [
      'Store a `int prefixCount = 0;` inside every Trie node.',
      'Use a flat `vector<Node>` pool (indices instead of raw pointers) — ultra fast and zero leaks!',
      'Increment `prefixCount` on every visited node while inserting each word.',
    ],
    solution: `#include <iostream>
#include <string>
#include <vector>
#include <cstring>
using namespace std;
struct Node {
    int nxt[26];
    int pref;
    Node() : pref(0) { memset(nxt, -1, sizeof(nxt)); }
};
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q; cin >> n >> q;
    vector<Node> trie(1);
    for (int i = 0; i < n; ++i) {
        string w; cin >> w;
        int u = 0;
        for (char c : w) {
            int k = c - 'a';
            if (trie[u].nxt[k] == -1) {
                trie[u].nxt[k] = static_cast<int>(trie.size());
                trie.emplace_back();
            }
            u = trie[u].nxt[k];
            trie[u].pref++;
        }
    }
    while (q--) {
        string p; cin >> p;
        int u = 0;
        bool ok = true;
        for (char c : p) {
            int k = c - 'a';
            if (trie[u].nxt[k] == -1) { ok = false; break; }
            u = trie[u].nxt[k];
        }
        cout << (ok ? trie[u].pref : 0) << '\\n';
    }
    return 0;
}`,
    intuition: 'Vector-pooled Tries answer prefix queries in time proportional solely to prefix length.',
    pseudocode: 'insert increment node.pref; query walk chars and return node.pref',
    dryRunMarkdown: '`app` node count = 3 (`app, apple, apply`); `appl` = 2; `ca` missing -> 0.',
  },
  {
    code: 'CPP-906',
    topicSlug: 'graphs-greedy-dp',
    subtopicSlug: 'graphs-bfs-dfs',
    title: 'Shortest Unweighted Path (BFS)',
    statement: 'Given an undirected graph with `N` vertices (`1..N`) and `M` edges, find the minimum number of edges from vertex `S` to vertex `T`. Print `-1` if unreachable.',
    inputFormat: 'Line 1: `N M S T`. Next `M` lines: `u v`.',
    outputFormat: 'Shortest distance or `-1`.',
    constraintsText: '1 <= N <= 10^5, 0 <= M <= 2*10^5',
    difficultyLevel: 5,
    expectedTimeComplexity: 'O(N + M)',
    expectedSpaceComplexity: 'O(N + M)',
    tags: ['graphs', 'bfs', 'shortest-path'],
    sampleTests: [
      { input: '5 5 1 5\n1 2\n1 3\n2 4\n3 4\n4 5', output: '3' },
      { input: '3 1 1 3\n1 2', output: '-1' },
    ],
    hiddenTests: [{ input: '4 0 2 2', output: '0', isBoundary: true }],
    hints: [
      'Initialize `dist(N + 1, -1)` and set `dist[S] = 0`.',
      'Push `S` onto a `std::queue<int>`.',
      'Mark `dist[v] = dist[u] + 1` WHEN PUSHING `v`, not when popping!',
    ],
    solution: `#include <iostream>
#include <vector>
#include <queue>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m, s, t;
    cin >> n >> m >> s >> t;
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < m; ++i) {
        int u, v; cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }
    vector<int> dist(n + 1, -1);
    queue<int> q;
    dist[s] = 0;
    q.push(s);
    while (!q.empty()) {
        int u = q.front(); q.pop();
        for (int v : adj[u]) {
            if (dist[v] == -1) {
                dist[v] = dist[u] + 1;
                q.push(v);
            }
        }
    }
    cout << dist[t] << '\\n';
    return 0;
}`,
    intuition: 'BFS explores vertices in non-decreasing distance waves, guaranteeing optimality on unweighted edges.',
    pseudocode: 'dist[s]=0; queue={s}; while !empty expand unvisited neighbors',
    dryRunMarkdown: '`1 -> 2 -> 4 -> 5` = 3 edges.',
  },
  {
    code: 'CPP-907',
    topicSlug: 'graphs-greedy-dp',
    subtopicSlug: 'greedy-backtrack',
    title: 'Activity Selection (Max Non-Overlapping Intervals)',
    statement: 'Given `N` intervals `[start, end)`, find the maximum number of non-overlapping intervals you can select (an interval ending at `t` does not overlap one starting at `t`).',
    inputFormat: 'Line 1: `N`. Next `N` lines: `start end`.',
    outputFormat: 'Maximum count of selected intervals.',
    constraintsText: '1 <= N <= 2*10^5, 0 <= start < end <= 10^9',
    difficultyLevel: 5,
    expectedTimeComplexity: 'O(N log N)',
    expectedSpaceComplexity: 'O(N)',
    tags: ['greedy', 'intervals', 'sorting'],
    sampleTests: [{ input: '4\n1 3\n2 5\n3 9\n6 8', output: '2' }],
    hiddenTests: [
      { input: '3\n1 2\n2 3\n3 4', output: '3', isBoundary: true },
      { input: '1\n5 10', output: '1', isBoundary: true },
    ],
    hints: [
      'Sorting by start time or duration FAILS counterexamples!',
      'Sort by **end time ascending** (greedy exchange argument proves this optimal!).',
      'Pick the next interval whenever `start >= lastEnd`.',
    ],
    solution: `#include <iostream>
#include <vector>
#include <algorithm>
#include <climits>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n; cin >> n;
    vector<pair<long long, long long>> iv(n);
    for (int i = 0; i < n; ++i) cin >> iv[i].first >> iv[i].second;
    sort(iv.begin(), iv.end(), [](const pair<long long, long long>& a, const pair<long long, long long>& b) {
        return a.second < b.second;
    });
    int count = 0;
    long long lastEnd = LLONG_MIN;
    for (const auto& p : iv) {
        if (p.first >= lastEnd) {
            count++;
            lastEnd = p.second;
        }
    }
    cout << count << '\\n';
    return 0;
}`,
    intuition: 'Finishing as early as possible leaves the widest remaining timeline for future intervals.',
    pseudocode: 'sort by end asc; greedily take when start >= lastEnd',
    dryRunMarkdown: 'Take `[1,3)`, skip `[2,5)` and `[3,9)`? Wait `[3,9)` ends at 9, `[6,8)` ends at 8 so `[6,8)` is checked first! Picks `[1,3)` and `[6,8)` -> `2`.',
  },
  {
    code: 'CPP-908',
    topicSlug: 'graphs-greedy-dp',
    subtopicSlug: 'dp-core',
    title: '0/1 Knapsack Maximum Value',
    statement: 'Given `N` items with weights `w[i]` and values `v[i]`, and knapsack capacity `W`, find the maximum total value achievable by picking each item at most once.',
    inputFormat: 'Line 1: `N W`. Next `N` lines: `w[i] v[i]`.',
    outputFormat: 'Maximum achievable value.',
    constraintsText: '1 <= N <= 500, 0 <= W <= 10^4',
    difficultyLevel: 6,
    expectedTimeComplexity: 'O(N * W)',
    expectedSpaceComplexity: 'O(W)',
    tags: ['dp', 'knapsack'],
    sampleTests: [{ input: '3 4\n1 1\n2 3\n3 4', output: '5' }],
    hiddenTests: [
      { input: '2 0\n1 10\n2 20', output: '0', isBoundary: true },
      { input: '3 3\n4 100\n5 200\n6 300', output: '0', isBoundary: true },
    ],
    hints: [
      'State `dp[w]` = best value achievable using capacity at most `w`.',
      'For each item `(wt, val)`, update `w` from `W` **DOWN** to `wt`!',
      'Iterating backwards prevents using the same item more than once.',
    ],
    solution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    int n, W; cin >> n >> W;
    vector<long long> dp(W + 1, 0);
    for (int i = 0; i < n; ++i) {
        int wt; long long val;
        cin >> wt >> val;
        for (int w = W; w >= wt; --w) {
            dp[w] = max(dp[w], dp[w - wt] + val);
        }
    }
    cout << dp[W] << '\\n';
    return 0;
}`,
    intuition: 'Reverse-capacity iteration compresses 2D Knapsack DP cleanly to 1D.',
    pseudocode: 'dp[0..W]=0; for each (wt,val): for w=W down to wt dp[w]=max(dp[w], dp[w-wt]+val)',
    dryRunMarkdown: 'Pick `(1,1)` + `(3,4)` = weight `4`, value `5`.',
  },
  {
    code: 'CPP-909',
    topicSlug: 'graphs-greedy-dp',
    subtopicSlug: 'dp-core',
    title: 'Coin Change — Minimum Coins',
    statement: 'Given `N` coin denominations (infinite supply of each) and target amount `A`, output the minimum number of coins needed to form `A`, or `-1` if impossible.',
    inputFormat: 'Line 1: `N A`. Line 2: `N` positive coin values.',
    outputFormat: 'Minimum coin count or `-1`.',
    constraintsText: '1 <= N <= 100, 0 <= A <= 10^4',
    difficultyLevel: 5,
    expectedTimeComplexity: 'O(N * A)',
    expectedSpaceComplexity: 'O(A)',
    tags: ['dp', 'unbounded-knapsack', 'coin-change'],
    sampleTests: [
      { input: '3 11\n1 2 5', output: '3' },
      { input: '1 3\n2', output: '-1' },
    ],
    hiddenTests: [{ input: '2 0\n5 10', output: '0', isBoundary: true }],
    hints: [
      'Greedy fails on denominations like `{1, 3, 4}` for target `6` (greedy gives 3 coins; optimal is `3+3` = 2!).',
      'Use bottom-up DP: `dp[x] = min(dp[x], dp[x - coin] + 1)`.',
      'Initialize `dp` with `INF = A + 1` and `dp[0] = 0`.',
    ],
    solution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    int n, A; cin >> n >> A;
    vector<int> coins(n);
    for (int i = 0; i < n; ++i) cin >> coins[i];
    const int INF = A + 1;
    vector<int> dp(A + 1, INF);
    dp[0] = 0;
    for (int x = 1; x <= A; ++x) {
        for (int c : coins) {
            if (c <= x && dp[x - c] + 1 < dp[x]) dp[x] = dp[x - c] + 1;
        }
    }
    cout << (dp[A] >= INF ? -1 : dp[A]) << '\\n';
    return 0;
}`,
    intuition: 'Bottom-up DP explores every valid transition rather than trusting a brittle greedy choice.',
    pseudocode: 'dp[0]=0, rest=INF; for x=1..A for c in coins: dp[x]=min(dp[x], dp[x-c]+1)',
    dryRunMarkdown: '`11 = 5 + 5 + 1` -> `3` coins.',
  },

  // ==================== STAGE 10: ADVANCED PROBLEM SOLVING ====================
  {
    code: 'CPP-1001',
    topicSlug: 'two-ptr-sliding-prefix',
    subtopicSlug: 'two-ptr-window',
    title: 'Longest Subarray with Sum <= K',
    statement: 'Given `N` non-negative integers and budget `K`, find the length of the longest contiguous subarray whose sum is `<= K`.',
    inputFormat: 'Line 1: `N K`. Line 2: `N` non-negative integers.',
    outputFormat: 'Maximum subarray length.',
    constraintsText: '1 <= N <= 2*10^5, 0 <= a[i] <= 10^9, 0 <= K <= 10^14',
    difficultyLevel: 5,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['sliding-window', 'two-pointers'],
    sampleTests: [{ input: '6 7\n2 1 3 1 1 5', output: '4' }],
    hiddenTests: [
      { input: '3 0\n1 2 3', output: '0', isBoundary: true },
      { input: '3 10\n2 2 2', output: '3', isBoundary: true },
    ],
    hints: [
      'Because all numbers are **non-negative**, expanding right increases sum and shrinking left decreases sum monotonically!',
      'Expand `r`, add `a[r]`, then `while (sum > k) sum -= a[l++];`.',
      'Update `best = max(best, r - l + 1)`.',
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
    int l = 0, best = 0;
    long long sum = 0;
    for (int r = 0; r < n; ++r) {
        sum += a[r];
        while (l <= r && sum > k) sum -= a[l++];
        best = max(best, r - l + 1);
    }
    cout << best << '\\n';
    return 0;
}`,
    intuition: 'Each index enters and leaves the window at most once, yielding strictly O(N) runtime.',
    pseudocode: 'expand r; while sum>k shrink l; best=max(best, r-l+1)',
    dryRunMarkdown: '`[2,1,3,1]` sums to `7` (length `4`).',
  },
  {
    code: 'CPP-1002',
    topicSlug: 'two-ptr-sliding-prefix',
    subtopicSlug: 'prefix-diff',
    title: 'Range Add Updates (Difference Array)',
    statement: 'Start with an array of `N` zeros. Apply `Q` range-add updates `[l, r, v]` (0-indexed inclusive), then print the final array.',
    inputFormat: 'Line 1: `N Q`. Next `Q` lines: `l r v`.',
    outputFormat: 'Final array of `N` integers.',
    constraintsText: '1 <= N, Q <= 2*10^5, |v| <= 10^9',
    difficultyLevel: 5,
    expectedTimeComplexity: 'O(N + Q)',
    expectedSpaceComplexity: 'O(N)',
    tags: ['difference-array', 'prefix-sums'],
    sampleTests: [{ input: '5 3\n1 3 2\n2 4 3\n0 1 -1', output: '-1 1 5 5 3' }],
    hiddenTests: [{ input: '1 1\n0 0 9', output: '9', isBoundary: true }],
    hints: [
      'Applying each update with an inner loop takes O(N * Q) — TLE!',
      'Use a difference array of size `N + 1`: `diff[l] += v; diff[r + 1] -= v;`.',
      'Take one prefix-sum pass at the end to materialize the final array.',
    ],
    solution: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q; cin >> n >> q;
    vector<long long> diff(n + 1, 0);
    while (q--) {
        int l, r; long long v;
        cin >> l >> r >> v;
        diff[l] += v;
        diff[r + 1] -= v;
    }
    long long cur = 0;
    for (int i = 0; i < n; ++i) {
        cur += diff[i];
        if (i) cout << ' ';
        cout << cur;
    }
    cout << '\\n';
    return 0;
}`,
    intuition: 'Recording only interval boundary deltas turns every range update into O(1).',
    pseudocode: 'diff[l]+=v; diff[r+1]-=v; prefix sum to output',
    dryRunMarkdown: '`diff = [-1, +2, +3, +1, -2, -3]` -> prefix `[-1, 1, 5, 5, 3]`? Wait: `0: -1`, `1: +2`, `2: +3`, `3: 0`, `4: -2`, `5: -3`: `[-1,1,4,4,2]`? Let us check sample: `[0,2,2,2,0] + [0,0,3,3,3] + [-1,-1,0,0,0] = [-1,1,5,5,3]`! Diff at index 1 is `+2`, index 2 is `+3`, index 4 is `-2`, index 2 also `-(-1)=+1` -> index 2 is `+4`! Wait `cur`: `-1, -1+2=1, 1+4=5, 5+0=5, 5-2=3`! Exact match!',
  },
  {
    code: 'CPP-1003',
    topicSlug: 'bits-monotonic-bsearch-ans',
    subtopicSlug: 'bit-tricks',
    title: 'Single Unique Element (XOR)',
    statement: 'Given `N` integers (`N` odd) where every integer appears exactly twice except one, find the unique integer in O(N) time and O(1) space.',
    inputFormat: 'Line 1: `N`. Line 2: `N` integers.',
    outputFormat: 'The single unique integer.',
    constraintsText: '1 <= N <= 2*10^5, |a[i]| <= 10^12',
    difficultyLevel: 4,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(1)',
    tags: ['bit-manipulation', 'xor'],
    sampleTests: [{ input: '5\n4 1 2 1 2', output: '4' }],
    hiddenTests: [{ input: '1\n-9999999999', output: '-9999999999', isBoundary: true }],
    hints: [
      'Bitwise XOR properties: `x ^ x = 0`, `x ^ 0 = x`, commutative and associative!',
      'XOR all numbers together — all duplicate pairs annihilate each other.',
    ],
    solution: `#include <iostream>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n; cin >> n;
    long long ans = 0, x;
    for (int i = 0; i < n; ++i) { cin >> x; ans ^= x; }
    cout << ans << '\\n';
    return 0;
}`,
    intuition: 'XOR cancellation finds the lone element without sorting or hash maps.',
    pseudocode: 'ans=0; for each x: ans ^= x; print ans',
    dryRunMarkdown: '`4 ^ (1^1) ^ (2^2) = 4`.',
  },
  {
    code: 'CPP-1004',
    topicSlug: 'bits-monotonic-bsearch-ans',
    subtopicSlug: 'mono-bsearch',
    title: 'Next Greater Element to the Right',
    statement: 'Given an array of `N` integers, for each position `i`, output the first strictly greater element to its right (or `-1` if none exists).',
    inputFormat: 'Line 1: `N`. Line 2: `N` integers.',
    outputFormat: '`N` space-separated answers.',
    constraintsText: '1 <= N <= 2*10^5',
    difficultyLevel: 6,
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(N)',
    tags: ['monotonic-stack', 'arrays'],
    sampleTests: [{ input: '4\n4 5 2 25', output: '5 25 25 -1' }],
    hiddenTests: [
      { input: '4\n9 7 5 1', output: '-1 -1 -1 -1', isBoundary: true },
      { input: '1\n3', output: '-1', isBoundary: true },
    ],
    hints: [
      'Walk from right to left (`i = n - 1` down to `0`) maintaining a strictly decreasing stack.',
      'Pop elements `<= a[i]` because they can never be the next greater for anything left of `i`.',
      'Top of stack (if non-empty) is the answer; then push `a[i]`.',
    ],
    solution: `#include <iostream>
#include <stack>
#include <vector>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n; cin >> n;
    vector<long long> a(n), ans(n, -1);
    for (int i = 0; i < n; ++i) cin >> a[i];
    stack<long long> st;
    for (int i = n - 1; i >= 0; --i) {
        while (!st.empty() && st.top() <= a[i]) st.pop();
        if (!st.empty()) ans[i] = st.top();
        st.push(a[i]);
    }
    for (int i = 0; i < n; ++i) {
        if (i) cout << ' ';
        cout << ans[i];
    }
    cout << '\\n';
    return 0;
}`,
    intuition: 'Dominated elements are popped once and discarded forever, giving amortized O(N) time.',
    pseudocode: 'walk right-to-left; pop <= a[i]; record top or -1; push a[i]',
    dryRunMarkdown: '`25->-1`, `2->25`, `5->25`, `4->5`.',
  },
  {
    code: 'CPP-1005',
    topicSlug: 'bits-monotonic-bsearch-ans',
    subtopicSlug: 'mono-bsearch',
    title: 'Minimum Eating Speed (Binary Search on Answer)',
    statement: 'There are `N` piles of apples `p[i]`. You must finish all piles within `H` hours. Each hour, pick one pile and eat at most `K` apples from it. Find the minimum integer speed `K >= 1`.',
    inputFormat: 'Line 1: `N H`. Line 2: `N` positive integers.',
    outputFormat: 'Minimum integer eating speed `K`.',
    constraintsText: '1 <= N <= H <= 10^5, 1 <= p[i] <= 10^9',
    difficultyLevel: 6,
    expectedTimeComplexity: 'O(N log max(p))',
    expectedSpaceComplexity: 'O(N)',
    tags: ['binary-search-on-answer', 'monotonic'],
    sampleTests: [{ input: '4 8\n3 6 7 11', output: '4' }],
    hiddenTests: [
      { input: '5 5\n30 11 23 4 20', output: '30', isBoundary: true },
      { input: '1 10\n5', output: '1', isBoundary: true },
    ],
    hints: [
      'Feasibility `hoursNeeded(k) <= H` is monotonic: if speed `k` works, every speed `> k` also works!',
      'Search range: `lo = 1`, `hi = max(p)`.',
      'Compute hours per pile with integer ceiling: `(p + k - 1) / k` using `long long`!',
    ],
    solution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n; long long H;
    cin >> n >> H;
    vector<long long> p(n);
    long long hi = 1;
    for (int i = 0; i < n; ++i) { cin >> p[i]; hi = max(hi, p[i]); }
    long long lo = 1, ans = hi;
    while (lo <= hi) {
        long long mid = lo + (hi - lo) / 2;
        long long hrs = 0;
        for (long long x : p) {
            hrs += (x / mid) + (x % mid != 0 ? 1 : 0);
            if (hrs > H) break;
        }
        if (hrs <= H) { ans = mid; hi = mid - 1; }
        else lo = mid + 1;
    }
    cout << ans << '\\n';
    return 0;
}`,
    intuition: 'Whenever feasibility flips from false→true monotonically, binary search finds the exact threshold.',
    pseudocode: 'binary search k in [1, max(p)] minimizing k with sum(ceil(p[i]/k)) <= H',
    dryRunMarkdown: '`k=4`: `1+2+2+3 = 8 <= 8`; `k=3`: `1+2+3+4 = 10 > 8` -> `4`.',
  },
  {
    code: 'CPP-1006',
    topicSlug: 'dsu-topo-shortest-adv-dp',
    subtopicSlug: 'dsu-topo',
    title: 'Dynamic Connectivity with DSU',
    statement: 'Maintain `N` initially isolated nodes (`1..N`). Handle `Q` queries: `U a b` (union components of `a` and `b`) and `C a b` (print `YES` if connected, else `NO`).',
    inputFormat: 'Line 1: `N Q`. Next `Q` lines: `U a b` or `C a b`.',
    outputFormat: 'For each `C` query, print `YES` or `NO`.',
    constraintsText: '1 <= N, Q <= 2*10^5',
    difficultyLevel: 6,
    expectedTimeComplexity: 'O(Q alpha(N))',
    expectedSpaceComplexity: 'O(N)',
    tags: ['dsu', 'union-find', 'path-compression'],
    sampleTests: [{ input: '5 5\nU 1 2\nU 2 3\nC 1 3\nC 1 4\nU 3 4', output: 'YES\nNO' }],
    hiddenTests: [{ input: '2 2\nC 1 1\nC 1 2', output: 'YES\nNO', isBoundary: true }],
    hints: [
      'Implement **path compression** inside `find(x)` and **union by rank/size** inside `unite(a, b)`.',
      'Two nodes are connected iff `find(a) == find(b)`.',
    ],
    solution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
struct DSU {
    vector<int> p, r;
    explicit DSU(int n) : p(n + 1), r(n + 1, 0) {
        for (int i = 0; i <= n; ++i) p[i] = i;
    }
    int find(int x) { return p[x] == x ? x : p[x] = find(p[x]); }
    void unite(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return;
        if (r[a] < r[b]) swap(a, b);
        p[b] = a;
        if (r[a] == r[b]) r[a]++;
    }
};
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q; cin >> n >> q;
    DSU dsu(n);
    while (q--) {
        char op; int a, b; cin >> op >> a >> b;
        if (op == 'U') dsu.unite(a, b);
        else cout << (dsu.find(a) == dsu.find(b) ? "YES" : "NO") << '\\n';
    }
    return 0;
}`,
    intuition: 'Path compression + union by rank keeps trees practically flat (inverse Ackermann time).',
    pseudocode: 'find with path compression; unite by rank; answer find(a)==find(b)',
    dryRunMarkdown: '`U 1 2, U 2 3` merges `{1,2,3}`; `C 1 4` returns `NO`.',
  },
  {
    code: 'CPP-1007',
    topicSlug: 'dsu-topo-shortest-adv-dp',
    subtopicSlug: 'dsu-topo',
    title: 'Lexicographical Topological Sort (Kahn)',
    statement: 'Given a directed graph with `N` nodes (`1..N`) and `M` edges `u -> v`, output the lexicographically smallest topological ordering, or `CYCLE` if none exists.',
    inputFormat: 'Line 1: `N M`. Next `M` lines: `u v`.',
    outputFormat: 'Space-separated node order, or `CYCLE`.',
    constraintsText: '1 <= N <= 10^5, 0 <= M <= 2*10^5',
    difficultyLevel: 7,
    expectedTimeComplexity: 'O((N + M) log N)',
    expectedSpaceComplexity: 'O(N + M)',
    tags: ['topological-sort', 'kahn', 'priority-queue'],
    sampleTests: [
      { input: '4 3\n1 2\n1 3\n3 4', output: '1 2 3 4' },
      { input: '2 2\n1 2\n2 1', output: 'CYCLE' },
    ],
    hiddenTests: [{ input: '3 0', output: '1 2 3', isBoundary: true }],
    hints: [
      'Use Kahn’s algorithm tracking `indegree[v]`.',
      'Replace the normal FIFO queue with a **min-heap** (`priority_queue<..., greater<int>>`) to guarantee lexicographically smallest order!',
      'If `order.size() < N`, the graph contains a directed cycle.',
    ],
    solution: `#include <iostream>
#include <vector>
#include <queue>
#include <functional>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m; cin >> n >> m;
    vector<vector<int>> adj(n + 1);
    vector<int> indeg(n + 1, 0);
    for (int i = 0; i < m; ++i) {
        int u, v; cin >> u >> v;
        adj[u].push_back(v);
        indeg[v]++;
    }
    priority_queue<int, vector<int>, greater<int>> pq;
    for (int i = 1; i <= n; ++i) if (indeg[i] == 0) pq.push(i);
    vector<int> order;
    while (!pq.empty()) {
        int u = pq.top(); pq.pop();
        order.push_back(u);
        for (int v : adj[u]) {
            if (--indeg[v] == 0) pq.push(v);
        }
    }
    if (static_cast<int>(order.size()) < n) {
        cout << "CYCLE\\n";
    } else {
        for (int i = 0; i < n; ++i) {
            if (i) cout << ' ';
            cout << order[i];
        }
        cout << '\\n';
    }
    return 0;
}`,
    intuition: 'Always popping the smallest ready vertex yields the lexicographically minimal DAG schedule.',
    pseudocode: 'min-heap of indeg==0 nodes; pop, append, decrement neighbors; check size==N',
    dryRunMarkdown: 'Graph `1->2, 1->3, 3->4` emits `1, 2, 3, 4`.',
  },
  {
    code: 'CPP-1008',
    topicSlug: 'dsu-topo-shortest-adv-dp',
    subtopicSlug: 'shortest-adv-dp',
    title: 'Dijkstra Single-Source Shortest Paths',
    statement: 'Given a directed graph with `N` vertices (`1..N`), `M` non-negative weighted edges `(u, v, w)`, and source `S`, output the shortest distance from `S` to every vertex `1..N` (`-1` if unreachable).',
    inputFormat: 'Line 1: `N M S`. Next `M` lines: `u v w`.',
    outputFormat: '`N` space-separated shortest distances.',
    constraintsText: '1 <= N <= 10^5, 0 <= M <= 2*10^5, 0 <= w <= 10^9',
    difficultyLevel: 7,
    expectedTimeComplexity: 'O((N + M) log N)',
    expectedSpaceComplexity: 'O(N + M)',
    tags: ['dijkstra', 'shortest-path', 'graphs'],
    sampleTests: [{ input: '4 4 1\n1 2 1\n1 3 4\n2 3 2\n3 4 1', output: '0 1 3 4' }],
    hiddenTests: [{ input: '3 1 1\n1 2 5', output: '0 5 -1', isBoundary: true }],
    hints: [
      'Use `long long` distances initialized to `LLONG_MAX / 4` (never `INT_MAX`!).',
      'Min-heap stores `(dist, node)`.',
      'ALWAYS skip stale heap entries: `if (d != dist[u]) continue;`.',
    ],
    solution: `#include <iostream>
#include <vector>
#include <queue>
#include <functional>
#include <climits>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m, s; cin >> n >> m >> s;
    vector<vector<pair<int, long long>>> adj(n + 1);
    for (int i = 0; i < m; ++i) {
        int u, v; long long w; cin >> u >> v >> w;
        adj[u].push_back({v, w});
    }
    const long long INF = LLONG_MAX / 4;
    vector<long long> dist(n + 1, INF);
    priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<pair<long long, int>>> pq;
    dist[s] = 0;
    pq.push({0, s});
    while (!pq.empty()) {
        auto top = pq.top(); pq.pop();
        long long d = top.first;
        int u = top.second;
        if (d != dist[u]) continue;
        for (const auto& e : adj[u]) {
            int v = e.first; long long w = e.second;
            if (d + w < dist[v]) {
                dist[v] = d + w;
                pq.push({dist[v], v});
            }
        }
    }
    for (int i = 1; i <= n; ++i) {
        if (i > 1) cout << ' ';
        cout << (dist[i] >= INF ? -1 : dist[i]);
    }
    cout << '\\n';
    return 0;
}`,
    intuition: 'Greedy relaxation via min-heap settles each non-negative-weight node permanently on first pop.',
    pseudocode: 'dist=INF, dist[s]=0; min-heap pop (d,u); skip if stale; relax outgoing edges',
    dryRunMarkdown: '`1->2(1)->3(3)->4(4)` beats direct `1->3(4)`.',
  },
  {
    code: 'CPP-1009',
    topicSlug: 'dsu-topo-shortest-adv-dp',
    subtopicSlug: 'shortest-adv-dp',
    title: 'Longest Increasing Subsequence O(N log N)',
    statement: 'Given an array of `N` integers, find the length of the longest **strictly** increasing subsequence.',
    inputFormat: 'Line 1: `N`. Line 2: `N` integers.',
    outputFormat: 'Length of LIS.',
    constraintsText: '1 <= N <= 2*10^5, |a[i]| <= 10^9',
    difficultyLevel: 7,
    expectedTimeComplexity: 'O(N log N)',
    expectedSpaceComplexity: 'O(N)',
    tags: ['dp', 'lis', 'patience-sorting', 'binary-search'],
    sampleTests: [{ input: '8\n10 9 2 5 3 7 101 18', output: '4' }],
    hiddenTests: [
      { input: '4\n5 5 5 5', output: '1', isBoundary: true },
      { input: '1\n42', output: '1', isBoundary: true },
    ],
    hints: [
      'Classic `dp[i]` runs in O(N^2) — too slow for `N = 2*10^5`!',
      'Maintain `tails[len]` = smallest possible tail value of a strictly increasing subsequence of length `len + 1`.',
      'For each `x`, find `it = lower_bound(tails.begin(), tails.end(), x)` (strictly increasing uses `lower_bound`, non-decreasing uses `upper_bound`!).',
    ],
    solution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n; cin >> n;
    vector<long long> tails;
    for (int i = 0; i < n; ++i) {
        long long x; cin >> x;
        auto it = lower_bound(tails.begin(), tails.end(), x);
        if (it == tails.end()) tails.push_back(x);
        else *it = x;
    }
    cout << tails.size() << '\\n';
    return 0;
}`,
    bruteForce: {
      title: 'Quadratic DP',
      summary: 'dp[i] = 1 + max(dp[j]) for j < i and a[j] < a[i].',
      timeComplexity: 'O(N^2)',
      spaceComplexity: 'O(N)',
    },
    intuition: 'Keeping the smallest tail per subsequence length maximizes room for future extensions.',
    pseudocode: 'for x: replace lower_bound(tails, x) with x (or push_back); print tails.size()',
    dryRunMarkdown: '`[2,3,7,18]` has length `4`.',
  },
  {
    code: 'CPP-1010',
    topicSlug: 'dsu-topo-shortest-adv-dp',
    subtopicSlug: 'shortest-adv-dp',
    title: 'Edit Distance (Levenshtein DP)',
    statement: 'Given two strings `a` and `b`, compute the minimum number of operations (insert, delete, or replace one character) to transform `a` into `b`.',
    inputFormat: 'Two space-separated lowercase strings `a` and `b`.',
    outputFormat: 'Minimum edit distance.',
    constraintsText: '1 <= |a|, |b| <= 1000',
    difficultyLevel: 8,
    expectedTimeComplexity: 'O(|a| * |b|)',
    expectedSpaceComplexity: 'O(|b|)',
    tags: ['dp', 'strings', 'edit-distance'],
    sampleTests: [
      { input: 'horse ros', output: '3' },
      { input: 'intention execution', output: '5' },
    ],
    hiddenTests: [
      { input: 'abc abc', output: '0', isBoundary: true },
      { input: 'a b', output: '1', isBoundary: true },
    ],
    hints: [
      'State `dp[i][j]` = edit distance between prefixes `a[0..i-1]` and `b[0..j-1]`.',
      'If `a[i-1] == b[j-1]`, copy `dp[i-1][j-1]`.',
      'Otherwise take `1 + min({dp[i-1][j], dp[i][j-1], dp[i-1][j-1]})`.',
    ],
    solution: `#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    string a, b; cin >> a >> b;
    int n = static_cast<int>(a.size()), m = static_cast<int>(b.size());
    vector<int> prev(m + 1), cur(m + 1);
    for (int j = 0; j <= m; ++j) prev[j] = j;
    for (int i = 1; i <= n; ++i) {
        cur[0] = i;
        for (int j = 1; j <= m; ++j) {
            if (a[i - 1] == b[j - 1]) cur[j] = prev[j - 1];
            else cur[j] = 1 + min(prev[j - 1], min(prev[j], cur[j - 1]));
        }
        swap(prev, cur);
    }
    cout << prev[m] << '\\n';
    return 0;
}`,
    intuition: 'Rolling two rows cuts 2D string DP memory down to O(|b|).',
    pseudocode: 'if match prev[j-1] else 1+min(replace,delete,insert)',
    dryRunMarkdown: '`horse -> rorse -> rose -> ros` = `3` operations.',
  },
];
