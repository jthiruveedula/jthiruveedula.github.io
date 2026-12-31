import { readFileSync } from 'node:fs'

const dir = new URL('../src/home/', import.meta.url)
const MARKER = '<!-- home -->'

const read = (file) => readFileSync(new URL(`${file}/${file}.html`, dir), 'utf8').trim()

/** Named blocks of one scene file: <!-- region:NAME --> … <!-- /region:NAME --> */
function regions(file) {
  const found = {}
  for (const [, name, body] of read(file).matchAll(/<!-- region:(\w+) -->([\s\S]*?)<!-- \/region:\1 -->/g)) found[name] = body.trim()
  return (name) => {
    if (!found[name]) throw new Error(`src/home/${file}/${file}.html has no region "${name}"`)
    return found[name]
  }
}

function homeHtml() {
  const journey = regions('journey')
  const opening = regions('opening')
  const closing = regions('closing')
  return [
    '<a class="skip" href="#content">Skip to content</a>',
    journey('sprite'),
    opening('header').replace('<!-- mount:journey:nav -->', () => journey('nav')),
    '<main id="content">',
    journey('track'),
    opening('main'),
    ...['legacy', 'cloud', 'ai'].map((file) => read(file)),
    closing('main'),
    '</main>',
    closing('footer'),
    journey('dialog'),
  ].join('\n')
}

/** Puts the scenes into index.html at build time, so the page reads fully without JavaScript. */
export function assembleHome() {
  return {
    name: 'assemble-home',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => (html.includes(MARKER) ? html.replace(MARKER, homeHtml) : html),
    },
    handleHotUpdate({ file, server }) {
      if (/src\/home\/.*\.html$/.test(file)) server.ws.send({ type: 'full-reload' })
    },
  }
}
