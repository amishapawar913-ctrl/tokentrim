# Tests

Run all tests with `npm test` (Vitest). There are 22 tests, all passing in CI.

| File | Tests | What it covers |
|---|---|---|
| src/lib/engine/engine.test.ts | 8 | Cost engine: current cost from per-token prices; the quality floor is never violated; downgrade finds savings when allowed; caching only affects the cached prefix; **levers are not double-counted (lever savings sum to the total saving)**; the 20% committed discount is applied last; no invented savings for an already-efficient setup; multi-line annual totals |
| src/lib/engine/intake.test.ts | 5 | Validation of LLM output: accepts valid JSON, accepts JSON wrapped in code fences, rejects text that is not JSON, rejects model ids not in the price list, rejects out-of-range values |
| src/lib/form-state.test.ts | 6 | Form persistence: default line, corrupted storage, restore after reload, unknown model ignored, validateLines accepts valid lines and strips unknown fields, rejects bad data |
| src/lib/engine/results.test.ts | 3 | Top-three options sorted by cost, quality requirement respected, honest message for an already-efficient line |

CI (`.github/workflows/ci.yml`) runs lint, type-check and tests on every push to main.