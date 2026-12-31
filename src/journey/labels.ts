import * as THREE from 'three'
import type { Layer } from './layers'

export interface LabelSpec {
  text: string
  sub?: string
  position: THREE.Vector3
  district: number
}

// Label sizes are CSS pixels: a sprite keeps the same on-screen size at any distance.
const HEIGHT = 78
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
const RENDER_ORDER = 10
const BOB_AMPLITUDE = 0.15
const BOB_SPEED = 1.1
const OTHER_OPACITY = 0.75 // districts other than the one being read
const HEADER_PX = 56
const PANEL_PX = 580 // wide screens: the chapter card owns this much of the left side
const HIDE_BELOW = 0.01

function drawLabel(spec: LabelSpec, scale: number): { map: THREE.CanvasTexture; width: number } {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  const title = spec.text.toUpperCase()
  ctx.font = TITLE_FONT
  ctx.letterSpacing = TITLE_SPACING
  const titleW = ctx.measureText(title).width
  ctx.font = SUB_FONT
  ctx.letterSpacing = '0px'
  const subW = ctx.measureText(spec.sub ?? '').width
  const width = Math.ceil(Math.max(titleW, subW)) + TEXT_X + PAD_RIGHT
  canvas.width = width * scale
  canvas.height = HEIGHT * scale
  ctx.scale(scale, scale)

  const backing = ctx.createLinearGradient(0, 0, width, 0)
  backing.addColorStop(0, BACKING_INNER)
  backing.addColorStop(0.7, BACKING_INNER)
  backing.addColorStop(1, BACKING_OUTER)
  ctx.fillStyle = backing
  ctx.fillRect(0, 0, width, HEIGHT)
  ctx.fillStyle = TEXT_COLOR
  ctx.fillRect(14, 14, 2, HEIGHT - 28)

  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  ctx.letterSpacing = TITLE_SPACING
  ctx.font = TITLE_FONT
  ctx.fillText(title, TEXT_X, spec.sub ? 28 : HEIGHT / 2)
  if (spec.sub) {
    ctx.fillStyle = SUB_COLOR
    ctx.letterSpacing = '0px'
    ctx.font = SUB_FONT
    ctx.fillText(spec.sub, TEXT_X, 56)
  }

  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 4
  return { map, width }
}

export function createLabels(
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  canvas: HTMLCanvasElement,
  specs: readonly LabelSpec[],
  visibility: (district: number, progress: number) => number,
): Layer {
  const scale = Math.min(MAX_SCALE, Math.max(2, Math.ceil(window.devicePixelRatio || 1)))
  const point = new THREE.Vector3()

  const items = specs.map((spec) => {
    const { map, width } = drawLabel(spec, scale)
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
    sprite.visible = false
    scene.add(sprite)
    return { spec, sprite, material, map, width }
  })

  return {
    update(progress, time) {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      const current = Math.round(progress * (specs.length - 1))
      const unitsPerPx = (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)) / Math.max(1, h)
      camera.updateMatrixWorld()
      // The district being read is placed first; any label that would collide is left out.
      const placed: { x: number; y: number; width: number }[] = []
      const order = [...items].sort(
        (a, b) => Math.abs(a.spec.district - current) - Math.abs(b.spec.district - current),
      )
      const k = w > 900 ? 1 : NARROW_K
      const height = HEIGHT * k
      for (const { spec, sprite, material, width: full } of order) {
        const width = full * k
        sprite.position.copy(spec.position)
        sprite.position.y += Math.sin(time * BOB_SPEED + spec.position.x) * BOB_AMPLITUDE
        const depth = -point.copy(sprite.position).applyMatrix4(camera.matrixWorldInverse).z
        sprite.scale.set(width * depth * unitsPerPx, height * depth * unitsPerPx, 1)
        point.copy(sprite.position).project(camera)
        let x = ((point.x + 1) / 2) * w - width / 2
        let y = ((1 - point.y) / 2) * h - height / 2
        // The district being read always keeps its name: nudge it back into view.
        sprite.center.set(0.5, 0.5)
        const left = w > 900 ? PANEL_PX : 8
        if (spec.district === current) {
          const dx = Math.max(left + 1 - x, Math.min(0, w - 9 - width - x))
          const dy = Math.max(0, HEADER_PX + 8 - y)
          sprite.center.set(0.5 - dx / width, 0.5 + dy / height)
          x += dx
          y += dy
        }
        const clear =
          depth > 0 &&
          y > HEADER_PX &&
          x >= left &&
          x + width <= w - 8 &&
          !placed.some((p) => x < p.x + p.width + 8 && p.x < x + width + 8 && Math.abs(y - p.y) < height + 8)
        const grown = Math.min(1, Math.max(0, visibility(spec.district, progress)))
        material.opacity = clear ? grown * (spec.district === current ? 1 : OTHER_OPACITY) : 0
        sprite.visible = material.opacity >= HIDE_BELOW
        if (sprite.visible) placed.push({ x, y, width })
      }
    },
    dispose() {
      for (const { sprite, material, map } of items) {
        scene.remove(sprite)
        map.dispose()
        material.dispose()
      }
      items.length = 0
    },
  }
}
