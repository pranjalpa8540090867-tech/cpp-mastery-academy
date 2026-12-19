import type { DryRunStep, SyntaxExample } from '../../shared/types.js';

export interface SeedStage {
  slug: string;
  stageNumber: number;
  title: string;
  description: string;
  icon: string;
}

export interface SeedTopic {
  stageSlug: string;
  slug: string;
  title: string;
  summary: string;
  orderIndex: number;
  minPracticeRequired: number;
  masteryAccuracyThreshold: number;
  subtopics: { slug: string; title: string; description: string }[];
  lessonMarkdown: string;
  syntaxExamples: SyntaxExample[];
  dryRun: DryRunStep[];
  commonPitfalls: string[];
}

export interface SeedQuestion {
  code: string;
  topicSlug: string;
  subtopicSlug?: string;
  title: string;
  statement: string;
  inputFormat: string;
  outputFormat: string;
  constraintsText: string;
  difficultyLevel: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  expectedTimeComplexity: string;
  expectedSpaceComplexity: string;
  tags: string[];
  starterCode?: string;
  sampleTests: { input: string; output: string; explanation?: string }[];
  hiddenTests: { input: string; output: string; isBoundary?: boolean }[];
  hints: string[];
  solution: string;
  bruteForce?: {
    title: string;
    summary: string;
    timeComplexity: string;
    spaceComplexity: string;
    code?: string;
  };
  improved?: {
    title: string;
    summary: string;
    timeComplexity: string;
    spaceComplexity: string;
  };
  intuition: string;
  pseudocode: string;
  dryRunMarkdown: string;
  keyTakeaways?: string[];
  commonMistakes?: string[];
}

export interface SeedExternalRef {
  questionCode: string;
  platform:
    | 'Striver A2Z DSA'
    | 'LeetCode'
    | 'HackerRank'
    | 'CodeChef'
    | 'Codeforces'
    | 'GeeksforGeeks'
    | 'CSES'
    | 'AtCoder';
  externalId: string;
  title: string;
  difficultyLabel: string;
  sectionLabel: string;
  url: string;
  conceptTags: string[];
}

export const DEFAULT_STARTER_CODE = `#include <iostream>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    // Write your C++ solution here

    return 0;
}
`;
