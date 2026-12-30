# Putting FlowMotion online

Nothing here has been done yet. Each part needs the owner's go-ahead.

## Before the first release

1. Decide the name in `LICENSE`. It says "FlowMotion contributors" now.
2. Test the site and the library in Safari and Firefox.
3. Check that the npm name `flowmotion` is still free.

## Publish the library to npm

1. In `packages/flowmotion/package.json`, set `version` to `0.1.0` and remove `"private": true`.
2. Look at what will be sent:

   ```bash
   pnpm --filter flowmotion build
   ```

   ```bash
   pnpm --filter flowmotion publish --dry-run
   ```

3. Sign in with `npm login`, then publish:

   ```bash
   pnpm --filter flowmotion publish --access public
   ```

4. In `apps/web/lib/site.ts`, set `published` to `true`. In `apps/web/content/docs/installation.mdx` and `apps/web/content/changelog.mdx`, remove the sentences that say it isn't on npm.

## Put the website online

The site is a normal Next.js app, so any host that runs Next.js works.

| Setting | Value |
| --- | --- |
| Folder | `apps/web` |
| Install | `pnpm install` from the top folder |
| Build | `pnpm build:packages && pnpm --filter web build` from the top folder |
| Start, if the host asks | `pnpm --filter web start` |
| Node | 22.18 or later |
| `NEXT_PUBLIC_SITE_URL` | The public address, such as `https://example.com` |

Set `NEXT_PUBLIC_SITE_URL` before building. Links for search engines and social images use it.

After it's online, open the home page, the playground and `/sitemap.xml`, and check that the addresses are right.
