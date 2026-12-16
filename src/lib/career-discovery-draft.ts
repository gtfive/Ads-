export type CareerDiscoveryDraft = {
  answers: Record<number, number>;
  skipped: number[];
  index: number;
};

export type CareerDiscoveryServerAnswer = {
  questionId?: string;
  answer?: { optionIndex?: number } | null;
  isSkipped?: boolean;
};

export type CareerDiscoveryRecovery = {
  answers: Record<number, number>;
  skipped: number[];
  localOnly: Array<{ questionIndex: number; optionIndex: number | null }>;
};

export function readCareerDiscoveryDraft(raw: string | null, questionCount = 120): CareerDiscoveryDraft | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { answers?: unknown; skipped?: unknown; index?: unknown };
    const answers: Record<number, number> = {};
    if (parsed.answers && typeof parsed.answers === "object" && !Array.isArray(parsed.answers)) {
      for (const [key, value] of Object.entries(parsed.answers)) {
        if (!/^\d+$/.test(key)) continue;
        const questionIndex = Number(key);
        if (questionIndex >= 0 && questionIndex < questionCount && typeof value === "number" && Number.isInteger(value) && value >= 0 && value < 4) {
          answers[questionIndex] = Number(value);
        }
      }
    }
    const skipped = Array.isArray(parsed.skipped)
      ? [...new Set(parsed.skipped.filter((value): value is number => typeof value === "number" && Number.isInteger(value) && value >= 0 && value < questionCount))]
      : [];
    for (const questionIndex of skipped) delete answers[questionIndex];
    const index = typeof parsed.index === "number" && Number.isFinite(parsed.index)
      ? Math.min(Math.max(Math.trunc(parsed.index), 0), questionCount - 1)
      : 0;
    if (!Object.keys(answers).length && !skipped.length && parsed.index === undefined) return null;
    return { answers, skipped, index };
  } catch {
    return null;
  }
}

export function mergeCareerDiscoveryRecovery(
  serverAnswers: CareerDiscoveryServerAnswer[],
  localDraft: CareerDiscoveryDraft | null,
  questionCount = 120,
): CareerDiscoveryRecovery {
  const answers: Record<number, number> = {};
  const skipped: number[] = [];
  const serverAnswered = new Set<number>();

  for (const item of serverAnswers) {
    const match = /^Q(\d{3})$/.exec(item.questionId ?? "");
    if (!match) continue;
    const questionIndex = Number(match[1]) - 1;
    if (questionIndex < 0 || questionIndex >= questionCount) continue;
    if (item.isSkipped === true) {
      skipped.push(questionIndex);
      serverAnswered.add(questionIndex);
    } else if (Number.isInteger(item.answer?.optionIndex) && item.answer!.optionIndex! >= 0 && item.answer!.optionIndex! < 4) {
      answers[questionIndex] = item.answer!.optionIndex!;
      serverAnswered.add(questionIndex);
    }
  }

  const localOnly: CareerDiscoveryRecovery["localOnly"] = [];
  if (localDraft) {
    for (const [rawIndex, optionIndex] of Object.entries(localDraft.answers)) {
      const questionIndex = Number(rawIndex);
      if (!serverAnswered.has(questionIndex) && questionIndex >= 0 && questionIndex < questionCount) {
        answers[questionIndex] = optionIndex;
        localOnly.push({ questionIndex, optionIndex });
      }
    }
    for (const questionIndex of localDraft.skipped) {
      if (!serverAnswered.has(questionIndex) && questionIndex >= 0 && questionIndex < questionCount) {
        skipped.push(questionIndex);
        localOnly.push({ questionIndex, optionIndex: null });
      }
    }
  }

  return { answers, skipped: [...new Set(skipped)], localOnly };
}

export function canSkipCareerDiscoveryQuestion(index: number, questionCount: number, skipCount: number, maxSkips: number, alreadySkipped: boolean): boolean {
  return Number.isInteger(index) && index >= 0 && index < questionCount && skipCount < maxSkips && !alreadySkipped;
}
