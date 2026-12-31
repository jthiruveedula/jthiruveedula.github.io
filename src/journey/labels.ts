import * as THREE from 'three'

export interface LabelSpec {
  text: string
  sub?: string
  /** Short year shown at the district's base on the overview (none for the spire). */
  tag?: string
  /** World points the full label has to sit above. */
  roof: THREE.Vector3[]
  /** World points on the ground the year tag has to sit below. */
  base: THREE.Vector3[]
  district: number
}

/** Screen rectangles in CSS pixels. */
export type Box = Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom'>

// Label sizes are CSS pixels: a sprite keeps the same on-screen size at any distance.
const HEIGHT = 78
const SHORT_HEIGHT = 50 // title only
const NARROW_K = 0.78 // phones: smaller, the city still needs the room
const MAX_SCALE = 3
const FONT_FAMILY = 'ui-monospace, SFMono-Regular, Menlo, monospace'
const TITLE_FONT = `600 24px ${FONT_FAMILY}`
const TITLE_SPACING = '3px'
const SUB_FONT = `400 17px ${FONT_FAMILY}`
const TEXT_COLOR = '#00caf4'
const SUB_COLOR = '#9b9ea4'
const BACKING_INNER = 'rgba(6, 10, 16, 0.62)'
const BACKING_OUTER = 'rgba(6, 10, 16, 0)'
const TEXT_X = 34
const PAD_RIGHT = 56
const TAG_PAD_RIGHT = 32
const GAP = 10 // between a label and the roofline or base it belongs to
const SPIRE_HALF_W = 1.2 // world units, for keeping labels off the spire
const RENDER_ORDER = 10
const BOB_PX = 3
const BOB_SPEED = 1.1
const OTHER_OPACITY = 0.75 // districts other than the one being read
const HEADER_PX = 56
const PANEL_PX = 580 // wide screens: the chapter card owns this much of the left side
const HIDE_BELOW = 0.01

function drawLabel(text: string, sub: string | undefined, padRight: number, scale: number) {
  const height = sub ? HEIGHT : SHORT_HEIGHT
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  const title = text.toUpperCase()
  ctx.font = TITLE_FONT
  ctx.letterSpacing = TITLE_SPACING
  const titleW = ctx.measureText(title).width
  ctx.font = SUB_FONT
  ctx.letterSpacing = '0px'
  const subW = ctx.measureText(sub ?? '').width
  const width = Math.ceil(Math.max(titleW, subW)) + TEXT_X + padRight
  canvas.width = width * scale
  canvas.height = height * scale
  ctx.scale(scale, scale)

  const backing = ctx.createLinearGradient(0, 0, width, 0)
  backing.addColorStop(0, BACKING_INNER)
  backing.addColorStop(0.7, BACKING_INNER)
  backing.addColorStop(1, BACKING_OUTER)
  ctx.fillStyle = backing
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = TEXT_COLOR
  ctx.fillRect(14, sub ? 14 : 11, 2, height - (sub ? 28 : 22))

  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  ctx.letterSpacing = TITLE_SPACING
  ctx.font = TITLE_FONT
  ctx.fillText(title, TEXT_X, sub ? 28 : height / 2)
  if (sub) {
    ctx.fillStyle = SUB_COLOR
    ctx.letterSpacing = '0px'
    ctx.font = SUB_FONT
    ctx.fillText(sub, TEXT_X, 56)
  }

  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 4
  return { map, width, height }
}

export function createLabels(
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  canvas: HTMLCanvasElement,
  specs: readonly LabelSpec[],
  chapterCount: number,
  visibility: (district: number, progress: number) => number,
) {
  const scale = Math.min(MAX_SCALE, Math.max(2, Math.ceil(window.devicePixelRatio || 1)))
  const point = new THREE.Vector3()

  const makeSprite = (text: string, sub: string | undefined, padRight: number) => {
    const { map, width, height } = drawLabel(text, sub, padRight, scale)
    const material = new THREE.SpriteMaterial({
      map,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
      fog: false,
      sizeAttenuation: true,
    })
    const sprite = new THREE.Sprite(material)
    sprite.renderOrder = RENDER_ORDER
    sprite.frustumCulled = false // placed by moving `center`, so the anchor may be off screen
    sprite.visible = false
    scene.add(sprite)
    return { sprite, material, map, width, height }
  }
  type Label = ReturnType<typeof makeSprite>

  const items = specs.map((spec) => ({
    spec,
    full: makeSprite(spec.text, spec.sub, spec.sub ? PAD_RIGHT : TAG_PAD_RIGHT),
    tag: spec.tag ? makeSprite(spec.tag, undefined, TAG_PAD_RIGHT) : null,
  }))

  const hits = (a: Box, b: Box) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom

  return {
    update(progress: number, time: number, covers: readonly Box[]) {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      const current = Math.min(specs.length - 1, Math.round(progress * (chapterCount - 1))) // later chapters share the last district
      const overview = current === specs.length - 1
      const unitsPerPx = (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)) / Math.max(1, h)
      const k = w > 900 ? 1 : NARROW_K
      const minX = w > 900 ? PANEL_PX : 8
      camera.updateMatrixWorld()

      const screen = (v: THREE.Vector3, grown = 1) => {
        point.copy(v)
        point.y *= grown
        const depth = -point.applyMatrix4(camera.matrixWorldInverse).z
        point.applyMatrix4(camera.projectionMatrix)
        return { x: ((point.x + 1) / 2) * w, y: ((1 - point.y) / 2) * h, depth }
      }
      const bounds = (points: readonly THREE.Vector3[], grown: number) => {
        const s = points.map((v) => screen(v, grown))
        const xs = s.map((p) => p.x)
        const ys = s.map((p) => p.y)
        return { cx: (Math.min(...xs) + Math.max(...xs)) / 2, top: Math.min(...ys), bottom: Math.max(...ys) }
      }

      // Cards and, once it stands, the spire are off limits to every label.
      const taken: Box[] = [...covers]
      const spire = items[items.length - 1]
      const spireGrown = visibility(spire.spec.district, progress)
      let spireX = 0
      let spireHalf = 0
      if (overview && spireGrown > 0) {
        const apex = screen(spire.spec.roof[0], spireGrown)
        const foot = screen(point.set(0, 0, 0).clone())
        spireHalf = SPIRE_HALF_W / (apex.depth * unitsPerPx)
        spireX = apex.x
        taken.push({ left: apex.x - spireHalf, right: apex.x + spireHalf, top: apex.y, bottom: foot.y })
      }

      const hide = (label: Label) => {
        label.sprite.visible = false
      }
      /** Shows `label` at the first candidate spot (top-left, CSS px) that is free. */
      const place = (label: Label, anchor: THREE.Vector3, spots: { x: number; y: number }[], opacity: number) => {
        const width = label.width * k
        const height = label.height * k
        const at = screen(anchor)
        const bob = Math.sin(time * BOB_SPEED + anchor.x) * BOB_PX
        for (const spot of spots) {
          const x = Math.max(minX + 1, Math.min(spot.x, w - 9 - width))
          const y = Math.max(HEADER_PX + 8, spot.y + bob)
          const box = { left: x, right: x + width, top: y, bottom: y + height }
          if (at.depth <= 0 || opacity < HIDE_BELOW || box.bottom > h - 8 || taken.some((t) => hits(box, t))) continue
          const dx = x + width / 2 - at.x
          const dy = y + height / 2 - at.y
          label.sprite.position.copy(anchor)
          label.sprite.center.set(0.5 - dx / width, 0.5 + dy / height)
          label.sprite.scale.set(width * at.depth * unitsPerPx, height * at.depth * unitsPerPx, 1)
          label.material.opacity = opacity
          label.sprite.visible = true
          taken.push(box)
          return
        }
        hide(label)
      }

      // The district being read is placed first.
      const order = [...items].sort((a, b) => Number(b.spec.district === current) - Number(a.spec.district === current))
      for (const { spec, full, tag } of order) {
        const grown = Math.min(1, Math.max(0, visibility(spec.district, progress)))
        const active = spec.district === current
        if (!active) hide(full)
        if (tag && !overview) hide(tag)
        if (active) {
          const roof = bounds(spec.roof, grown)
          const width = full.width * k
          const above = { x: roof.cx - width / 2, y: roof.top - full.height * k - GAP }
          // The spire reaches the header on short screens: its name then goes beside the tip.
          const beside = [
            { x: spireX + spireHalf + 8, y: roof.top },
            { x: spireX - spireHalf - 8 - width, y: roof.top },
          ]
          const spots = spec.tag || above.y >= HEADER_PX + 8 ? [above, ...beside] : beside
          place(full, spec.roof[0], spots, grown)
        } else if (tag && overview) {
          const base = bounds(spec.base, 1)
          const roof = bounds(spec.roof, grown)
          const width = tag.width * k
          const x = base.cx - width / 2
          const y = base.bottom + GAP / 2
          const out = base.cx < spireX ? -width / 2 : width / 2
          place(
            tag,
            spec.base[0],
            [
              { x, y },
              { x: x + out, y },
              { x: x + 2 * out, y },
              { x, y: y + tag.height * k + GAP },
              { x, y: roof.top - tag.height * k - GAP },
            ],
            grown * OTHER_OPACITY,
          )
        }
      }
    },
    dispose() {
      for (const { full, tag } of items) {
        for (const label of [full, tag]) {
          if (!label) continue
          scene.remove(label.sprite)
          label.map.dispose()
          label.material.dispose()
        }
      }
      items.length = 0
    },
  }
}
