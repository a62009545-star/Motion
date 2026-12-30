# FlowMotion

A small animation library. Move anything on a web page with one line of code, in plain HTML or React.

- `packages/flowmotion`: the simple animation library, with its UI parts and React components
- `packages/core`: the earlier event replay engine
- `packages/react`: React components for that engine
- `benchmarks`: speed and size tests against other libraries
- `apps/web`: the website
- `docs/deploy.md`: how to publish the library and the site
- `docs/engine-plan.md`: the plan for the earlier engine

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
