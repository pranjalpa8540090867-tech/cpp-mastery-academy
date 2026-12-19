import crypto from 'node:crypto';
import type { DbAdapter } from './adapter.js';
import { config } from '../config.js';
import { hashPassword, initializeUserMastery } from '../services/authService.js';
import { slugify } from '../middleware/validate.js';
import { SEED_STAGES, SEED_TOPICS } from '../seeds/curriculum.js';
import { DEFAULT_STARTER_CODE, type SeedQuestion } from '../seeds/types.js';
import { QUESTIONS_PART_1 } from '../seeds/questions_part1.js';
import { QUESTIONS_PART_2 } from '../seeds/questions_part2.js';
import { QUESTIONS_PART_3 } from '../seeds/questions_part3.js';
import { QUESTIONS_PART_4 } from '../seeds/questions_part4.js';
import { QUESTIONS_PART_5 } from '../seeds/questions_part5.js';
import { QUESTIONS_PART_6 } from '../seeds/questions_part6.js';
import { SEED_EXTERNAL_REFS } from '../seeds/externalRefs.js';
import { SEED_ASSESSMENTS } from '../seeds/assessments.js';

export const ALL_SEED_QUESTIONS: SeedQuestion[] = [
  ...QUESTIONS_PART_1,
  ...QUESTIONS_PART_2,
  ...QUESTIONS_PART_3,
  ...QUESTIONS_PART_4,
  ...QUESTIONS_PART_5,
  ...QUESTIONS_PART_6,
];

function stableId(seed: string): string {
  const hash = crypto.createHash('sha256').update(`cma:${seed}`).digest('hex');
  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-4${hash.slice(13, 16)}-a${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
}

export async function runSeed(db: DbAdapter): Promise<{
  stages: number;
  topics: number;
  questions: number;
  externalRefs: number;
  assessments: number;
}> {
  const stageIdMap = new Map<string, string>();
  const topicIdMap = new Map<string, string>();
  const subtopicIdMap = new Map<string, string>();
  const questionIdMap = new Map<string, string>();

  // 1. Seed Stages
  for (const s of SEED_STAGES) {
    const id = stableId(`stage:${s.slug}`);
    stageIdMap.set(s.slug, id);
    await db.execute(
      `INSERT INTO learning_stages (id, slug, stage_number, title, description, icon, order_index, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)
       ON CONFLICT (slug) DO UPDATE SET
         title = excluded.title, description = excluded.description, icon = excluded.icon`,
      [id, s.slug, s.stageNumber, s.title, s.description, s.icon, s.stageNumber]
    );
    const row = await db.queryOne<{ id: string }>(`SELECT id FROM learning_stages WHERE slug = ?`, [s.slug]);
    if (row) stageIdMap.set(s.slug, row.id);
  }

  // 2. Seed Topics & Subtopics
  for (const t of SEED_TOPICS) {
    const stageId = stageIdMap.get(t.stageSlug);
    if (!stageId) continue;
    const id = stableId(`topic:${t.slug}`);
    await db.execute(
      `INSERT INTO topics (
        id, stage_id, slug, title, summary, lesson_markdown, syntax_examples_json,
        dry_run_json, common_pitfalls_json, min_practice_required, mastery_accuracy_threshold,
        order_index, is_published
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
      ON CONFLICT (slug) DO UPDATE SET
        title = excluded.title,
        summary = excluded.summary,
        lesson_markdown = excluded.lesson_markdown,
        syntax_examples_json = excluded.syntax_examples_json,
        dry_run_json = excluded.dry_run_json,
        common_pitfalls_json = excluded.common_pitfalls_json`,
      [
        id,
        stageId,
        t.slug,
        t.title,
        t.summary,
        t.lessonMarkdown,
        JSON.stringify(t.syntaxExamples),
        JSON.stringify(t.dryRun),
        JSON.stringify(t.commonPitfalls),
        t.minPracticeRequired,
        t.masteryAccuracyThreshold,
        t.orderIndex,
      ]
    );
    const row = await db.queryOne<{ id: string }>(`SELECT id FROM topics WHERE slug = ?`, [t.slug]);
    const actualTopicId = row?.id ?? id;
    topicIdMap.set(t.slug, actualTopicId);

    for (let i = 0; i < t.subtopics.length; i++) {
      const st = t.subtopics[i];
      const stId = stableId(`subtopic:${t.slug}:${st.slug}`);
      await db.execute(
        `INSERT INTO subtopics (id, topic_id, slug, title, description, order_index)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT (topic_id, slug) DO NOTHING`,
        [stId, actualTopicId, st.slug, st.title, st.description, i]
      );
      const stRow = await db.queryOne<{ id: string }>(
        `SELECT id FROM subtopics WHERE topic_id = ? AND slug = ?`,
        [actualTopicId, st.slug]
      );
      if (stRow) subtopicIdMap.set(`${t.slug}:${st.slug}`, stRow.id);
    }
  }

  // 3. Seed Questions, Test Cases, Hints, Editorials, Reference Solutions
  for (const q of ALL_SEED_QUESTIONS) {
    const topicId = topicIdMap.get(q.topicSlug);
    if (!topicId) continue;
    const subtopicId = q.subtopicSlug ? subtopicIdMap.get(`${q.topicSlug}:${q.subtopicSlug}`) ?? null : null;
    const slug = slugify(`${q.code}-${q.title}`);
    const band = q.difficultyLevel <= 3 ? 'easy' : q.difficultyLevel <= 6 ? 'medium' : 'hard';
    const qId = stableId(`question:${q.code}`);

    const existing = await db.queryOne<{ id: string }>(`SELECT id FROM questions WHERE code = ?`, [q.code]);
    if (existing) {
      questionIdMap.set(q.code, existing.id);
      continue;
    }

    await db.execute(
      `INSERT INTO questions (
        id, code, topic_id, subtopic_id, title, slug, statement, input_format, output_format,
        constraints_text, difficulty_level, difficulty_band, expected_time_complexity,
        expected_space_complexity, starter_code, tags_json, verification_status,
        is_published, is_archived
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending_verification', 1, 0)`,
      [
        qId,
        q.code,
        topicId,
        subtopicId,
        q.title,
        slug,
        q.statement,
        q.inputFormat,
        q.outputFormat,
        q.constraintsText,
        q.difficultyLevel,
        band,
        q.expectedTimeComplexity,
        q.expectedSpaceComplexity,
        q.starterCode || DEFAULT_STARTER_CODE,
        JSON.stringify(q.tags),
      ]
    );
    questionIdMap.set(q.code, qId);

    // Sample + Hidden Test Cases
    let tcIdx = 0;
    for (const tc of q.sampleTests) {
      await db.execute(
        `INSERT INTO test_cases (id, question_id, input_data, expected_output, explanation, is_hidden, is_boundary, order_index, weight)
         VALUES (?, ?, ?, ?, ?, 0, 0, ?, 1)`,
        [stableId(`tc:${q.code}:${tcIdx}`), qId, tc.input, tc.output, tc.explanation ?? null, tcIdx]
      );
      tcIdx++;
    }
    for (const tc of q.hiddenTests) {
      await db.execute(
        `INSERT INTO test_cases (id, question_id, input_data, expected_output, explanation, is_hidden, is_boundary, order_index, weight)
         VALUES (?, ?, ?, ?, NULL, 1, ?, ?, 1)`,
        [stableId(`tc:${q.code}:${tcIdx}`), qId, tc.input, tc.output, tc.isBoundary ? 1 : 0, tcIdx]
      );
      tcIdx++;
    }

    // 4 Progressive Hints
    const cats = ['clue', 'concept', 'approach', 'guidance'] as const;
    for (let h = 0; h < q.hints.length; h++) {
      await db.execute(
        `INSERT INTO hints (id, question_id, hint_order, category, content)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT (question_id, hint_order) DO NOTHING`,
        [stableId(`hint:${q.code}:${h}`), qId, h + 1, cats[h], q.hints[h]]
      );
    }

    // Multi-approach Editorial
    const optimal = {
      title: 'Optimal Approach',
      summary: q.intuition,
      algorithm: q.pseudocode.split('\n').map((s) => s.trim()).filter(Boolean),
      code: q.solution,
      timeComplexity: q.expectedTimeComplexity,
      spaceComplexity: q.expectedSpaceComplexity,
    };
    const bruteForce = q.bruteForce
      ? {
          title: q.bruteForce.title,
          summary: q.bruteForce.summary,
          algorithm: ['Implement the direct baseline simulation or nested scan.'],
          code: q.bruteForce.code || '',
          timeComplexity: q.bruteForce.timeComplexity,
          spaceComplexity: q.bruteForce.spaceComplexity,
        }
      : null;
    const improved = q.improved
      ? {
          title: q.improved.title,
          summary: q.improved.summary,
          algorithm: ['Refine the brute-force bottleneck to lower time or space complexity.'],
          code: '',
          timeComplexity: q.improved.timeComplexity,
          spaceComplexity: q.improved.spaceComplexity,
        }
      : null;

    await db.execute(
      `INSERT INTO editorials (id, question_id, intuition, brute_force_json, improved_json, optimal_json, pseudocode, dry_run_markdown, key_takeaways_json, common_mistakes_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (question_id) DO NOTHING`,
      [
        stableId(`ed:${q.code}`),
        qId,
        q.intuition,
        bruteForce ? JSON.stringify(bruteForce) : null,
        improved ? JSON.stringify(improved) : null,
        JSON.stringify(optimal),
        q.pseudocode,
        q.dryRunMarkdown,
        JSON.stringify(q.keyTakeaways || [`Targets ${q.expectedTimeComplexity} time / ${q.expectedSpaceComplexity} space.`]),
        JSON.stringify(q.commonMistakes || ['Double-check boundary conditions, 64-bit overflow, and output formatting.']),
      ]
    );

    // Primary Reference Solution
    await db.execute(
      `INSERT INTO reference_solutions (id, question_id, label, language_std, code, time_complexity, space_complexity, explanation, verification_status, is_primary)
       VALUES (?, ?, 'Optimal', 'cpp17', ?, ?, ?, ?, 'pending_verification', 1)`,
      [
        stableId(`refsol:${q.code}`),
        qId,
        q.solution,
        q.expectedTimeComplexity,
        q.expectedSpaceComplexity,
        q.intuition,
      ]
    );
  }

  // 4. External Platform Metadata Refs (copyright-safe, idempotent by ID)
  for (let i = 0; i < SEED_EXTERNAL_REFS.length; i++) {
    const ref = SEED_EXTERNAL_REFS[i];
    const qId = questionIdMap.get(ref.questionCode);
    if (!qId) continue;
    await db.execute(
      `INSERT INTO external_problem_refs (id, question_id, platform, external_id, title, difficulty_label, section_label, url, concept_tags_json, attribution_note)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (id) DO NOTHING`,
      [
        stableId(`ext:${i}:${ref.platform}:${ref.externalId}`),
        qId,
        ref.platform,
        ref.externalId,
        ref.title,
        ref.difficultyLabel,
        ref.sectionLabel,
        ref.url,
        JSON.stringify(ref.conceptTags),
        `Reference link & metadata only — not affiliated with ${ref.platform}. Original problem statements remain the property of ${ref.platform}.`,
      ]
    );
  }

  // 5. Assessments
  for (const a of SEED_ASSESSMENTS) {
    const items = a.items.map((it) => ({
      ...it,
      questionId: it.questionCode ? questionIdMap.get(it.questionCode) : undefined,
      questionTitle: it.questionCode
        ? ALL_SEED_QUESTIONS.find((q) => q.code === it.questionCode)?.title
        : undefined,
    }));
    await db.execute(
      `INSERT INTO assessments (id, slug, title, description, assessment_type, stage_id, topic_id, time_limit_min, pass_score_pct, items_json, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
       ON CONFLICT (slug) DO UPDATE SET items_json = excluded.items_json`,
      [
        stableId(`assess:${a.slug}`),
        a.slug,
        a.title,
        a.description,
        a.assessmentType,
        a.stageSlug ? stageIdMap.get(a.stageSlug) ?? null : null,
        a.topicSlug ? topicIdMap.get(a.topicSlug) ?? null : null,
        a.timeLimitMin,
        a.passScorePct,
        JSON.stringify(items),
      ]
    );
  }

  // 6. Default Admin & Demo Learner Accounts (idempotent)
  const existingAdmin = await db.queryOne<{ id: string }>(`SELECT id FROM users WHERE email = ?`, [
    config.seed.adminEmail,
  ]);
  if (!existingAdmin) {
    const adminId = stableId('user:admin');
    await db.execute(
      `INSERT INTO users (id, email, password_hash, role, email_verified) VALUES (?, ?, ?, 'admin', 1)`,
      [adminId, config.seed.adminEmail, hashPassword(config.seed.adminPassword)]
    );
    await db.execute(
      `INSERT INTO user_profiles (user_id, display_name, experience_level, daily_goal, theme, preferred_std, onboarding_completed)
       VALUES (?, 'Academy Admin', 'advanced', 5, 'dark', 'cpp17', 1)`,
      [adminId]
    );
    await initializeUserMastery(db, adminId);
  }

  const existingDemo = await db.queryOne<{ id: string }>(`SELECT id FROM users WHERE email = ?`, [
    config.seed.demoEmail,
  ]);
  if (!existingDemo) {
    const demoId = stableId('user:demo');
    await db.execute(
      `INSERT INTO users (id, email, password_hash, role, email_verified) VALUES (?, ?, ?, 'student', 1)`,
      [demoId, config.seed.demoEmail, hashPassword(config.seed.demoPassword)]
    );
    await db.execute(
      `INSERT INTO user_profiles (user_id, display_name, experience_level, daily_goal, theme, preferred_std, onboarding_completed)
       VALUES (?, 'Demo Learner', 'absolute_beginner', 2, 'dark', 'cpp17', 0)`,
      [demoId]
    );
    await initializeUserMastery(db, demoId);
  }

  return {
    stages: SEED_STAGES.length,
    topics: SEED_TOPICS.length,
    questions: ALL_SEED_QUESTIONS.length,
    externalRefs: SEED_EXTERNAL_REFS.length,
    assessments: SEED_ASSESSMENTS.length,
  };
}
