# Math Adventure K–5 — visual hints throughout the curriculum

## Scope
Leo's whiteboard now supports every currently generated math prompt. The previous column addition/subtraction, partial-products multiplication, long division, decimal and stacked-fraction boards are unchanged. Fifty-one additional prompts use visual, question-specific teaching methods: numbered counters, matching and comparison, number patterns, place-value charts, factor checks, rounding on a number line, operation order, arrays, equivalent-size fraction models, annotated shapes, protractors, fold tests, area/perimeter grids, coordinate traces, cube layers, unit conversion, money, clocks, elapsed time and graph scale. Each uses current question data, never a separately randomized example.

Hint shows the visual method and leaves a result blank when appropriate; Show steps completes the visual and displays the existing numbered explanations for concept topics. In Learn, the example and Try it yourself hint use the same boards. No change to answer validation, scores, progress schema, other games, hosting, counter, analytics or private source repository. New diagram labels use English fallback for other interface languages, as with the previous whiteboard release.

## Verification
- 64 topics, all 182 topic/difficulty combinations, 100 seeds each (18,200 total). Every question generated a whiteboard. All 85 prompt variants covered (34 written-arithmetic/fraction and 51 concept diagrams).
- Local Chromium at desktop and 390×844 touch-sized viewport: 675 varied questions per viewport, both Hint and Show steps, 2,700 total rendered boards. No missing diagram, unresolved template text, or panel overflow in the sampled views.
- Actual game UI: Counting Kingdom Hint and Show steps, collapse, next-question reset, no score change from help; coordinate-plane Learn worked example; offline reload; no uncaught page errors. Physical iPhone Safari and new translations remain unverified.
- Cache version incremented and classic local-file bundle regenerated.

## Manual acceptance
1. Counting Kingdom: Hint numbers the first objects; Show steps numbers all and gives the count.
2. Addition Forest/Number Island: verify previous aligned addition and subtraction; try patterns, tens/ones and number comparisons.
3. Multiplication Mountains: verify multiplication and division boards, arrays, coins and clocks.
4. Fraction Fortress: verify common denominator, fraction bars, rounding, area/perimeter and geometry.
5. Math Galaxy: verify decimal and multi-digit arithmetic, coordinate trace, volume, data graph, real-world math.
6. Open a hint before checking, verify score stays unchanged; advance to next question and confirm old diagram disappears.
7. Check Learn worked example and Try it yourself hint; test iPhone Safari and offline mode.
8. After deployment close old game tabs and reopen; do not clear saved game data. Roll back by reverting only the focused site commit in a new commit and redeploying.
