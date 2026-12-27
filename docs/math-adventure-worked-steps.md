# Math Adventure K–5 — worked solutions (2026-12-27)

## Change
The existing Show steps button now displays a numbered worked solution generated from the same question values (not a separately randomized example). The explanation ends with the answer; it can be hidden and is reset on the next question. The lesson example uses the same steps. Opening the explanation does not submit an answer or award progress.

The solution module covers all current question generators: counting, comparing and patterns, place value, whole-number operations, fractions, decimals, geometry, measurement, data and word problems. New explanation prose uses the existing English localization fallback; the existing 12 other languages' UI strings are preserved, but new explanations have not been translated. Corrected defects exposed by working the questions: equivalent fraction numerator, unit fraction division, two-stage sharing word problems, equal decimal comparisons, missing trailing decimal zeros, ambiguous graph maximum/difference, obtuse angle clipping and missing protractor marks, and unclear fraction-of-board wording. No profile or save schema change.

The offline cache was versioned and the existing classic file-open bundle rebuilt from the same modules. Other games, hosting configuration, counter and analytics are outside the patch.

## Verification
- All JavaScript sources and classic bundle passed syntax checks.
- Generated 18,200 questions (100 seeds per topic/difficulty combination), covering 85 prompt variants: each had at least 3 resolved steps with no missing values or nonfinite math; 1,877 additional assertions verified repaired question types.
- Local Chromium desktop and touch-sized viewport (390×844): tested counting adventure and unlike-denominator practice, show/hide, next-question reset, unchanged points when revealing steps, worked lesson example, offline startup and no uncaught page errors.
- Physical iPhone Safari and non-English explanation translations remain unverified.

## Manual acceptance
1. Visit /math/ and select Counting Kingdom; start stage 1. Show steps should teach counting in sequence and end with the answer.
2. In Addition Forest, select an addition/subtraction topic; verify the shown numbers match the active question.
3. In Math Galaxy choose Unlike denominators. Verify both equivalent fractions, the numerator arithmetic and simplification.
4. Open a Learn example and check the worked steps, then hide them again.
5. Open steps before submitting; ensure score is unchanged. Check an answer and select Next; old steps must disappear.
6. Repeat on iPhone Safari. If an older version is displayed, close old Math Adventure tabs and reopen; do not clear saved progress.
7. Verify offline startup after one online load. To roll back, revert the focused site commit through a new commit and redeploy; preserve player storage and all other site files.
