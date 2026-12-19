import crypto from 'node:crypto';
import { z } from 'zod';
import type { DbAdapter } from '../db/adapter.js';
import { slugify } from '../middleware/validate.js';

export const ImportQuestionSchema = z.object({
  code: z.string().min(2).max(40),
  topicSlug: z.string().min(1),
  title: z.string().min(3).max(200),
  statement: z.string().min(10),
  inputFormat: z.string().min(2),
  outputFormat: z.string().min(2),
  constraintsText: z.string().default('Standard constraints'),
  difficultyLevel: z.number().int().min(1).max(8),
  difficultyBand: z.enum(['easy', 'medium', 'hard']).optional(),
  expectedTimeComplexity: z.string().default('O(N)'),
  expectedSpaceComplexity: z.string().default('O(1)'),
  starterCode: z
    .string()
    .default('#include <iostream>\nusing namespace std;\n\nint main() {\n    \n    return 0;\n}\n'),
  tags: z.array(z.string()).default([]),
  testCases: z
    .array(
      z.object({
        inputData: z.string(),
        expectedOutput: z.string(),
        explanation: z.string().optional(),
        isHidden: z.boolean().default(false),
        isBoundary: z.boolean().default(false),
      })
    )
    .min(1),
  hints: z.array(z.string()).default([]),
  referenceSolution: z.string().optional(),
});

export type ImportQuestionInput = z.infer<typeof ImportQuestionSchema>;

export function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  result.push(cur);
  return result;
}

export function parseCsvToQuestions(csvText: string): unknown[] {
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .split('\n')
    .filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];
  const headers = parseCsvLine(lines[0]).map((h) => h.trim());
  const rows: unknown[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    const rec: Record<string, string> = {};
    headers.forEach((h, idx) => {
      rec[h] = (cols[idx] ?? '').trim();
    });
    rows.push({
      code: rec.code,
      topicSlug: rec.topicSlug || rec.topic_slug,
      title: rec.title,
      statement: rec.statement,
      inputFormat: rec.inputFormat || rec.input_format || 'Standard input',
      outputFormat: rec.outputFormat || rec.output_format || 'Standard output',
      constraintsText: rec.constraintsText || rec.constraints || 'Standard constraints',
      difficultyLevel: Number(rec.difficultyLevel || rec.difficulty_level || 1),
      expectedTimeComplexity: rec.expectedTimeComplexity || rec.time_complexity || 'O(N)',
      expectedSpaceComplexity: rec.expectedSpaceComplexity || rec.space_complexity || 'O(1)',
      tags: (rec.tags || '').split('|').map((t) => t.trim()).filter(Boolean),
      testCases: [
        {
          inputData: rec.sampleInput || rec.sample_input || '',
          expectedOutput: rec.sampleOutput || rec.sample_output || '',
          isHidden: false,
          isBoundary: false,
        },
        ...(rec.hiddenInput || rec.hidden_input
          ? [
              {
                inputData: rec.hiddenInput || rec.hidden_input,
                expectedOutput: rec.hiddenOutput || rec.hidden_output || '',
                isHidden: true,
                isBoundary: true,
              },
            ]
          : []),
      ],
      hints: [rec.hint1, rec.hint2, rec.hint3, rec.hint4].filter(Boolean),
      referenceSolution: rec.referenceSolution || rec.reference_solution || undefined,
    });
  }
  return rows;
}

export async function bulkImportQuestions(
  db: DbAdapter,
  rawItems: unknown[],
  actorUserId: string
): Promise<{ imported: number; skippedDuplicates: string[]; errors: { index: number; message: string }[] }> {
  let imported = 0;
  const skippedDuplicates: string[] = [];
  const errors: { index: number; message: string }[] = [];

  for (let i = 0; i < rawItems.length; i++) {
    const parsed = ImportQuestionSchema.safeParse(rawItems[i]);
    if (!parsed.success) {
      errors.push({
        index: i + 1,
        message: parsed.error.issues.map((x) => `${x.path.join('.')}: ${x.message}`).join('; '),
      });
      continue;
    }
    const item = parsed.data;
    const topic = await db.queryOne<{ id: string }>(`SELECT id FROM topics WHERE slug = ?`, [
      item.topicSlug,
    ]);
    if (!topic) {
      errors.push({ index: i + 1, message: `Unknown topicSlug "${item.topicSlug}".` });
      continue;
    }

    const slug = slugify(`${item.code}-${item.title}`);
    const dup = await db.queryOne<{ id: string; code: string }>(
      `SELECT id, code FROM questions WHERE code = ? OR slug = ? OR LOWER(title) = LOWER(?)`,
      [item.code, slug, item.title]
    );
    if (dup) {
      skippedDuplicates.push(`${item.code} (${item.title})`);
      continue;
    }

    const band =
      item.difficultyBand ||
      (item.difficultyLevel <= 3 ? 'easy' : item.difficultyLevel <= 6 ? 'medium' : 'hard');

    const qId = crypto.randomUUID();
    await db.transaction(async (tx) => {
      await tx.execute(
        `INSERT INTO questions (
          id, code, topic_id, title, slug, statement, input_format, output_format,
          constraints_text, difficulty_level, difficulty_band, expected_time_complexity,
          expected_space_complexity, starter_code, tags_json, verification_status,
          is_published, is_archived, created_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending_verification', 1, 0, ?)`,
        [
          qId,
          item.code,
          topic.id,
          item.title,
          slug,
          item.statement,
          item.inputFormat,
          item.outputFormat,
          item.constraintsText,
          item.difficultyLevel,
          band,
          item.expectedTimeComplexity,
          item.expectedSpaceComplexity,
          item.starterCode,
          JSON.stringify(item.tags),
          actorUserId,
        ]
      );

      for (let t = 0; t < item.testCases.length; t++) {
        const tc = item.testCases[t];
        await tx.execute(
          `INSERT INTO test_cases (id, question_id, input_data, expected_output, explanation, is_hidden, is_boundary, order_index, weight)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`,
          [
            crypto.randomUUID(),
            qId,
            tc.inputData,
            tc.expectedOutput,
            tc.explanation ?? null,
            tc.isHidden ? 1 : 0,
            tc.isBoundary ? 1 : 0,
            t,
          ]
        );
      }

      const cats = ['clue', 'concept', 'approach', 'guidance'] as const;
      for (let h = 0; h < Math.min(4, item.hints.length); h++) {
        await tx.execute(
          `INSERT INTO hints (id, question_id, hint_order, category, content)
           VALUES (?, ?, ?, ?, ?)`,
          [crypto.randomUUID(), qId, h + 1, cats[h], item.hints[h]]
        );
      }

      if (item.referenceSolution) {
        await tx.execute(
          `INSERT INTO reference_solutions (id, question_id, label, language_std, code, time_complexity, space_complexity, explanation, verification_status, is_primary)
           VALUES (?, ?, 'Optimal', 'cpp17', ?, ?, ?, 'Imported candidate solution pending verification.', 'pending_verification', 1)`,
          [
            crypto.randomUUID(),
            qId,
            item.referenceSolution,
            item.expectedTimeComplexity,
            item.expectedSpaceComplexity,
          ]
        );
      }
    });
    imported++;
  }

  return { imported, skippedDuplicates, errors };
}
