# FlowMotion

An animation engine that turns live events into motion you can pause, rewind and replay.

- `packages/flowmotion`: the simple animation library, now the main project
- `packages/core`: the earlier event replay engine
- `packages/react`: components and hooks
- `benchmarks`: speed and size tests against other libraries
- `apps/web`: the website
- `docs/engine-plan.md`: what is planned, and in what order

Needs Node 22.18 or later and pnpm 10.

```bash
pnpm install
```

```bash
pnpm dev
```

Checks: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`.

Set `NEXT_PUBLIC_SITE_URL` to the public address when building for production. Canonical links use it.

MIT licensed.
