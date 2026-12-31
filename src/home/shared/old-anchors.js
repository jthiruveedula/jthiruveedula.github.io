/* Links shared before version 8, and the /journey/ page, use section ids the page no longer has. */
const SECTIONS = {
  arc: 'top',
  index: 'top',
  ledger: 'legacy',
  systems: 'cloud',
  'live-ai': 'now',
  skills: 'toolkit',
}
const PROJECTS = ['definity', 'schwab', 'hca', 'nrg', 'wiley']

export function followOldAnchor() {
  const id = location.hash.slice(1)
  if (!id || document.getElementById(id)) return
  const target = SECTIONS[id] ?? PROJECTS.find((name) => id.startsWith(`${name}-`))
  const section = target && document.getElementById(target)
  if (!section) return
  history.replaceState(null, '', `#${target}`)
  section.scrollIntoView({ behavior: 'instant' })
}
