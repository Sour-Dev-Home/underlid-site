# underlid.app

The website of **Underlid**, a game for learning to read the stages of sleep in real, anonymised brain waves. The app
is still being built, in another repository. This one holds only its website: the start page, Privacy and Support.

- **No code from others in the pages.** No cookies, no counting code. The policy allows one script, by its hash.
- **A release needs a person.** GitHub builds one commit without any key, then waits for an approval, then sends exactly those
  files to Cloudflare with a key for this one site.
- **The build checks itself.** It stops at a dead link, an outside address, a heavy page or an unfinished text.

The waves on the start page are drawn by us. No recording is in this repository.

## Work on it

You need Node 24 and [pnpm](https://pnpm.io).

- See it: in the folder `site`, `pnpm install --frozen-lockfile --ignore-scripts`, then `pnpm run preview`.
- Check it: `bash scripts/check.sh`. The last line is `check: passed` or `check: FAILED`.
- Change it, put it online, set it up: [docs/website.md](docs/website.md).

## Licence

[Apache-2.0](LICENSE), except the font. Where things come from: [CREDITS.md](CREDITS.md). Security: [SECURITY.md](SECURITY.md).
