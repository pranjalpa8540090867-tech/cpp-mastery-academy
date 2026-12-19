import { config } from '../config.js';
import type { TutorMode } from '../../shared/types.js';
import { analyzeCppStatically, parseCompilerDiagnostics } from './compilerDiagnostics.js';

export interface LlmResult {
  text: string;
  providerUsed: string;
  isLocalFallback: boolean;
}

export function getActiveAiProviderLabel(): string {
  const pref = config.ai.provider;
  if (pref === 'local-guided') return 'local-guided';
  if ((pref === 'gemini' || pref === 'auto') && config.ai.geminiApiKey) {
    return `gemini:${config.ai.geminiModel}`;
  }
  if ((pref === 'openai' || pref === 'auto') && config.ai.openaiApiKey) {
    return `openai:${config.ai.openaiModel}`;
  }
  if ((pref === 'ollama' || pref === 'auto') && config.ai.ollamaUrl) {
    return `ollama:${config.ai.ollamaModel}`;
  }
  return 'local-guided';
}

export async function callExternalLlm(
  systemPrompt: string,
  userPrompt: string
): Promise<LlmResult | null> {
  const pref = config.ai.provider;
  if (pref === 'local-guided') return null;

  // 1. Google Gemini API
  if ((pref === 'gemini' || pref === 'auto') && config.ai.geminiApiKey) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        config.ai.geminiModel
      )}:generateContent?key=${encodeURIComponent(config.ai.geminiApiKey)}`;
      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: { temperature: 0.3, maxOutputTokens: 1200 },
        }),
      });
      if (resp.ok) {
        const data = (await resp.json()) as {
          candidates?: { content?: { parts?: { text?: string }[] } }[];
        };
        const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
        if (text.trim()) {
          return {
            text: text.trim(),
            providerUsed: `gemini:${config.ai.geminiModel}`,
            isLocalFallback: false,
          };
        }
      }
    } catch {
      // fall through gracefully
    }
  }

  // 2. OpenAI-compatible (OpenAI, Groq, OpenRouter, DeepSeek)
  if ((pref === 'openai' || pref === 'auto') && config.ai.openaiApiKey) {
    try {
      const resp = await fetch(`${config.ai.openaiBaseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.ai.openaiApiKey}`,
        },
        body: JSON.stringify({
          model: config.ai.openaiModel,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          temperature: 0.3,
          max_tokens: 1200,
        }),
      });
      if (resp.ok) {
        const data = (await resp.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        const text = data.choices?.[0]?.message?.content || '';
        if (text.trim()) {
          return {
            text: text.trim(),
            providerUsed: `openai:${config.ai.openaiModel}`,
            isLocalFallback: false,
          };
        }
      }
    } catch {
      // fall through
    }
  }

  // 3. Ollama local LLM
  if ((pref === 'ollama' || pref === 'auto') && config.ai.ollamaUrl) {
    try {
      const resp = await fetch(`${config.ai.ollamaUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: config.ai.ollamaModel,
          stream: false,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
      });
      if (resp.ok) {
        const data = (await resp.json()) as { message?: { content?: string } };
        if (data.message?.content?.trim()) {
          return {
            text: data.message.content.trim(),
            providerUsed: `ollama:${config.ai.ollamaModel}`,
            isLocalFallback: false,
          };
        }
      }
    } catch {
      // fall through
    }
  }

  return null;
}

export interface TutorContext {
  mode: TutorMode;
  questionTitle?: string;
  questionStatement?: string;
  constraints?: string;
  topicTitle?: string;
  expectedTimeComplexity?: string;
  expectedSpaceComplexity?: string;
  hints?: { hintOrder: number; category: string; content: string }[];
  editorialIntuition?: string;
  editorialPseudocode?: string;
  bruteForceSummary?: string;
  optimalSummary?: string;
  userCode?: string;
  compileOutput?: string;
  userMessage?: string;
  requestedHintLevel?: number;
  weakTopics?: string[];
}

const TUTOR_SYSTEM_PROMPT = `You are the C++ Mastery Academy Personal Coding Tutor.
Your pedagogy: LEARN -> UNDERSTAND -> PRACTISE -> DEBUG -> IMPROVE -> MASTER.
CRITICAL RULES:
1. NEVER immediately give away the complete C++ solution code when the student asks for hints, understanding, logic building, pseudocode, or debugging.
2. Guide independent thinking using clear, beginner-friendly steps.
3. For debugging: identify the exact line/cause of compilation, logic, boundary, overflow, or runtime mistakes and explain WHY it happened and HOW to fix it — without rewriting their entire solution.
4. Use clean Markdown with short bullet points and tiny illustrative snippets (max 3 lines) only when essential.
5. Mention time and space complexity when discussing optimization.`;

function explainLineByLine(code: string): string {
  const lines = code.split(/\r?\n/).slice(0, 60);
  const out: string[] = ['### Line-by-Line Code Walkthrough', ''];
  lines.forEach((raw, idx) => {
    const t = raw.trim();
    if (!t || t === '{' || t === '}') return;
    let meaning = 'Executes this statement inside the current block.';
    if (t.startsWith('#include')) meaning = 'Includes a standard C++ header so its types/functions are available.';
    else if (t.startsWith('using namespace std')) meaning = 'Brings `std::` names into scope so you can write `cin`/`cout`/`vector` directly.';
    else if (/\bint\s+main\s*\(/.test(t)) meaning = 'Program entry point where execution begins.';
    else if (/ios::sync_with_stdio/.test(t)) meaning = 'Disables synchronization with C stdio for faster input/output.';
    else if (/\b(cin|std::cin)\s*>>/.test(t)) meaning = 'Reads formatted input value(s) from standard input (`stdin`).';
    else if (/\b(cout|std::cout)\s*<</.test(t)) meaning = 'Writes output to standard output (`stdout`).';
    else if (/^for\s*\(/.test(t)) meaning = 'Starts a loop repeating for each iteration matching the condition.';
    else if (/^while\s*\(/.test(t)) meaning = 'Repeats the loop body as long as the condition stays true.';
    else if (/^if\s*\(/.test(t)) meaning = 'Checks a condition and runs the block only when true.';
    else if (/^else\s+if\s*\(/.test(t)) meaning = 'Checks an alternative condition when previous `if`/`else if` branches were false.';
    else if (/^else\b/.test(t)) meaning = 'Fallback branch executed when all prior conditions were false.';
    else if (/^return\s+/.test(t)) meaning = 'Exits the function and returns the computed value (or `0` for success in `main`).';
    else if (/\bvector\s*</.test(t)) meaning = 'Declares a dynamic array (`std::vector`) that manages its own memory.';
    else if (/\b(map|unordered_map|set|unordered_set)\s*</.test(t)) meaning = 'Declares an associative container for fast lookup/counting/ordering.';
    else if (/\bsort\s*\(/.test(t)) meaning = 'Sorts the specified iterator range in $O(N \\log N)$ time.';
    else if (/^(int|long long|double|char|bool|string|std::string)\s+/.test(t)) meaning = 'Declares variable(s) to store data in memory.';
    out.push(`- **Line ${idx + 1}** \`${t.slice(0, 72)}\`: ${meaning}`);
  });
  return out.join('\n');
}

function buildLocalGuidedResponse(ctx: TutorContext): LlmResult {
  const hintLevel = Math.min(Math.max(ctx.requestedHintLevel || 1, 1), 4);
  const title = ctx.questionTitle || 'this C++ problem';
  let text = '';

  switch (ctx.mode) {
    case 'understand': {
      text = [
        `### Understanding **${title}**`,
        '',
        ctx.questionStatement
          ? `**In plain language:** Break down the task carefully:\n> ${ctx.questionStatement.slice(0, 420)}`
          : 'Start by identifying three parts: **What goes in?**, **What rule transforms it?**, and **What must come out?**',
        '',
        '**Checklist before you write a single line of C++:**',
        `- **Topic focus:** ${ctx.topicTitle || 'Core C++ problem solving'}`,
        `- **Constraints to respect:** ${ctx.constraints || 'Check min/max bounds, empty/zero input, negative numbers, and 32-bit `int` overflow.'}`,
        '- Trace the sample input by hand and verify why it yields the sample output.',
        '- Ask yourself: *What is the simplest edge case that could break a naive answer?*',
      ].join('\n');
      break;
    }

    case 'logic': {
      const h2 = ctx.hints?.find((h) => h.hintOrder === 2)?.content;
      const h3 = ctx.hints?.find((h) => h.hintOrder === 3)?.content;
      text = [
        `### Logic Building for **${title}**`,
        '',
        ctx.editorialIntuition
          ? `**Core Intuition (no code yet):** ${ctx.editorialIntuition}`
          : '**Think through the steps on paper first:**',
        '',
        '1. **State what you need to track** (variables, running answer, flags, or containers).',
        `2. **Concept spotlight:** ${h2 || `Apply your knowledge of ${ctx.topicTitle || 'control flow & data structures'}.`}`,
        `3. **Approach sketch:** ${h3 || 'Design the simplest brute-force idea first, verify it on paper, then look for repeated work to eliminate.'}`,
        `4. **Target efficiency:** Aim for **${ctx.expectedTimeComplexity || 'optimal time'}** time and **${ctx.expectedSpaceComplexity || 'minimal extra'}** space.`,
      ].join('\n');
      break;
    }

    case 'pseudocode': {
      text = ctx.editorialPseudocode
        ? [
            `### Step-by-Step Pseudocode for **${title}**`,
            '',
            '```text',
            ctx.editorialPseudocode,
            '```',
            '',
            '*Translate each step into C++ line by line in the editor. Test edge cases before submitting!*',
          ].join('\n')
        : [
            `### Step-by-Step Pseudocode Template`,
            '',
            '```text',
            '1. Read all inputs strictly following the Input Format.',
            '2. Handle base / boundary cases (e.g., n == 0, n == 1, negative inputs).',
            '3. Initialize accumulator/container with a safe type (long long if sums/products are large).',
            '4. Process input elements step by step to update state.',
            '5. Print the final answer matching the exact Output Format (spacing & newlines).',
            '```',
          ].join('\n');
      break;
    }

    case 'hint': {
      const matched = ctx.hints?.find((h) => h.hintOrder === hintLevel);
      const labels: Record<number, string> = {
        1: 'Small Conceptual Clue',
        2: 'Relevant Programming Concept',
        3: 'Algorithm / Approach Suggestion',
        4: 'Detailed Guidance (No Full Code)',
      };
      text = [
        `### Hint ${hintLevel} of 4 — *${labels[hintLevel]}*`,
        '',
        matched
          ? matched.content
          : 'Try tracing the smallest valid input by hand and write down what changes on every step. Once you see the pattern, test it on a second example before coding.',
        '',
        hintLevel < 4
          ? `*Still stuck? Try coding this idea first, or request **Hint ${hintLevel + 1}**.*`
          : `*You now have the full strategy! Attempt your own implementation before unlocking the Editorial tab.*`,
      ].join('\n');
      break;
    }

    case 'debug': {
      const code = ctx.userCode || '';
      const diags = ctx.compileOutput ? parseCompilerDiagnostics(ctx.compileOutput) : [];
      const staticFindings = code ? analyzeCppStatically(code) : [];
      const sections: string[] = [`### Debug Review — **${title}**`, ''];

      if (diags.length > 0) {
        sections.push('**Compiler / Runtime Diagnostics Explained:**');
        for (const d of diags.slice(0, 6)) {
          const loc = d.line ? `Line ${d.line}` : 'General';
          sections.push(`- **${loc} (${d.severity}):** ${d.explanation}\n  - *How to fix:* ${d.fixHint}`);
        }
        sections.push('');
      }

      if (staticFindings.length > 0) {
        sections.push('**Potential Logic / Edge-Case Findings:**');
        for (const f of staticFindings) {
          sections.push(`- **[${f.category.toUpperCase()}]** ${f.message}\n  - *Fix idea:* ${f.suggestion}`);
        }
        sections.push('');
      }

      if (diags.length === 0 && staticFindings.length === 0) {
        sections.push(
          code.trim()
            ? 'No obvious syntax or static anti-patterns stood out! That usually means a **subtle logical or boundary-case bug**.\n\n**Debug checklist:**\n- Trace your code on the **smallest input** (`0`, `1`, empty).\n- Trace on **all-equal**, **already-sorted**, and **negative** inputs.\n- Verify exact output formatting (extra spaces, missing newline, wrong casing).\n- Check whether intermediate arithmetic can overflow 32-bit `int`.'
            : 'Paste or write your C++ attempt in the editor (and optionally click **Run** to capture compiler errors), then ask **Debug My Code** again.'
        );
      }

      text = sections.join('\n');
      break;
    }

    case 'explain': {
      text = ctx.userCode?.trim()
        ? explainLineByLine(ctx.userCode)
        : 'Write or load some C++ code in the editor first, and I will walk through it line by line!';
      break;
    }

    case 'optimize': {
      const staticFindings = ctx.userCode ? analyzeCppStatically(ctx.userCode) : [];
      const complexityNotes = staticFindings.filter((f) => f.category === 'complexity' || f.category === 'overflow');
      text = [
        `### Complexity & Optimization Analysis — **${title}**`,
        '',
        `- **Expected optimal time:** \`${ctx.expectedTimeComplexity || 'See Editorial'}\``,
        `- **Expected optimal space:** \`${ctx.expectedSpaceComplexity || 'See Editorial'}\``,
        ctx.bruteForceSummary ? `- **Brute Force baseline:** ${ctx.bruteForceSummary}` : '',
        ctx.optimalSummary ? `- **Optimal direction:** ${ctx.optimalSummary}` : '',
        '',
        '**Actionable Tips:**',
        ...complexityNotes.map((f) => `- ${f.message} → ${f.suggestion}`),
        '- Eliminate repeated nested scans using hashing (`unordered_map`), prefix sums, sliding windows, two pointers, or binary search.',
        '- Pass large containers (`vector`, `string`) by `const &` to functions instead of copying by value.',
      ]
        .filter(Boolean)
        .join('\n');
      break;
    }

    case 'practice': {
      const weak = ctx.weakTopics && ctx.weakTopics.length > 0 ? ctx.weakTopics : [ctx.topicTitle || 'Core Fundamentals'];
      text = [
        '### Personalized Related Practice Plan',
        '',
        `Based on your current focus and mistake history, prioritize these areas:`,
        ...weak.map((t) => `- **${t}** — solve 2 Level 2–3 drills without hints, then retry 1 missed question.`),
        '',
        '**Drill strategy:**',
        '1. Re-solve one previously incorrect problem from **My Coding Notebook** *from scratch*.',
        '2. Pick the next difficulty level inside the same topic on the **Practice Problems** page.',
        '3. Finish with a **Topic Assessment** to push your accuracy ≥ 80% and unlock the next topic!',
      ].join('\n');
      break;
    }
  }

  return {
    text,
    providerUsed: 'local-guided',
    isLocalFallback: true,
  };
}

export async function generateTutorResponse(ctx: TutorContext): Promise<LlmResult> {
  const userPromptParts = [
    `Mode: ${ctx.mode.toUpperCase()}`,
    ctx.topicTitle ? `Topic: ${ctx.topicTitle}` : '',
    ctx.questionTitle ? `Problem: ${ctx.questionTitle}` : '',
    ctx.questionStatement ? `Statement: ${ctx.questionStatement}` : '',
    ctx.constraints ? `Constraints: ${ctx.constraints}` : '',
    ctx.mode === 'hint' ? `Requested Hint Level: ${ctx.requestedHintLevel || 1}/4` : '',
    ctx.userCode ? `Student's C++ Code:\n\`\`\`cpp\n${ctx.userCode.slice(0, 6000)}\n\`\`\`` : '',
    ctx.compileOutput ? `Compiler/Runtime Output:\n${ctx.compileOutput.slice(0, 2000)}` : '',
    ctx.userMessage ? `Student Question: ${ctx.userMessage.slice(0, 1000)}` : '',
    ctx.weakTopics?.length ? `Student Weak Topics: ${ctx.weakTopics.join(', ')}` : '',
  ].filter(Boolean);

  const llm = await callExternalLlm(TUTOR_SYSTEM_PROMPT, userPromptParts.join('\n\n'));
  if (llm) return llm;

  return buildLocalGuidedResponse(ctx);
}
