# Jagadeesh Thiruveedula: portfolio

**Forward Deployed AI Architect.** 11+ years moving enterprises from legacy systems to the cloud, then to production AI.

- **Live site:** <https://jthiruveedula.github.io>
- **3D career journey:** <https://jthiruveedula.github.io/journey/>
- **Résumé:** <https://jthiruveedula.github.io/resume.html>
- **LinkedIn:** <https://www.linkedin.com/in/jagadeesh-thiruveedula>

[![Portfolio preview card](public/og-image.png)](https://jthiruveedula.github.io)

## The story

```mermaid
flowchart LR
  A["Legacy systems<br/>COBOL, Hadoop, Teradata"] --> B["Cloud platforms<br/>GCP, AWS, BigQuery"] --> C["Enterprise AI<br/>RAG, agents, evaluation"]
```

| 500+ TiB | $2M+ | 1B+ | 50M+ |
| :---: | :---: | :---: | :---: |
| migrated from Snowflake to BigQuery | cost savings delivered | daily events at 99.9% uptime | documents behind private LLM apps |

### Current work

At one of the largest US healthcare companies: AI that answers, acts and improves.

```mermaid
flowchart LR
  Q[Question] --> G1{{Model Armor}} --> S[Search company knowledge] --> L[LLM summary] --> G2{{Model Armor}} --> R[Answer with sources]
  R -. feedback .-> E[Evaluation set] -. prompt update .-> L
```

An agent built with Google's Agent Development Kit (ADK) also calls RAG pipelines, backend apps through MCP, and Rust containers for calculations. The site has an interactive version, with illustrative sample questions and dashboard values.

### Featured projects

| Project | Client | Result |
| --- | --- | --- |
| Private LLM research assistant and agent platform | John Wiley & Sons | RAG over 50M+ documents at 95% grounded accuracy, 60% tier-1 ticket deflection |
| Snowflake to BigQuery modernization | John Wiley & Sons | 500+ TiB migrated, zero data loss across 200+ ETL workflows |
| COBOL to cloud code translation with GenAI | Definity | 12 legacy workstreams triaged, 5 reusable transformation patterns |
| AWS to GCP migration | NRG Energy | Under 30 minutes of cutover downtime, reporting latency down 40% |
| HIPAA real-time streaming and GenAI accelerators | HCA Healthcare | 50+ sources streaming in real time, delivery timelines cut 50% |
| Hadoop and Teradata to GCP migration | Charles Schwab | $1M+ annual savings, 1B+ daily records with zero data loss |

Full details live in [`src/data/portfolio.ts`](src/data/portfolio.ts).

## Run it locally

Needs Node 22.13 or later in the 22 line (see [`.nvmrc`](.nvmrc)).

```bash
npm ci
npm run dev        # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run build` | Builds the static site into `out/` |
| `npm run preview` | Serves that build at http://localhost:4173 |
| `npm run lint` | Runs ESLint |
| `npm run typecheck` | Runs the TypeScript compiler without output |
| `npm run test:e2e:all` | Runs Playwright on desktop and mobile Chromium |

The first test run on a new machine needs `npx playwright install chromium`.

## Stack

| Layer | Tool |
| --- | --- |
| Build | Vite 8, static output |
| UI | React 19, TypeScript (strict) |
| Styling | Tailwind CSS 4, OKLCH design tokens |
| Animation | GSAP with ScrollTrigger, Lenis smooth scroll |
| 3D | three.js, loaded only when needed |
| Tests | Playwright |
| Hosting | GitHub Pages |

## How it is organized

```text
index.html               Main page entry
journey/index.html       3D career journey entry (a separate page)
src/
  App.tsx                Page order
  components/            Page sections, navigation, command palette, backgrounds
  data/portfolio.ts      Main content source: profile, roles, projects, skills, metrics
  data/scenes.ts         Career chapters on the main page
  data/flight.ts         Opening film scenes
  journey/               The 3D skyline and its chapters
  lib/                   Shared hooks, pointer and motion helpers
  styles/                Design tokens (globals.css) and section styles
scene-sources/           Original stills, used only at build time
scripts/                 Image grading, sitemap date, project board sync
public/                  Résumé, link preview image, robots.txt, llms.txt
tests/e2e/               Browser tests
```

**To change content,** edit `src/data/portfolio.ts`; the types in `src/data/types.ts` check its shape. Some facts are repeated in other files, so update these too:

- `public/resume.html`
- `public/llms.txt`
- `index.html` (title, description and structured data)
- `src/journey/chapters.ts`
- `src/components/LiveAI.tsx` (current work)

## Design rules

- **Content first.** The opening film can be skipped, and its story is repeated as text below it.
- **One main accent.** Azure on a near-black ground. Coral is reserved for a single word in a headline.
- **Three typefaces.** Bricolage Grotesque for display, Geist for body text, JetBrains Mono for labels.
- **Five motion verbs.** Cut, draw, settle, track and grade. Anything else stays still. The rules are at the top of [`globals.css`](src/styles/globals.css).
- **3D is optional.** The dust field and the journey skyline need WebGL and are skipped when a visitor prefers reduced motion. The content is complete without them.
- **Film stills are graded at build time.** `scripts/grade-scenes.mjs` matches them to the page colors, so changing the palette means running it again.

## Release and rollback

1. Pull requests run lint, type checks, a build, size limits and browser tests.
2. Publishing a GitHub Release starts [`deploy.yml`](.github/workflows/deploy.yml). The tag must be `v` plus the version in `package.json`.
3. The site goes live only after the build and tests pass.
4. To go back, run [`rollback.yml`](.github/workflows/rollback.yml) with the version to restore. No new release is needed.
