/**
 * Arcada 3D de porcelana da seção "Transformação" — 10 dentes (uma única chamada de desenho,
 * com instâncias), que contam a história do sorriso ao rolar:
 *
 *   clareamento  → de amarelado e manchado para branco perolado
 *   alinhamento  → os dentes desentortam (giro, inclinação, dentes para dentro/fora)
 *   forma        → os espaços fecham e as bordas gastas se completam
 *   brilho       → um reflexo atravessa a arcada
 *
 * Os 8 dentes da frente partem exatamente do mesmo "antes" do sorriso ilustrado (SmileMorph),
 * convertido de pixels para a largura do incisivo central (88 px = 1).
 *
 * Interação (o motor cuida dos gestos): levantar dentes sob o mouse/dedo, onda ao tocar, giro.
 */
import {
  BufferGeometry,
  Color,
  DynamicDrawUsage,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  MeshPhysicalMaterial,
  Quaternion,
  Vector2,
  Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { DISSOLVE } from './glsl'

/** Inclinação da arcada para a câmera: quase de frente, um pouco de baixo (a curva sobe atrás) */
export const ARCH_TILT = 0.12
/** Giros que a arcada pode fazer (rolagem + arrastar + mouse) — usados para caber no espaço */
export const ARCH_YAWS = [-0.46, -0.23, 0, 0.23, 0.46]

type Kind = 'central' | 'lateral' | 'canine' | 'premolar1' | 'premolar2'
/** largura, altura e espessura de cada coroa (incisivo central = 1 de largura) e o formato da borda */
const DIMS: Record<Kind, [number, number, number, number]> = {
  central: [1, 1.42, 0.74, 0],
  lateral: [0.8, 1.22, 0.64, 0],
  canine: [0.86, 1.36, 0.82, 1],
  premolar1: [0.76, 1.12, 0.9, 2],
  premolar2: [0.72, 1.06, 0.9, 2],
}
/** os 10 dentes que aparecem num sorriso (5 de cada lado) */
const ORDER: Kind[] = ['central', 'lateral', 'canine', 'premolar1', 'premolar2']

// "Antes" da esquerda para a direita (pré-molar 2 ... central | central ... pré-molar 2).
// Os 8 do meio são os do sorriso ilustrado; os 2 de trás seguem o mesmo espírito.
const BEFORE = {
  rotate: [-4, 3, -7, 9, -4, 5, -9, 4, -2, 3],
  y: [-5, 6, -9, 8, 3, -4, 11, -8, 4, 5],
  x: [-18, -17, -15, -12, -7, 7, 12, 15, 17, 18],
  scaleY: [0.94, 1, 0.93, 1, 0.9, 0.93, 1, 0.95, 1, 0.95],
  // em 3D: dentes girados fora da linha e para dentro/fora da arcada
  twist: [-0.2, 0.28, -0.22, 0.3, -0.12, 0.2, -0.3, 0.24, -0.18, 0.16],
  depth: [-0.12, 0.16, -0.08, 0.14, -0.1, 0.12, -0.16, 0.1, 0.14, -0.1],
  tone: [-0.02, 0.01, -0.03, 0.02, 0, -0.01, 0.02, -0.02, 0.01, -0.03],
}

type Tooth = {
  w: number
  h: number
  d: number
  /** formato da borda: 0 reta (incisivo) · 1 ponta (canino) · 2 cúspide (pré-molar) */
  kind: number
  x: number
  y: number
  z: number
  /** giro para acompanhar a curva da arcada */
  yaw: number
  /** "antes" já em unidades/radianos */
  dx: number
  dy: number
  dz: number
  tip: number
  twist: number
  sy: number
  before: Color
}

/** Coroa unitária: largura 1, altura 1 (do colo, y = 0, até a borda, y = −1), espessura 1 */
function crownGeometry(): BufferGeometry {
  let g: BufferGeometry = new RoundedBoxGeometry(1, 1, 1, 7, 0.3)
  g.deleteAttribute('normal')
  g.deleteAttribute('uv')
  g = mergeVertices(g)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i)
    const y = p.getY(i)
    let z = p.getZ(i)
    const t = y + 0.5 // 0 = borda incisal (embaixo) · 1 = colo (junto da gengiva)
    x *= 1 - 0.3 * t * t // afunila em direção ao colo
    z *= 0.4 + 0.6 * t // borda fina, colo mais grosso
    if (z > 0) z += 0.15 * Math.max(0, 1 - 4 * x * x) * Math.sin(Math.PI * (0.1 + 0.9 * t)) // face da frente abaulada
    if (z < 0) z -= 0.06 * Math.max(0, 1 - 4 * x * x) * t // face de trás levemente côncava → convexa no colo
    let ny = y - 0.5
    if (t < 0.18) ny += 0.11 * 4 * x * x * (1 - t / 0.18) // cantos da borda arredondados
    p.setXYZ(i, x, ny, z)
  }
  g.computeVertexNormals()
  return g
}

/** Distribui os dentes por uma curva de arcada (meia elipse), do meio para trás */
function layout(): Tooth[] {
  const A = 2.9
  const B = 3.2
  const steps = 600
  const maxT = 1.75
  const len = new Float64Array(steps + 1)
  for (let i = 1; i <= steps; i++) {
    const t0 = ((i - 1) / steps) * maxT
    const t1 = (i / steps) * maxT
    len[i] = len[i - 1] + Math.hypot(A * (Math.sin(t1) - Math.sin(t0)), B * (Math.cos(t1) - Math.cos(t0)))
  }
  const thetaAt = (L: number) => {
    let i = 1
    while (i < steps && len[i] < L) i++
    const f = (L - len[i - 1]) / Math.max(1e-6, len[i] - len[i - 1])
    return ((i - 1 + f) / steps) * maxT
  }
  const sides: Tooth[][] = []
  for (const side of [-1, 1]) {
    const row: Tooth[] = []
    let L = 0.006
    ORDER.forEach((kind, k) => {
      const [w, h, d, edge] = DIMS[kind]
      const th = thetaAt(L + w / 2) * side
      row.push({
        w,
        h,
        d,
        kind: edge,
        x: A * Math.sin(th),
        y: 0.03 * k * k,
        z: -B * (1 - Math.cos(th)),
        yaw: Math.atan2(B * Math.sin(th), A * Math.cos(th)),
        dx: 0,
        dy: 0,
        dz: 0,
        tip: 0,
        twist: 0,
        sy: 1,
        before: new Color(),
      })
      L += w + 0.012
    })
    sides.push(side < 0 ? row.reverse() : row)
  }
  const teeth = [...sides[0], ...sides[1]]
  teeth.forEach((t, i) => {
    t.dx = BEFORE.x[i] / 88
    t.dy = -BEFORE.y[i] / 88
    t.tip = (-BEFORE.rotate[i] * Math.PI) / 180
    t.sy = BEFORE.scaleY[i]
    t.twist = BEFORE.twist[i]
    t.dz = BEFORE.depth[i]
    const v = BEFORE.tone[i]
    t.before.setRGB(0.85 + v, 0.745 + v, 0.55 + v * 0.6)
  })
  return teeth
}

export type ArchState = {
  /** 0–1: clareamento, alinhamento, forma */
  white: number
  align: number
  shape: number
  /** posição do reflexo ao longo da arcada (unidades) e intensidade */
  shine: number
  shineI: number
  /** por dente: quanto está levantado (0–1) e o salto da onda (unidades) */
  lift: Float32Array
  bounce: Float32Array
  /** limiar de dissolução: ≤ 0 inteira · ≥ 1,16 some */
  threshold: number
}

export type Arch3D = {
  group: Group
  count: number
  /** centro de cada dente (espaço da arcada, já no "depois") — para saber o que está sob o mouse */
  centers: Vector3[]
  /** pontos para caber no espaço da seção: cantos das coroas no "depois" e no "antes" */
  samples: { after: Float32Array; before: Float32Array; count: number }
  update: (s: ArchState) => void
  dispose: () => void
}

export function createArch3D(): Arch3D {
  const teeth = layout()
  const n = teeth.length
  const geometry = crownGeometry()
  const uniforms = {
    uThreshold: { value: 1.2 },
    uDissolveY: { value: new Vector2(-1, 1) },
    uStain: { value: 1 },
    uShine: { value: -9 },
    uShineI: { value: 0 },
    uEdge: { value: new Color().setRGB(1, 0.72, 0.36) },
  }
  const material = new MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.3,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    sheen: 0.35,
    sheenRoughness: 0.55,
    sheenColor: new Color('#fff1dc'),
    envMapIntensity: 1.15,
  })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aKind;\nvarying vec3 vObj;\nvarying vec3 vArch;\nvarying vec3 vSeed;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        // borda: canino em ponta, pré-molar com uma cúspide suave
        float edgeZone = smoothstep(-0.72, -1.0, transformed.y);
        float mid = 1.0 - min(1.0, abs(transformed.x) * 2.0);
        if (aKind > 0.5 && aKind < 1.5) transformed.y -= 0.17 * mid * mid * edgeZone;
        if (aKind > 1.5) transformed.y -= 0.08 * mid * edgeZone;
        vObj = transformed;
        vArch = (instanceMatrix * vec4(transformed, 1.0)).xyz;
        vSeed = instanceMatrix[3].xyz;`,
      )
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vObj;
varying vec3 vArch;
varying vec3 vSeed;
uniform float uThreshold;
uniform float uStain;
uniform float uShine;
uniform float uShineI;
uniform vec3 uEdge;
${DISSOLVE}`,
      )
      .replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
        float dcN = dcDissolve(vObj + vec3(vSeed.x, 0.0, vSeed.z) * 0.31);
        if (dcN < uThreshold) discard;
        float dcEdge = 1.0 - smoothstep(0.0, 0.05, dcN - uThreshold);`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        // manchas do "antes" (somem no clareamento)
        float stain = smoothstep(0.5, 0.78, dcNoise(vObj * 3.3 + vSeed * 1.7)) * uStain;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.6, 0.45, 0.27), stain * 0.6);
        // borda incisal levemente translúcida (azulada) e colo um pouco mais quente: dente de verdade
        diffuseColor.rgb *= mix(vec3(0.84, 0.88, 0.95), vec3(1.0), smoothstep(-0.98, -0.74, vObj.y));
        diffuseColor.rgb *= mix(vec3(1.0), vec3(0.96, 0.92, 0.86), smoothstep(-0.2, -0.02, vObj.y));`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        totalEmissiveRadiance += uEdge * dcEdge * 3.0;
        // um pouco de luz própria: esmalte perolado que se destaca no fundo escuro
        totalEmissiveRadiance += diffuseColor.rgb * 0.07;
        totalEmissiveRadiance += vec3(1.0, 0.95, 0.85) * exp(-pow((vArch.x - vArch.y * 0.7 - uShine) * 1.5, 2.0)) * uShineI;`,
      )
  }

  geometry.setAttribute('aKind', new InstancedBufferAttribute(new Float32Array(teeth.map((t) => t.kind)), 1))
  const mesh = new InstancedMesh(geometry, material, n)
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  mesh.frustumCulled = false
  const group = new Group()
  group.add(mesh)

  const after = new Color().setRGB(0.965, 0.955, 0.93)
  const m = new Matrix4()
  const q = new Quaternion()
  const qz = new Quaternion()
  const pv = new Vector3()
  const sv = new Vector3()
  const c = new Color()
  const AXIS_Y = new Vector3(0, 1, 0)
  const AXIS_Z = new Vector3(0, 0, 1)

  const place = (t: Tooth, al: number, sh: number, lift: number, bounce: number) => {
    const nx = Math.sin(t.yaw)
    const nz = Math.cos(t.yaw)
    pv.set(t.x + t.dx * sh + nx * 0.22 * lift, t.y + t.dy * al + bounce - 0.04 * lift, t.z + t.dz * al + nz * 0.22 * lift)
    q.setFromAxisAngle(AXIS_Y, t.yaw + t.twist * al)
    qz.setFromAxisAngle(AXIS_Z, t.tip * al)
    q.multiply(qz)
    sv.set(t.w * (1 + 0.05 * lift), t.h * (1 + (t.sy - 1) * sh) * (1 + 0.03 * lift), t.d)
    return m.compose(pv, q, sv)
  }

  // pontos para o encaixe: os 8 cantos de cada coroa, "depois" e "antes"
  const corners: [number, number, number][] = []
  for (const x of [-0.5, 0.5]) for (const y of [-1.17, 0]) for (const z of [-0.5, 0.65]) corners.push([x, y, z])
  const sampleState = (k: number) => {
    const out = new Float32Array(n * corners.length * 3)
    let o = 0
    for (const t of teeth) {
      place(t, k, k, 0, 0)
      for (const [x, y, z] of corners) {
        pv.set(x, y, z).applyMatrix4(m)
        out[o++] = pv.x
        out[o++] = pv.y
        out[o++] = pv.z
      }
    }
    return out
  }
  const samples = { after: sampleState(0), before: sampleState(1), count: n * corners.length }
  const centers = teeth.map((t) => new Vector3(t.x, t.y - t.h / 2, t.z))

  const update = (s: ArchState) => {
    const al = 1 - s.align
    const sh = 1 - s.shape
    for (let i = 0; i < n; i++) {
      const t = teeth[i]
      mesh.setMatrixAt(i, place(t, al, sh, s.lift[i], s.bounce[i]))
      c.copy(t.before).lerp(after, s.white).multiplyScalar(1 + 0.14 * s.lift[i])
      mesh.setColorAt(i, c)
    }
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    uniforms.uStain.value = 1 - s.white
    uniforms.uShine.value = s.shine
    uniforms.uShineI.value = s.shineI
    uniforms.uThreshold.value = s.threshold
    // o "depois" fica mais polido (verniz mais nítido)
    material.roughness = 0.42 - 0.2 * s.white
  }

  return {
    group,
    count: n,
    centers,
    samples,
    update,
    dispose: () => {
      geometry.dispose()
      material.dispose()
      mesh.dispose()
    },
  }
}
