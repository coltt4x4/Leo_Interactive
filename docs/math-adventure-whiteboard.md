# Math Adventure K–5: Leo's whiteboard

## Scope
Tony supplied a handwritten example of 67 × 3 with partial products 21 and 180, aligned under the question and added to 201. The new whiteboard uses the active question's numbers without changing the answer engine or save schema. Hint shows the method and, when applicable, leaves the final result for the learner; Show steps shows the full solution. The whiteboard is also available in Learn mode's worked example and Try it yourself hint. Other topics retain the prior written explanations.

Supported: column addition/subtraction (carrying/regrouping), integer and decimal partial products, long division with remainders, selected equivalent-size fraction calculations and word-problem arithmetic. Fraction expressions show stacked numerator and denominator. Full story problems retain the earlier text explaining why an operation was chosen. New interface and explanatory prose use the existing English fallback until translations are provided.

## Verification
- Reference 67 × 3: exact rows 67, ×3, 21, +180, 201; hint ends with ?.
- 18,200 generated questions across all topic/difficulty combinations, 6,952 arithmetic/fraction board cases across 34 prompt variants, no rendering-template or checked-result failures. Non-board topics retain the earlier explanations.
- Chromium desktop and mobile-sized viewport (390 × 844): rendered 6 reference calculations; verified no board overflow, visual Hint, complete Show steps, Hide steps, next-question reset, score unchanged by help, Learn example and offline startup. No uncaught page errors. Actual physical iPhone Safari not verified.
- Offline worker cache version incremented and classic local-file module bundle regenerated. Other site files and player data remain unchanged.

## Manual acceptance
1. In Math Galaxy select Multi-digit multiply and divide. Start practice. Click Hint, then Show steps. Verify vertically aligned digits and intermediate partial products or division steps.
2. In Addition Forest and Number Island, inspect addition and subtraction, including carrying and multi-column regrouping.
3. In Math Galaxy inspect decimal multiplication and unlike-denominator fraction examples. Ensure the final result matches the question.
4. Check an answer and advance; the prior whiteboard must disappear. Opening help must not change score.
5. Check Learn mode and try on a physical iPhone. Close existing game tabs and reopen after deployment; do not clear progress.
6. Roll back by reverting this focused site commit in a new commit and redeploying, preserving other files and player storage.
