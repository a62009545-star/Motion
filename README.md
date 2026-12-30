# FlowMotion

The FlowMotion website lives in `apps/web`. The engine belongs in `packages/core` and `packages/react`, which are not in this repository yet.

Needs Node 22.18 or later and pnpm 10.

```bash
pnpm install
```

```bash
pnpm dev
```

Checks: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`.

Set `NEXT_PUBLIC_SITE_URL` to the public address when building for production. Canonical links use it.
