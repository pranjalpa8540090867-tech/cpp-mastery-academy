export type UserRole = 'student' | 'admin';

export type CppStandard = 'cpp14' | 'cpp17' | 'cpp20';

export type DifficultyBand = 'easy' | 'medium' | 'hard';

export type SubmissionStatus =
  | 'pending'
  | 'accepted'
  | 'wrong_answer'
  | 'compile_error'
  | 'runtime_error'
  | 'time_limit_exceeded'
  | 'memory_limit_exceeded';

export type QuestionProgressStatus = 'not_started' | 'attempted' | 'solved';

export type VerificationStatus =
  | 'pending_verification'
  | 'ai_reviewed'
  | 'compilation_passed'
  | 'sample_tests_passed'
  | 'full_test_suite_passed'
  | 'verified';

export type TutorMode =
  | 'understand'
  | 'logic'
  | 'pseudocode'
  | 'hint'
  | 'debug'
  | 'explain'
  | 'optimize'
  | 'practice';

export type NoteType = 'note' | 'mistake' | 'syntax' | 'concept' | 'saved_solution';

export type AssessmentType =
  | 'topic'
  | 'module'
  | 'stage'
  | 'mixed'
  | 'timed'
  | 'mock_placement';

export interface UserProfile {
  userId: string;
  email: string;
  role: UserRole;
  displayName: string;
  avatarUrl: string | null;
  experienceLevel: 'absolute_beginner' | 'beginner' | 'intermediate' | 'advanced';
  dailyGoal: number;
  currentStageId: string | null;
  currentTopicId: string | null;
  streakCurrent: number;
  streakLongest: number;
  lastActiveDate: string | null;
  totalXp: number;
  theme: 'dark' | 'light';
  preferredStd: CppStandard;
  onboardingCompleted: boolean;
  createdAt: string;
}

export interface LearningStage {
  id: string;
  slug: string;
  stageNumber: number;
  title: string;
  description: string;
  icon: string;
  orderIndex: number;
  isPublished: boolean;
  topics?: TopicSummary[];
  questionCount?: number;
  solvedCount?: number;
}

export interface SyntaxExample {
  title: string;
  code: string;
  explanation: string;
  output?: string;
}

export interface DryRunStep {
  step: number;
  state: string;
  note: string;
}

export interface TopicSummary {
  id: string;
  stageId: string;
  slug: string;
  title: string;
  summary: string;
  minPracticeRequired: number;
  masteryAccuracyThreshold: number;
  orderIndex: number;
  isPublished: boolean;
  questionCount: number;
  solvedCount: number;
  attemptedCount: number;
  isUnlocked: boolean;
  isMastered: boolean;
  accuracyPct: number;
  assessmentBestScore: number | null;
  subtopics?: Subtopic[];
}

export interface TopicDetail extends TopicSummary {
  stageNumber: number;
  stageTitle: string;
  lessonMarkdown: string;
  syntaxExamples: SyntaxExample[];
  dryRun: DryRunStep[];
  commonPitfalls: string[];
  questions: QuestionListItem[];
}

export interface Subtopic {
  id: string;
  topicId: string;
  slug: string;
  title: string;
  description: string;
  orderIndex: number;
}

export interface QuestionListItem {
  id: string;
  code: string;
  topicId: string;
  topicTitle: string;
  topicSlug: string;
  stageId: string;
  stageNumber: number;
  stageTitle: string;
  subtopicId: string | null;
  subtopicTitle: string | null;
  title: string;
  slug: string;
  difficultyLevel: number;
  difficultyBand: DifficultyBand;
  expectedTimeComplexity: string;
  expectedSpaceComplexity: string;
  tags: string[];
  isPublished: boolean;
  isArchived: boolean;
  verificationStatus: VerificationStatus;
  userStatus: QuestionProgressStatus;
  isSaved: boolean;
  attemptsCount: number;
  bestTimeMs: number | null;
  hintsUsedCount: number;
  externalRefCount: number;
  platforms?: string[];
}

export interface TestCaseDTO {
  id: string;
  questionId: string;
  inputData: string;
  expectedOutput: string;
  explanation: string | null;
  isHidden: boolean;
  isBoundary: boolean;
  orderIndex: number;
  weight: number;
}

export interface HintDTO {
  id: string;
  hintOrder: number;
  category: 'clue' | 'concept' | 'approach' | 'guidance';
  content: string;
}

export interface ApproachDetail {
  title: string;
  summary: string;
  algorithm: string[];
  code: string;
  timeComplexity: string;
  spaceComplexity: string;
  pros?: string;
  cons?: string;
}

export interface EditorialDTO {
  intuition: string;
  bruteForce: ApproachDetail | null;
  improved: ApproachDetail | null;
  optimal: ApproachDetail;
  pseudocode: string;
  dryRunMarkdown: string;
  keyTakeaways: string[];
  commonMistakes: string[];
}

export interface ReferenceSolutionDTO {
  id: string;
  questionId: string;
  label: string;
  languageStd: CppStandard;
  code: string;
  timeComplexity: string;
  spaceComplexity: string;
  explanation: string;
  verificationStatus: VerificationStatus;
  isPrimary: boolean;
  updatedAt: string;
}

export interface ExternalRefDTO {
  id: string;
  questionId: string;
  platform: string;
  externalId: string;
  title: string;
  difficultyLabel: string;
  sectionLabel: string;
  url: string;
  conceptTags: string[];
  attributionNote: string;
}

export interface QuestionDetail extends QuestionListItem {
  statement: string;
  inputFormat: string;
  outputFormat: string;
  constraintsText: string;
  starterCode: string;
  sampleTestCases: TestCaseDTO[];
  hiddenTestCount: number;
  hints: HintDTO[];
  editorial: EditorialDTO | null;
  referenceSolutions: ReferenceSolutionDTO[];
  externalRefs: ExternalRefDTO[];
  relatedQuestions: Pick<
    QuestionListItem,
    'id' | 'code' | 'title' | 'slug' | 'difficultyLevel' | 'difficultyBand' | 'topicTitle' | 'userStatus'
  >[];
  lastCode: string | null;
  isTopicUnlocked: boolean;
}

export interface TestResultDetail {
  index: number;
  isHidden: boolean;
  isBoundary: boolean;
  passed: boolean;
  status: SubmissionStatus;
  executionTimeMs: number;
  memoryKb: number;
  inputPreview?: string;
  expectedPreview?: string;
  actualPreview?: string;
  errorMessage?: string;
}

export interface JudgeRunResult {
  status: SubmissionStatus;
  stdout: string;
  stderr: string;
  compileOutput: string;
  friendlyDiagnostics: CompilerDiagnostic[];
  executionTimeMs: number;
  memoryKb: number;
  providerUsed: string;
  compilerInfo: string;
}

export interface JudgeSubmitResult {
  submissionId: string;
  status: SubmissionStatus;
  passedCount: number;
  totalCount: number;
  executionTimeMs: number;
  memoryKb: number;
  compileOutput: string;
  friendlyDiagnostics: CompilerDiagnostic[];
  testResults: TestResultDetail[];
  providerUsed: string;
  xpAwarded: number;
  wrongAnswerTip?: string | null;
  newlyMasteredTopic: string | null;
  newlyUnlockedTopics: string[];
  newAchievements: string[];
}

export interface CompilerDiagnostic {
  line: number | null;
  column: number | null;
  severity: 'error' | 'warning' | 'note';
  plainTitle: string;
  codeLine?: string;
  raw: string;
  explanation: string;
  fixHint: string;
  wrongExample?: string;
  rightExample?: string;
}

export interface FillBlankSlot {
  id: string;
  placeholder: string;
  clue: string;
  answerHint?: string;
}

export interface FillBlankChallengeDTO {
  id: string;
  code: string;
  title: string;
  topicSlug: string;
  topicTitle: string;
  stageNumber: number;
  difficultyBand: DifficultyBand;
  difficultyLevel: number;
  statement: string;
  inputFormat: string;
  outputFormat: string;
  sampleInput: string;
  sampleOutput: string;
  templateCode: string;
  blanks: FillBlankSlot[];
  conceptNote: string;
  solved: boolean;
  attemptsCount: number;
}

export interface FillBlankSubmitResult {
  passed: boolean;
  status: SubmissionStatus;
  passedCount: number;
  totalCount: number;
  executionTimeMs: number;
  stitchedCode: string;
  compileOutput: string;
  friendlyDiagnostics: CompilerDiagnostic[];
  testResults: TestResultDetail[];
  xpAwarded: number;
}

export interface SubmissionDTO {
  id: string;
  questionId: string;
  questionCode?: string;
  questionTitle?: string;
  code: string;
  languageStd: CppStandard;
  status: SubmissionStatus;
  passedCount: number;
  totalCount: number;
  executionTimeMs: number;
  memoryKb: number;
  compileOutput: string | null;
  isSubmit: boolean;
  timeSpentSec: number;
  hintsUsed: number;
  createdAt: string;
}

export interface TutorResponseDTO {
  id: string;
  mode: TutorMode;
  response: string;
  hintLevel: number | null;
  providerUsed: string;
  isLocalFallback: boolean;
  disclaimer?: string;
  suggestedTopics?: string[];
  createdAt: string;
}

export interface VerificationRunDTO {
  id: string;
  referenceSolutionId: string;
  questionId: string;
  status: VerificationStatus;
  generatorNotes: string;
  auditorReport: {
    passed: boolean;
    summary: string;
    risks: string[];
    edgeCasesChecked: string[];
    agentProvider: string;
  };
  testEngineerCases: {
    input: string;
    expected?: string;
    category: string;
    passed?: boolean;
  }[];
  compileOk: boolean;
  compileOutput: string;
  samplePassed: number;
  sampleTotal: number;
  hiddenPassed: number;
  hiddenTotal: number;
  boundaryPassed: number;
  boundaryTotal: number;
  overflowCheckOk: boolean;
  maxTimeMs: number;
  providerUsed: string;
  createdAt: string;
}

export interface RevisionItemDTO {
  id: string;
  questionId: string;
  questionCode: string;
  questionTitle: string;
  questionSlug: string;
  topicTitle: string;
  difficultyLevel: number;
  difficultyBand: DifficultyBand;
  reason: 'wrong_answer' | 'hint_heavy' | 'manual' | 'assessment_miss';
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  dueDate: string;
  lastReviewedAt: string | null;
  resolved: boolean;
}

export interface NoteDTO {
  id: string;
  questionId: string | null;
  questionCode?: string | null;
  questionTitle?: string | null;
  topicId: string | null;
  topicTitle?: string | null;
  noteType: NoteType;
  title: string;
  content: string;
  codeSnippet: string | null;
  tags: string[];
  isPinned: boolean;
  updatedAt: string;
}

export interface AssessmentItem {
  id: string;
  kind: 'mcq' | 'coding';
  questionId?: string;
  questionCode?: string;
  questionTitle?: string;
  prompt: string;
  options?: string[];
  correctOptionIndex?: number;
  explanation?: string;
  conceptTag: string;
  points: number;
}

export interface AssessmentDTO {
  id: string;
  slug: string;
  title: string;
  description: string;
  assessmentType: AssessmentType;
  stageId: string | null;
  topicId: string | null;
  timeLimitMin: number;
  passScorePct: number;
  itemCount: number;
  bestScorePct: number | null;
  attemptCount: number;
  passed: boolean;
}

export interface DashboardDTO {
  profile: UserProfile;
  overallProgressPct: number;
  totalQuestions: number;
  solvedCount: number;
  attemptedCount: number;
  easySolved: number;
  easyTotal: number;
  mediumSolved: number;
  mediumTotal: number;
  hardSolved: number;
  hardTotal: number;
  accuracyPct: number;
  timeSpentMin: number;
  todaySolved: number;
  pendingRevisionsCount: number;
  currentStage: { id: string; stageNumber: number; title: string } | null;
  currentTopic: { id: string; slug: string; title: string } | null;
  weeklyActivity: { date: string; label: string; solved: number; submissions: number; minutes: number }[];
  topicPerformance: {
    topicId: string;
    topicTitle: string;
    stageNumber: number;
    solved: number;
    total: number;
    accuracyPct: number;
    isMastered: boolean;
    isUnlocked: boolean;
  }[];
  weakAreas: { topicId: string; topicTitle: string; reason: string; accuracyPct: number }[];
  recentSubmissions: SubmissionDTO[];
  recommendedNext: Pick<
    QuestionListItem,
    'id' | 'code' | 'title' | 'slug' | 'topicTitle' | 'difficultyLevel' | 'difficultyBand'
  > | null;
  achievements: { code: string; title: string; description: string; icon: string; unlockedAt: string }[];
  systemStatus: {
    dbProvider: string;
    runnerProvider: string;
    aiProvider: string;
    compilerInfo: string;
  };
}
