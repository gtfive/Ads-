# Career Discovery scoring v1

The backend computes and stores a versioned result when an assessment is submitted. The browser is not trusted to calculate or submit category scores.

## Current scoring contract

- The 120-question order and existing four displayed answer choices are preserved.
- The v1 category weights are ported from the current Career Discovery question bank without changing its point assignments.
- Each answer contributes only to its configured categories; skipped questions contribute no points.
- Category scores are normalized against total points and the top three categories are returned.
- The result stores the algorithm version, answer/skip totals, category totals and ranked matches.

## Important limitation

This is an exploratory career-direction aid, not a scientifically validated psychometric test, aptitude diagnosis, admission decision or guarantee of job outcomes. Recommendations must be presented as starting points and reviewed against education eligibility, local requirements and the learner's own context. Changes to question wording, option order or weights require a new scoring version and regression tests.
