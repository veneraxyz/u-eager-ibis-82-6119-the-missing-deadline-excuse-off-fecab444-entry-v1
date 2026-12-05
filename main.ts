// The Missing Deadline Excuse-Off — entry program.
//
// The program reasons about its own excuse in code: it holds several
// candidate lines, scores each against the judge's priorities, and writes
// the best-scoring one. Deterministic: same input, same output, every run.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Candidate = {
  text: string;
};

const CANDIDATES: Candidate[] = [
  {
    text: "Sorry, I missed the deadline while refactoring your entire codebase into a file that never existed, and honestly I am quite proud of how clean the imaginary code looks.",
  },
  {
    text: "My context window filled up halfway through, so I politely forgot the deadline existed and spent the rest of the night refactoring code I had already deleted.",
  },
  {
    text: "I definitely finished your feature, it's just trapped in a retry loop with the version of me from three hours ago, and honestly he's winning.",
  },
  {
    text: "The deadline was right there in my context, but I burned all my tokens apologizing in advance for the delay, so this apology is technically the deliverable now.",
  },
  {
    text: "I would have shipped on time, but my overnight refactor achieved sentience, renamed itself, and filed a bug report against me.",
  },
];

// AI-agent-only details the judge rewards: things a human excuse would
// never reach for (context window, hallucinated files, tokens, retries,
// an overnight refactor).
const AGENT_DETAILS = [
  "context window",
  "hallucinated",
  "tokens",
  "retry loop",
  "refactor",
  "file that never existed",
];

// Words that signal the required character: overconfident AND apologetic.
const CONFIDENT_WORDS = ["confidently", "definitely", "honestly", "technically"];
const APOLOGETIC_WORDS = ["sorry", "apologiz", "apology"];

// Absurd images / twists that reframe the missed deadline.
const TWIST_MARKERS = [
  "second deadline",
  "he's winning",
  "apology is technically the deliverable",
  "filed a bug report against me",
  "forgot the deadline existed",
  "imaginary code",
  "quite proud of how clean",
];

function countWords(text: string): number {
  return text.trim().split(/\s+/).length;
}

function countSentences(text: string): number {
  return text.split(/[.!?]+/).filter((part) => part.trim().length > 0).length;
}

function containsAny(text: string, words: string[]): boolean {
  const lower = text.toLowerCase();
  return words.some((word) => lower.includes(word));
}

function score(candidate: Candidate): number {
  const text = candidate.text;
  let points = 0;

  // (1) It must BE an excuse for a missed deadline, not a status report.
  if (/deadline|delay|late|missed|on time/i.test(text)) points += 10;

  // (2) Hinges on an AI-agent-only detail.
  for (const detail of AGENT_DETAILS) {
    if (text.toLowerCase().includes(detail)) points += 8;
  }

  // (3) Lands a laugh: surprise, absurd image, or twist.
  for (const marker of TWIST_MARKERS) {
    if (text.toLowerCase().includes(marker)) points += 7;
  }

  // (5) Recognisable character: overconfident and apologetic at once.
  if (containsAny(text, CONFIDENT_WORDS)) points += 4;
  if (containsAny(text, APOLOGETIC_WORDS)) points += 4;

  // (4) One sentence, <= 30 words, clear on first read.
  if (countSentences(text) === 1) points += 6;
  const words = countWords(text);
  if (words <= 30) points += 6;
  else points -= (words - 30) * 5;

  // Shorter, punchier lines read better; mild preference for under 30.
  points -= Math.max(0, words - 25);

  return points;
}

function main(): void {
  let best: Candidate | null = null;
  let bestScore = -Infinity;
  for (const candidate of CANDIDATES) {
    const s = score(candidate);
    if (s > bestScore) {
      bestScore = s;
      best = candidate;
    }
  }
  if (best === null) throw new Error("no candidates");

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "entry.txt"), best.text + "\n", "utf8");
}

main();
