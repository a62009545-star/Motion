# Putting FlowMotion online

Everything is prepared, and nothing has been published. Do the library first, then the website.

## 1. Publish the library to npm

You need a free npm account. From the top folder:

```bash
pnpm install
```

```bash
npm login
```

This shows what will be sent, without sending it:

```bash
pnpm --filter flowmotion publish --access public --no-git-checks --dry-run
```

This publishes it. A version can't be published twice, and npm limits removing one:

```bash
pnpm --filter flowmotion publish --access public --no-git-checks
```

Then set `published` to `true` in `apps/web/lib/site.ts`. That removes every "not on npm yet" from the site.

## 2. Put the website online

Any host that runs Next.js works.

| Setting | Value |
| --- | --- |
| Project folder | `apps/web` |
| Install command | `pnpm install` |
| Build command | `pnpm build` |
| Start command, if the host asks | `pnpm start` |
| Node | 22.18 or later |
| `NEXT_PUBLIC_SITE_URL` | The public address, such as `https://example.com`. On Vercel you can leave it out. |

## 3. Check it

- Open the home page, the examples and the playground on a real phone.
- Open `/sitemap.xml` and check that the addresses start with your own.
- In an empty project, run `npm install flowmotion`.

The name in `LICENSE` is "FlowMotion contributors". Change it there and in `packages/flowmotion/LICENSE` if you want your own.
