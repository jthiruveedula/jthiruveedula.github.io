// Renders public/resume.html from src/data/portfolio.ts and src/data/resume.ts.
// Runs before every build. `--check` writes nothing and fails if the committed
// file differs from what the data would produce.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { runnerImport } from 'vite'

const path = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url))
const load = async (p) => (await runnerImport(path(p), { configFile: false, logLevel: 'error' })).module

const { portfolio } = await load('src/data/portfolio.ts')
const { resume, resumeRoles } = await load('src/data/resume.ts')
const { profile, experience, education, certifications } = portfolio

const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const month = (ym) => (ym === 'present' ? 'Present' : `${MONTHS[Number(ym.slice(5)) - 1]} ${ym.slice(0, 4)}`)
const bare = (url) => url.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '')

const unused = Object.keys(resumeRoles).filter((c) => !experience.some((e) => e.company === c))
if (unused.length) throw new Error(`resume.ts has roles that portfolio.ts lacks: ${unused.join(', ')}`)

const title = experience[0].title
const site = 'https://jthiruveedula.github.io/'
const [place, ...availability] = profile.location.split(' · ')

const contact = [
  `<span>${esc(place)}</span>`,
  `<a href="tel:${resume.phone.href}">${resume.phone.label}</a>`,
  `<a href="mailto:${profile.email}">${profile.email}</a>`,
  ...[profile.linkedin, profile.github, site].map((url) => `<a href="${url}">${bare(url)}</a>`),
  `<span>${esc(availability.join(' · '))}</span>`,
].join('\n      <span class="sep">|</span>\n      ')

const bullet = ({ project, text }) =>
  project
    ? `        <li>\n          <span class="proj">${project}</span>\n          ${text}\n        </li>`
    : `        <li>${text}</li>`

const role = (job) => {
  const extra = resumeRoles[job.company]
  if (!extra) throw new Error(`resume.ts has no bullets for ${job.company}`)
  const omit = extra.omitTech ?? []
  const stale = omit.filter((t) => !job.tech.includes(t))
  if (stale.length) throw new Error(`omitTech for ${job.company} is not in portfolio.ts: ${stale.join(', ')}`)
  const tech = job.tech.filter((t) => !omit.includes(t))
  const when = [`${month(job.start)} – ${month(job.end)}`, job.location].filter(Boolean).join(' · ')
  return [
    '    <div class="role">',
    '      <div class="role-head">',
    `        <div class="title">${esc(job.title)} · <span class="org">${esc(extra.org ?? job.company)}</span></div>`,
    `        <div class="dates">${esc(when)}</div>`,
    '      </div>',
    extra.pod &&
      `      <div class="pod">\n        <span class="label">${extra.pod.label}</span> ${extra.pod.text}\n      </div>`,
    '      <ul class="bullets">',
    ...extra.bullets.map(bullet),
    '      </ul>',
    `      <div class="skills-line"><b>Stack:</b> ${esc(tech.join(', '))}</div>`,
    '    </div>',
  ]
    .filter(Boolean)
    .join('\n')
}

/** "Degree — School, years, City, Country" */
const school = (line) => {
  const [degree, rest] = line.split(' — ')
  const [org, years, ...city] = rest.split(', ')
  return [
    '      <div class="item">',
    `        <div class="title">${esc(degree)}</div>`,
    `        <div class="org">${esc(org)}</div>`,
    `        <div class="meta">${esc(years.replace('–', ' – '))} · ${esc(city.join(', '))}</div>`,
    '      </div>',
  ].join('\n')
}

const body = `
  <a class="back" href="/">Portfolio</a>
  <header>
    <h1>${esc(profile.name)}</h1>
    <div class="headline">
      ${esc(title)}
      ${resume.headline}
    </div>
    <p class="thesis">${resume.thesis}</p>
    <div class="contact">
      ${contact}
    </div>
  </header>

  <section aria-label="Summary">
    <h2>Executive Summary</h2>
    <p class="summary">
      ${resume.summary}
    </p>
  </section>

  <section aria-label="Highlights">
    <h2>Impact Highlights</h2>
    <div class="ach">
${resume.highlights
  .map(
    (h) =>
      `      <div class="card${h.alt ? ' alt' : ''}"><div class="num">${h.value}</div><div class="lbl">${h.label}</div></div>`,
  )
  .join('\n')}
    </div>
  </section>

  <section aria-label="Competencies">
    <h2>Core Competencies</h2>
    <div class="grid">
${resume.competencies
  .map((c) => `      <div class="row"><span class="k">${c.name}</span><span class="v">${c.detail}</span></div>`)
  .join('\n')}
    </div>
  </section>

  <section aria-label="Experience">
    <h2>Professional Experience</h2>

${experience.map(role).join('\n\n')}

  </section>

  <div class="two-col">
    <section aria-label="Education">
      <h2>Education</h2>
${education.map(school).join('\n')}
    </section>

    <section aria-label="Certifications">
      <h2>Certifications &amp; Languages</h2>
      <ul class="cert">
${certifications.map((c) => `        <li>${esc(c)}</li>`).join('\n')}
      </ul>
      <div class="item" style="margin-top:8px;">
        <div class="title">Languages</div>
        <div class="meta">${resume.languages}</div>
      </div>
    </section>
  </div>
`

const slots = {
  jsonTitle: JSON.stringify(title),
  jsonEmail: JSON.stringify(`mailto:${profile.email}`),
  jsonSameAs: JSON.stringify([profile.linkedin, profile.github]),
  body,
}
const html = readFileSync(path('scripts/resume-template.html'), 'utf8').replace(/\{\{(\w+)\}\}/g, (_, key) => {
  if (!(key in slots)) throw new Error(`Unknown slot in resume-template.html: ${key}`)
  return slots[key]
})

const out = path('public/resume.html')
if (!process.argv.includes('--check')) {
  writeFileSync(out, html)
} else if (readFileSync(out, 'utf8') !== html) {
  console.error('public/resume.html is out of sync. Edit src/data/, then run: node scripts/generate-resume.mjs')
  process.exit(1)
}
