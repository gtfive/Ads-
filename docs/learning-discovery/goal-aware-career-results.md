# Milestone 56 — Goal-aware career result policy

## Server scoring
- Career assessment scoring now receives the learner's saved primary goal and stores that goal in the immutable assessment result.
- Employment remains a valid primary goal and can show employment role examples.
- Entrepreneurship, freelancing and creator/digital-business goals are matched to relevant business/independent pathways rather than defaulting to job titles.
- Investing/trading education is explicitly risk-first and educational only.
- Skilled trade/services currently has insufficient specialised evidence in the existing interest questionnaire. The system returns no unrelated category match and requests a practical-skills assessment instead.
- Local fallback results are filtered by the learner's stated goal as well.

## Transparency
- Match categories are labelled primary or adjacent fit by the server.
- A score is a relative fit signal within the eligible categories, not a probability of success, salary or income forecast.
- A goal with insufficient coverage must produce an honest limitation, not a fabricated recommendation.

## Implementation boundary
This is a first goal-alignment layer over the existing assessment. It is not yet the full activated recommendation-policy engine from Milestone 51, and reviewed market evidence/pathway mappings are still required before publishing detailed opportunity rankings.
