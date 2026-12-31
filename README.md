# Jagadeesh Thiruveedula: portfolio

**Forward Deployed AI Architect.** 11+ years moving enterprises from legacy systems to the cloud, then to production AI.

- **Live site:** <https://jthiruveedula.github.io>
- **3D career journey:** <https://jthiruveedula.github.io/journey/>
- **Résumé:** <https://jthiruveedula.github.io/resume.html>
- **LinkedIn:** <https://www.linkedin.com/in/jagadeesh-thiruveedula>

[![Portfolio preview card](public/og-image-v2.png)](https://jthiruveedula.github.io)

## The story

```mermaid
flowchart LR
  A["Legacy systems<br/>COBOL, Hadoop, Teradata"] --> B["Cloud platforms<br/>GCP, AWS, BigQuery"] --> C["Enterprise AI<br/>RAG, agents, evaluation"]
```

| 500+ TiB | $2M+ | 1B+ | 50M+ |
| :---: | :---: | :---: | :---: |
| migrated to the cloud across HCA, Schwab and Wiley | cost savings delivered | daily events at 99.9% uptime | documents behind private LLM apps |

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
| Snowflake to BigQuery modernization | John Wiley & Sons | ~150 TB migrated, zero data loss across 200+ ETL workflows |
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
The Playwright config is in `tests/`: use the `npm run test:e2e*` scripts, or pass `-c tests/playwright.config.ts`.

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
  home/                  Main page: one folder per scene, plus shared/
  journey/               The 3D skyline and its chapters
  data/portfolio.ts      Career facts used by the 3D journey
  components/, lib/      Shared pieces of the journey
  styles/globals.css     Journey design tokens
scripts/                 Page assembly, sitemap date, project board sync
public/                  Résumé, link preview image, robots.txt, llms.txt
tests/                   Playwright config and browser tests (e2e/)
```

**To change the main page,** edit the scene folders in `src/home/`. The story runs in order: `opening`, `legacy`, `cloud`, `ai`, `closing`. `journey/journey.html` holds the shared menu, icons and dialog. `scripts/assemble-home.mjs` joins them into `index.html` at build time.

Some facts are repeated by hand. When one changes, update these too:

- `src/data/portfolio.ts` and `src/journey/chapters.ts`
- `public/resume.html`
- `public/llms.txt`
- `index.html` (title, description and structured data)

## Design rules

- **One line runs through the page.** It starts as an old warehouse pipe and ends as a working AI system.
- **Readable without JavaScript.** All content is in the HTML. Motion only adds to it.
- **Light and dark** are both designed, and the visitor's choice is remembered.
- **Five motion verbs.** Cut, draw, settle, track and grade. Visitors who prefer reduced motion get the finished drawing.
- **Samples are labelled.** Any sample value, chart or chat is marked "Illustrative".
- **3D stays on `/journey/`.** The main page never loads it.

## Release and rollback

1. Pull requests run lint, type checks, a build, size limits and the browser tests their changes affect (`scripts/affected-specs.mjs`).
2. Publishing a GitHub Release starts [`deploy.yml`](.github/workflows/deploy.yml). The tag must be `v` plus the version in `package.json`.
3. The site goes live only after the build and tests pass.
4. To go back, run [`rollback.yml`](.github/workflows/rollback.yml) with the version to restore. No new release is needed.
