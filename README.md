# Hello Stu v2.0

A modern Astro v6 static site with Sveltia CMS, automated image generation, and strict mobile-first CSS.

## Quick Start

1. **Install dependencies:**
   npm install
2. **Start the dev server:**
   npm run dev
3. **Build for production:**
   npm run build

## Key Features

- Astro v6 with Content Layer API for Markdown/MDX
- Sveltia CMS for content editing
- Native Photo Portfolio (`/photos`) with responsive masonry layout, dynamic build-time EXIF metadata extraction (`exifr`), and accessible lightbox modal
- Build-time Raindrop.io bookmark, highlight, and collection integration (`<RaindropBookmarks />`) powering `/now` and the `/movies` masonry grid with decade filtering
- OPML-powered Blogroll (`/blogroll`) parsed at build time from `src/data/subscriptions.opml` (`Blogs` category) with RSS links and client-side sorting (A-Z, Z-A, Domain, Shuffle)
- Interactive `<VoiceReader />` MDX audio widget with multi-voice selector and pre-generated Gemini TTS `.mp3` tracks (`src/scripts/generate-post-audio.mjs`)
- AI-driven semantic recommendation engine (Gemini embeddings + 3.5 Flash reasoning + MMR diversity + pirate easter egg mode)
- Automated OG and preview image generation (Node + Puppeteer)
- Modular, mobile-first CSS with a single desktop breakpoint
- Strict 5-variable color palette
- Robust static asset/image handling
- Automated migration and normalization scripts
- RSS feed generation with sanitized post content and metadata links
- Automatic post last-updated timestamps (Git-based with filesystem fallback)

## Docs

See the [docs/](docs/) folder for full guides and details:

- [Project setup](docs/project-setup-guide.md)
- [Recommendations guide](docs/recommendations-guide.md)
- [Raindrop.io integration guide](docs/raindrop-guide.md)
- [Sveltia CMS guide](docs/sveltia-cms.md)
- [OG image generation](docs/og-image-generation-guide.md)
- [Preview image generation](docs/preview-image-generation-guide.md)
- [Analytics setup](docs/analytics.md)
- [Astro Markdown guide](docs/astro-markdown-guide.md)
- [Astro v6 migration notes](docs/astro-v6-migration.md)
- [CSS naming conventions](docs/css-naming-conventions.md)
- [Component overview](docs/component-overview.md)
- [MDX image gallery guide](docs/mdx-image-gallery-guide.md)
- [To-do & project plan](docs/_to-do.md)

## RSS and Last Updated

- RSS endpoint implementation: `src/pages/rss-feed.xml.js`
- Post page last-updated implementation: `src/pages/posts/[slug].astro`
- Last-updated display logic: `src/layouts/MarkdownPostLayout.astro`

Summary:

- RSS strips non-feed-friendly elements (interactive MDX components, iframes, images), inserts notices, and links readers to the full post.
- RSS appends `Post last updated:` for each item.
- Post pages show `Updated on ...` only when the resolved last-updated timestamp is newer than `pubDate`.
- Last-updated values are automatic and are not entered in CMS frontmatter.

## Automation & Workflow

- See [Recommendations guide](docs/recommendations-guide.md) for semantic recommendations and voice prompt tuning.
- See [Raindrop.io integration guide](docs/raindrop-guide.md) for syncing whitelisted Raindrop collections and embedding bookmarks/grids in MDX.
- See [OG image generation guide](docs/og-image-generation-guide.md) and [Preview image generation guide](docs/preview-image-generation-guide.md) for automation details.
- See [Sveltia CMS guide](docs/sveltia-cms.md) for content workflow and prebuild automation.
- See [Analytics setup](docs/analytics.md) for the Umami Cloud script and where it is loaded.

## Optional `featureImage` Frontmatter

Posts and pages can now define an optional `featureImage` field in frontmatter.

- Supported on: markdown posts, MDX posts, and MDX pages.
- Recommended path format: `/src/assets/images/your-image.jpg`
- Used by:
  - home page image stream component (`PostImageScroller`)
  - social OG image generation script
  - preview image generation script

Selection precedence is:

1. `featureImage` (if present and resolvable)
2. first markdown image in the body
3. script fallback background image

Example frontmatter:

```yaml
---
title: Example post
slug: example-post
pubDate: 2026-04-20T10:00:00
description: Example
featureImage: /src/assets/images/example.jpg
---
```

## Agent & Onboarding Notes

See [agent.md](agent.md) for co-pilot/agent onboarding, automation gotchas, and troubleshooting tips.

## Requirements

- Node.js 24.x (see .nvmrc)

---

For migration, automation, and style system details, see [docs/\_to-do.md](docs/_to-do.md) and [docs/](docs/).
