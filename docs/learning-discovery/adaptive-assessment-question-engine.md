# Milestone 49 — Dynamic Assessment Questions

## Purpose
Replace the idea of forcing every learner through an identical long questionnaire with a short, relevant base assessment and optional follow-up questions that are selected only when they improve recommendations.

## Selection principles
- Start with the learner's stated primary goal and broad interests.
- Ask about current stage, relevant skills, realistic available learning time and access constraints only where needed.
- Ask optional budget or other context only when it materially changes resource recommendations.
- Preserve employment, entrepreneurship, freelancing, creator/digital business, research, public service, skilled trades, social impact and exploration as valid pathways.
- Do not infer a different goal from demographics, income, education or device access.
- Allow skip/unknown for non-essential questions and let learners review/correct answers.
- Do not ask for sensitive personal information or use it to rank opportunity.

## Data model
- `career_assessment_question_bank` stores versioned, localized prompts and answer options.
- `career_assessment_question_rules` stores auditable follow-up rules and their rationale.
- `career_assessment_question_assignments` snapshots the exact ordered question versions selected for each assessment.
- Database foreign keys require every rule and assignment to reference an existing exact question version and locale; question versions used by assessments cannot be deleted while referenced.

## Compatibility and safeguards
Existing assessment records and answer rows are preserved. Question assignments snapshot question versions so later edits do not silently alter an in-progress assessment. Rules must be deterministic, testable and explainable.

## Implementation status

- **Milestone 60:** migration 021 seeds the reviewed 120-question English catalogue into the versioned bank. Assessment creation snapshots the exact question key, version and locale; assignments remain stable when a draft is resumed.
- **Milestone 61:** the server chooses the available learner language (falling back to English) and orders the snapshot using a transparent primary-goal dimension priority. Every assignment includes a plain-language selection reason. The current release still assigns the full 120-question set; answer-triggered branching and shorter adaptive assessments are not yet activated.
- **Milestone 62:** Career Discovery reads the server-assigned sequence and displays the bank's section and prompt. Existing question identifiers, answer ownership, 80-answer minimum, 40-skip cap and immutable submission rules remain enforced.
- Adaptive question rules remain a reviewed foundation and are not automatically executed. New rules or locales require tests and review before activation.
