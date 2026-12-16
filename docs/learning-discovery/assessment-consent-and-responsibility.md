# Assessment access, consent and learner responsibility

## Required flow
1. Present the current Terms & Conditions and Privacy Notice before any assessment question is shown.
2. Make both documents accessible in the learner's selected language where available, readable on mobile, and clearly versioned with effective dates.
3. Require an unchecked-by-default checkbox with a plain-language acknowledgement, for example: "I have reviewed the Terms & Conditions and Privacy Notice, and I agree to continue."
4. Keep the Continue action disabled until affirmative acceptance. Do not pre-check, bundle acceptance into unrelated permissions, or hide the documents behind an unclear link.
5. Record the user, exact terms version, exact privacy notice version, acknowledgement version, locale and timestamp.
6. Enforce the gate on the server for assessment start/submission endpoints; hiding the frontend form alone is not access control.
7. If a material document version changes, request acceptance of the new version before the next assessment interaction.

## Learner answer responsibility
Tell learners that recommendations depend on the answers they choose to provide. Ask them to answer accurately, allow them to review and correct answers, and explain that incomplete or inaccurate answers can reduce recommendation relevance. Do not promise that every recommendation will be correct.

## Platform responsibility
Acceptance does not prove that the learner actually read or understood the documents and does not remove the platform's legal or ethical obligations. Mission Sky remains responsible for clear questions, data minimization, appropriate security, transparent recommendation logic, fair treatment, correction mechanisms and compliance with applicable law. Obtain separate, specific consent where required for optional processing; never use this checkbox as blanket permission.

## Question design
Ask only what materially improves pathway or resource matching: goal, interests, current stage, relevant skills, time, optional budget, device/internet access and language. Use "not sure", "prefer not to answer" or skip where the information is not essential. Do not seek sensitive personal details just to create a deeper profile.

## Implementation status
This milestone adds the versioned acceptance-record schema and policy. The assessment UI and server-side route enforcement must be implemented and tested in a subsequent application milestone. A database record alone does not yet enforce the gate.
