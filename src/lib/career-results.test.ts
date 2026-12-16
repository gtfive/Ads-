import { describe, expect, it } from "vitest";
import { rankCareersFromServer } from "./career-results";

describe("rankCareersFromServer", () => {
  const careers = [
    { category: "technology", title: "Technology" },
    { category: "business", title: "Business" },
    { category: "creative", title: "Creative" },
  ];

  it("uses the server order and server scores", () => {
    expect(rankCareersFromServer(careers, [
      { category: "business", score: 63.4 },
      { category: "technology", score: 28 },
    ])).toEqual([
      { category: "business", title: "Business", score: 63 },
      { category: "technology", title: "Technology", score: 28 },
    ]);
  });

  it("ignores unknown categories and clamps invalid score ranges", () => {
    expect(rankCareersFromServer(careers, [
      { category: "unknown", score: 90 },
      { category: "creative", score: 120 },
    ])).toEqual([{ category: "creative", title: "Creative", score: 100 }]);
  });
  it("limits displayed recommendations to the top three server matches", () => {
    const extended = [
      ...careers,
      { category: "healthcare", title: "Healthcare" },
      { category: "finance", title: "Finance" },
    ];
    const matches = extended.map((career, index) => ({
      category: career.category,
      score: 90 - index * 10,
    }));
    expect(rankCareersFromServer(extended, matches)).toHaveLength(3);
  });

});