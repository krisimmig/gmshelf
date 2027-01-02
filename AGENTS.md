# Project Rules for Agents

## Changelog and Versioning

- Update `client/src/changelog.js` (newest entry first, concise visitor-facing wording) for every major or user-visible change.
- Bump the matching `version` in `package.json` and `package-lock.json` (`version` and `packages[""].version`) whenever adding a changelog entry: use a minor bump for features/major changes and a patch bump for content or small fixes.
- When adding new tools directly in source code (`server/data/added-tools/`), include a changelog item listing the added tool names (e.g. `Added tools: Tool A, Tool B`) and bump the version to match.
- Tag every version bump once its commit is on `main`: create an annotated tag `v<version>` matching `package.json` on that commit, then push it with the branch (e.g. `git tag -a v1.7.0 -m "GMShelf 1.7.0"`, `git push origin main v1.7.0`). Don't move or reuse a tag that has been pushed.

## Publishing Tools Approved on Development

- Send them to production with `npm run push-tools` (see README), always with `--dry-run` first. This needs no commit, changelog entry, or version bump.
- Never print or commit `GMSHELF_IMPORT_TOKEN`.

## Adding Tools via Source Code

- Put new tools in `server/data/added-tools/<slug>/listing.json` (plus optional local screenshots named `^[a-z0-9-]+\.(png|jpe?g|webp|gif)$`). `server/data/catalog.js` only seeds empty databases and does not add tools to existing deployments.
- Before adding a tool, verify it does not collide on slug, normalized URL, or name (`server/duplicates.js`) and is not blocked (`server/blocked-tools.js`).
- Keep field values strictly within the allowed lists:
  - `pricing_model`, `platforms`, `ai_used`: `client/src/toolOptions.js`
  - `project_stage`: `client/src/projectStages.js`
  - `systems`: `KNOWN_SYSTEMS` in `server/routes/categories.js` plus `System-Agnostic` and `Multi-System`
  - `categories`: `CATEGORIES` in `server/data/catalog.js` (1–3 categories reflecting what people search for, not every feature)
  - `maker_type`: `Indie`, `Small Team`, `Community`, or `Studio`
- Set `description_source` to `"directory"` for directory-written descriptions, and leave `ai_used` as `""` unless the creator explicitly states whether AI was used.

## Keeping Shared Option Lists in Sync

- When changing supported systems, pricing models, platforms, AI usage options, or project stages, update every synchronized copy: `client/src/toolOptions.js`, `client/src/projectStages.js`, `client/src/components/SubmitAppModal.vue`, `server/routes/apps.js`, `server/routes/categories.js`, `server/scripts/ingest-reddit.js`, and `server/tool-import.js` (platforms).
