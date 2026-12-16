import { describe, expect, it } from "vitest";
import { canSkipCareerDiscoveryQuestion, mergeCareerDiscoveryRecovery, readCareerDiscoveryDraft } from "./career-discovery-draft";

describe("Career Discovery local draft recovery", () => {
  it("validates local answer indexes and removes answers marked skipped", () => {
    const draft = readCareerDiscoveryDraft(JSON.stringify({
      answers: { "0": 2, "1": 9, "-1": 1, "120": 3, "2": 1 },
      skipped: [2, 2, 120, -1],
      index: 999,
    }));
    expect(draft).toEqual({ answers: { 0: 2 }, skipped: [2], index: 119 });
  });

  it("keeps server answers authoritative and recovers unanswered local items", () => {
    const local = readCareerDiscoveryDraft(JSON.stringify({
      answers: { "0": 1, "1": 2, "2": 3 },
      skipped: [3],
      index: 4,
    }));
    const merged = mergeCareerDiscoveryRecovery([
      { questionId: "Q001", answer: { optionIndex: 0 }, isSkipped: false },
      { questionId: "Q003", isSkipped: true },
    ], local);
    expect(merged.answers).toEqual({ 0: 0, 1: 2 });
    expect(merged.skipped).toEqual([2, 3]);
    expect(merged.localOnly).toEqual([
      { questionIndex: 1, optionIndex: 2 },
      { questionIndex: 3, optionIndex: null },
    ]);
  });

  it("ignores malformed server and local records without throwing", () => {
    const local = readCareerDiscoveryDraft("not-json");
    const merged = mergeCareerDiscoveryRecovery([
      { questionId: "Q999", answer: { optionIndex: 1 } },
      { questionId: "bad", answer: { optionIndex: 1 } },
      { questionId: "Q002", answer: { optionIndex: 8 } },
    ], local, 3);
    expect(local).toBeNull();
    expect(merged).toEqual({ answers: {}, skipped: [], localOnly: [] });
  });
});

describe("Career Discovery skip eligibility", () => {
  it("allows skipping the final question when the skip allowance remains", () => {
    expect(canSkipCareerDiscoveryQuestion(119, 120, 39, 40, false)).toBe(true);
  });

  it("blocks skipping when the limit is reached or the question is already skipped", () => {
    expect(canSkipCareerDiscoveryQuestion(119, 120, 40, 40, false)).toBe(false);
    expect(canSkipCareerDiscoveryQuestion(119, 120, 39, 40, true)).toBe(false);
  });
});
