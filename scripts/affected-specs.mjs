// Prints the specs a pull request needs, given its base ref. Prints nothing when
// everything has to run, so any doubt or failure means the full suite.
import { execFileSync } from 'node:child_process'

// journey.spec also opens /, but only for a link that home.spec checks too.
const HOME = ['home', 'smoke', 'pwa', 'seo']

// A file that matches no rule (shared code, config, workflows, anything new) runs everything.
const RULES = [
  [/^(src\/home\/|index\.html$)/, HOME],
  [/^(src\/journey\/|journey\/)/, ['journey']],
  [/^public\/resume\.html$/, ['resume']],
]

function affected(files) {
  const specs = new Set()
  for (const file of files) {
    const rule = RULES.find(([pattern]) => pattern.test(file))
    if (!rule) return []
    for (const name of rule[1]) specs.add(`tests/e2e/${name}.spec.ts`)
  }
  return [...specs]
}

try {
  const base = process.argv[2]
  if (!base) throw new Error('no base ref given')
  // --no-renames lists both sides of a move, so the old location counts too.
  const diff = execFileSync('git', ['diff', '--name-only', '--no-renames', '-z', `${base}...HEAD`], { encoding: 'utf8' })
  console.log(affected(diff.split('\0').filter(Boolean)).join(' '))
} catch (error) {
  console.error(`Running every spec: ${error.message}`)
}
