# Contributing

Thanks for taking the time to contribute.

## Getting set up

```bash
npm ci
npx playwright install --with-deps chromium firefox webkit
npm run check      # typecheck + lint + format check
npm test
```

## Workflow

1. Open an issue first for anything larger than a small fix, so the approach can be agreed.
2. Create a branch from `main`: `feat/<short-description>`, `fix/<short-description>` or
   `docs/<short-description>`.
3. Make your change following [docs/writing-tests.md](docs/writing-tests.md).
4. Run `npm run check` and the affected projects locally. Run new tests a few times
   (`--repeat-each=3`) to make sure they are stable.
5. Open a pull request using the template and describe what changed and why.

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org):

```text
feat(checkout): verify tax for multi-item baskets
fix(cart): wait for badge before asserting count
docs: explain visual baseline update
```

## Standards

- TypeScript strict mode; no `any`, no `@ts-ignore`.
- Locators via `getByRole`, `getByPlaceholder`/`getByLabel` or `getByTestId` — no XPath.
- Web-first assertions only; no `waitForTimeout`.
- Every test is independent and tagged (`@smoke`, `@regression`, `@api`, `@visual`, `@a11y`).
- Never weaken or delete an assertion to make a test pass. If behaviour changed on purpose,
  update the test and say so in the pull request.
- Visual baseline changes must be reviewed image by image and regenerated for Linux in Docker.

## Reporting a bug

Use the **Bug report** issue template and attach the trace (`trace.zip`) from
`test-results/` when a test fails.
