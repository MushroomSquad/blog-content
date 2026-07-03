# blog-content

Obsidian vault backing [mushroomsquad.com/blog](https://mushroomsquad.com/blog/). This repo holds
the source notes; `MushroomSquad/blog-site` (private) transforms and renders them at build time.

## Frontmatter contract

Every publishable note needs:

```yaml
---
title: Post title
description: Optional one-line summary
date: 2026-07-03
tags: [tag-one, tag-two]
draft: false
lang: ru # or en
translationKey: some-shared-id
---
```

- `draft: true` (or the key omitted as `true`) skips validation and publishing entirely.
- `translationKey` links a note to its counterpart in the other language — both sides use the
  same key. A note with no counterpart yet is fine; the site falls back silently.
- `order` (number, optional) is available for manual sort overrides; not required.

`scripts/validate-frontmatter.mjs` enforces this schema (mirrors `PublishableSchema` in
`MushroomSquad/blog-site`'s `content-repo-ci` origin — keep both in sync if the schema changes).

## CI

`.gitlab-ci.yml` runs `validate-frontmatter.mjs` against every note, then triggers the site-repo's
pipeline on success. Required CI/CD variables (Settings → CI/CD → Variables) on this project:

- `SITE_REPO_PROJECT_PATH` — the site-repo's GitLab path, e.g. `group/blog-site`.

The site-repo's own pipeline additionally needs a `CONTENT_REPO_URL` variable with an HTTPS clone
URL carrying a read-only deploy token from this repo (Settings → Repository → Deploy tokens).

## Running validation locally

```bash
npm install zod gray-matter
node scripts/validate-frontmatter.mjs .
```
