# Credits

| What | Source | Licence | Where |
|---|---|---|---|
| The build, its checks, the tests and the release workflow, changed for this site | [Umbrapen](https://github.com/Sour-Dev-Home/umbrapen), commit `f2467db`, by the same maintainer | Apache-2.0 | `site/`, `.github/workflows/website-release.yml` |
| The commit guards and most of `check.yml` | Underlid's own app repository, which took them over from Umbrapen; the guard for private words began in the maintainer's gpu-fleet project | The maintainer's own | `scripts/guards/`, `.pre-commit-config.yaml`, `.github/workflows/check.yml` |
| Familjen Grotesk Bold | [Familjen Grotesk](https://github.com/Familjen/Familjen-Grotesk), through `@expo-google-fonts/familjen-grotesk` 0.4.2, packed for the web | OFL-1.1 ([text](site/public/familjen-grotesk-OFL.txt)) | `site/src/fonts/` |
| Astro 7.5.3 | [astro.build](https://astro.build) | MIT | Builds the pages |
| TypeScript 7.1.2 | [typescriptlang.org](https://www.typescriptlang.org) | Apache-2.0 | Checks the types |
| Wrangler 4.176.0 | [Cloudflare](https://github.com/cloudflare/workers-sdk) | MIT or Apache-2.0 | Sends the files, in `site/publish/` |

The pictures of the app come from the app's own tests, with drawn or made-up waves. The eye and the waves on the start page
are drawn for this site.
