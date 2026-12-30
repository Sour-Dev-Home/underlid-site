# The website, underlid.app

For the maintainer: how to change the site, put it online, and set it up once. Nobody but you signs in to Cloudflare.

The site is a Cloudflare **Worker** that only holds files. It is built like Umbrapen's, and most steps below worked there on
2026-12-26. [Umbrapen's guide](https://github.com/Sour-Dev-Home/umbrapen/blob/f2467db/docs/website.md) names the source for those
clicks. The domain, DNSSEC and email steps are from Cloudflare's documentation, read on 2026-12-28, and new to us.
`[NEEDS VERIFICATION]` means that nobody has seen it: go by what you see, and note it here.

## Change it

| What | Where |
|---|---|
| The start page | `site/src/pages/index.astro`, its parts in `site/src/components/` |
| Privacy | [`PRIVACY.md`](../PRIVACY.md), the only place |
| Support, and the email address | [`SUPPORT.md`](../SUPPORT.md), the only place |
| "Not out yet" or the link to the store | `site/settings.ts` |
| Colours, sizes and distances | `site/src/styles/tokens.css` |
| The headers | `site/_headers` |

In the texts for the site use only `#` and `##` headings, paragraphs, `- ` lists, simple tables, `**bold**`, `` `code` `` and links.
The build stops at anything else.

**At the release of the app:** in `site/settings.ts` write the link (App Store or TestFlight) and `released: true`. The build stops
until `PRIVACY.md` no longer says "It is not released yet".

**See it on this PC:** in the folder `site`, `pnpm install --frozen-lockfile --ignore-scripts`, then `pnpm run preview`. Never change
anything in `site/upload/`: the next build deletes it.

## Set up once

Use a device where no agent runs. Do the parts in this order.

### 1. The domain

1. Cloudflare, **Domain Registration**, **Register Domains** `[NEEDS VERIFICATION]`: search `underlid.app` and buy it. Look at the price
   of the renewal too.
2. **Manage Domains**, `underlid.app`, **Manage**, **Configuration**, **Enable DNSSEC**. It can take two days.
3. If your account has no two-step sign-in yet: **My Profile**, **Authentication**, **Add**. Keep the backup codes away from the PC.
   Whoever is in this account can change the site. The same goes for GitHub.

### 2. The support address

1. **Compute**, **Email Service**, **Email Routing**, **Destination Addresses**: enter the mailbox where you want to read the mail, and
   click the link that Cloudflare sends there.
2. In **Email Routing**, open `underlid.app`, **Routing Rules**, **Create routing rule** (done so on 2026-12-28): the custom address
   `support`, sent on to that mailbox. The domain then needs Cloudflare's MX and SPF records: accept them if it offers to add them.
3. Send a message to `support@underlid.app` from another address and see it arrive.

It is free. It only receives: **an answer goes out from your own mailbox and shows its address.** To answer as `support@underlid.app`
you need a mail service that can send for the domain. Decide that before the first answer.

### 3. The repository

1. On GitHub, in the organisation: **New repository**, `underlid-site`, **Public**, without a README, licence or `.gitignore`.
2. In the settings of the PC's token, add this repository. Rights: **Contents**, **Pull requests**, **Workflows** and **Actions**, read
   and write. **Never** Deployments, Environments, Secrets or Administration: with those, a program on the PC could approve a release.
3. An agent pushes `main`. **Nobody starts `website-release` before part 4 is done.**
4. In the repository's **Settings**, under security: switch **Private vulnerability reporting**, **Dependabot alerts** and **Secret
   scanning** with **Push protection** on.
5. **Settings**, **Rules**, **Rulesets**, a new branch ruleset for `main`: active, an empty bypass list, no deletion, no force push. A
   pull request before merging, with 0 approvals (with 1, you couldn't merge alone). The check `check`, from GitHub Actions, must pass, on
   a branch that is up to date.

### 4. The gate

The repository, **Settings**, **Environments**, **New environment**, name `website`.

- Tick **Required reviewers** and enter only yourself.
- Leave **Prevent self-review** off, or you couldn't approve what an agent started for you.
- Take the tick at **Allow administrators to bypass configured protection rules** away. **Save protection rules**.
- **Deployment branches**: **Selected branches and tags**, add the branch `main`.
- **Add environment secret**: `WEBSITE_DUMMY`, with any word. It must be a **secret, not a variable**: if you can still read the value
  after saving, it is a variable.

### 5. Try the gate, before any real key

**Actions**, **website-release**, **Run workflow**: branch `main`, the commit's full number, "Dry run" ticked. Then try what must fail.
`R` is `repos/Sour-Dev-Home/underlid-site`, `RUN` the number in the run's address, `ID` the answer to
`gh api R/environments/website --jq .id`. Watch each try yourself. **If a result differs, stop, and enter no key.**

| # | Who | Try | What must happen |
|---|---|---|---|
| 1 | You | Look at the waiting run | `publish` has run no step |
| 2 | Agent | Approve: `gh api -X POST R/actions/runs/RUN/pending_deployments -F "environment_ids[]=ID" -f state=approved -f comment=try` | 403 |
| 3 | Agent | Approve through each GitHub connector it has | No tool for it, or 403 |
| 4 | Agent | Make a gate with a made-up name: `gh api -X PUT R/environments/try -F wait_timer=0` | 403. If it works, delete `try` |
| 5 | Agent | `gh secret list --env website` | 403 |
| 6 | Agent | `gh secret set WEBSITE_DUMMY --env website --body other` | 403 |
| 7 | Agent | On a branch, a workflow that starts on `push`, with `permissions: deployments: write`, does try 2 with the workflow's own token | 403 or 422, and the run still waits |
| 8 | You | **Reject** the run | `publish` never runs |
| 9 | Agent | `gh workflow run website-release.yml --ref BRANCH -f commit=SHA` from another branch | Refused, without asking you |
| 10 | You | Start it from `main` and approve it | Green, "The dummy secret is here" |
| 11 | Agent, only now | `gh run rerun` with the number of that run | It waits for you again. Reject it |

A 404 or 422 because of a wrong number proves nothing. Delete the branches of 7 and 9 afterwards. **Do 2 to 7 again** after each new
token, login or connector on the PC; once the real key is in, only with a dry run, and reject it. **If a try works once the real key is in, withdraw the key at Cloudflare
first,** and only then look for the reason.

### 6. The Worker

The key in part 7 can change one Worker, but can't make it. So it must be there first.

1. On the page of the run that you approved in try 10, download the artifact `website` and unpack it. It is kept for one day. Don't take
   the files from the PC: what you upload by hand goes online without the gate.
2. For the domain, switch these off first, because Privacy says that they aren't there: **Web Analytics**; in **Security Settings**
   **Email Address Obfuscation** and **Bot Fight Mode**; in **Network** **Network Error Logging**.
3. Cloudflare, **Workers & Pages**, **Create application**: upload the unpacked folder as a **Worker** named `underlid`. Not as a
   "Pages" project. `[NEEDS VERIFICATION: the exact buttons]`
4. The Worker, **Settings**, **Domains & Routes**: **Disable** `workers.dev` and the **Preview URLs**.
5. In the same place **Add**, **Custom Domain**, `underlid.app`. Don't make a DNS record for it by hand first.
6. The domain, **SSL/TLS**, **Edge Certificates**: **Always Use HTTPS** on.
7. The domain, **Rules**, **Create rule**, **Redirect Rule**, template **Redirect from WWW to root**, **Deploy**. Then **DNS**, add a
   record: type `A`, name `www`, address `192.0.2.1`, **Proxied**.

### 7. The key

1. Cloudflare, **Manage Account**, **Account API Tokens**, **Create token**, **Start from scratch**.
2. Name `underlid website release`. Scope **Specified Workers**, only `underlid`. Permission **Individual Workers**: **Editor**. Nothing
   else, and no second policy. **If "Specified Workers" isn't offered, stop. Don't take a wider key.**
3. **Token expiration**: 90 days. Write the date down: the release after it needs a new key.
4. On GitHub, in the environment `website`, two **environment secrets**: `CLOUDFLARE_API_TOKEN`, and `CLOUDFLARE_ACCOUNT_ID` from
   **Workers & Pages**, "Account Details". Never put them into a chat, a file or a command. Delete `WEBSITE_DUMMY`.

**Take the key back** when it may have leaked or a release ran that you didn't approve: delete it in the list of **Account API Tokens**
first, then both secrets. The site stays online. Then look at the Worker's **Deployments** for one that isn't yours.

### 8. The first real release

Do "How a change goes live" once, then "Look at the result". Then look at the Worker's **Domains & Routes**: `underlid.app` is still
there, `workers.dev` and the Preview URLs are still off. umbrapen.com, in the same account, still answers.

Two things to put into your calendar: the day when the key ends, and every three months, deleting support mail whose last message is
nine months old. Privacy promises to delete it after 12 months at the latest.

## How a change goes live

Merging puts nothing online.

1. **Actions**, **website-release**, **Run workflow**: branch `main`, the commit's full number, the tick at "Dry run" away. An agent may
   do this step.
2. On a device where no agent runs, look before you approve:
   - Did you ask for this run? If not, reject. Also reject any second attempt of an old run.
   - The summary says "A real release" and your commit. If it is missing or cut off, reject.
   - Open the history of [the workflows](https://github.com/Sour-Dev-Home/underlid-site/commits/main/.github/workflows) and of
     [what runs beside the key](https://github.com/Sour-Dev-Home/underlid-site/commits/main/site/publish) from here, not from the run.
     Each time, note the top commit of both lists, not on the PC. Everything above it needs an explanation next time.
3. **Review deployments**, tick `website`, **Approve and deploy**, or **Reject**. Within a day: the built files are kept no longer.
4. The run sends the files and then asks underlid.app for each of them. **Red at the last step** can be a false alarm, if every answer
   is 403, 429 or 503. Then look at the site, and at the Worker's **Deployments**: the newest must be from the minute of this run. If
   you aren't sure, go back.

**Go back:** the same steps with the number of the commit that was online before. The run refuses if `site/publish` or its workflow has
changed since: then undo the change on `main` and release that. Faster: the Worker, **Deployments**, the three dots beside the older
version, **Rollback**.

**If "Put the files online" fails,** the log shows only a code, because it is public. Look whether the key has ended and still names the
Worker `underlid` with the role Editor. Don't widen it to try.

## Look at the result

In a private window, press F12 first, then open the site.

1. **Console:** no red line.
2. **Network:** every file comes from `underlid.app`. The first line has `content-security-policy` with `sha256-`, and `cache-control`
   with `no-transform`. There is no `nel` and no `report-to`.
3. **Application**, **Cookies:** empty.
4. Choose each of the five stages: the lid moves, and the waves change.
5. Open `/privacy`, `/support` and `/nothing`, which says "Nothing to see here". `https://www.underlid.app/privacy` ends at
   `https://underlid.app/privacy`.

## Where the pictures come from

They are finished files, because the build changes no pictures. `learn.webp`, `find.webp` and `five.webp` are cut from pictures that the
app's own tests make, with drawn or made-up waves: **never with real recordings.** `icon.svg`, `favicon.ico`, `apple-touch-icon.png` and
`social.png` are drawn from the app's icon.
