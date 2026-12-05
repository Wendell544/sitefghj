/**
 * "Sua jornada é uma órbita." — a órbita 3D da seção "Como funciona".
 *
 * Uma elipse inclinada e luminosa em volta do dente de cristal (o mesmo do topo, que se remonta no
 * centro) com 5 estações de pérola — uma por etapa. A rolagem gira a órbita e traz cada estação para
 * a frente: a da vez fica dourada e maior, e o trecho já percorrido do caminho acende em dourado.
 *
 * A órbita fica no mesmo plano do anel 0 de partículas (shader: rotZ(−0,16)·rotX(1,22), x × 1,5),
 * então a poeira corre exatamente sobre o caminho das estações.
 *
 * 2 chamadas de desenho (linha + estações), ~10 mil triângulos.
 */
import {
  AdditiveBlending,
  CatmullRomCurve3,
  Color,
  DynamicDrawUsage,
  Group,
  IcosahedronGeometry,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  Quaternion,
  ShaderMaterial,
  TubeGeometry,
  Vector3,
} from 'three'

/** Inclinação da órbita (igual ao anel 0 de partículas) */
export const ORBIT_TILT_X = 1.22
export const ORBIT_TILT_Z = -0.16
/** A órbita é uma elipse: raio 1 em profundidade e 1,5 na horizontal */
export const ORBIT_ASPECT = 1.5
/** Ângulo (no caminho) que fica na frente, mais perto da câmera e embaixo na tela */
export const FRONT = Math.PI / 2
const TAU = Math.PI * 2

/** A elipse da órbita como curva fechada (pontos bem próximos: fica lisa) */
function ellipse() {
  const pts = Array.from({ length: 120 }, (_, i) => {
    const a = (i / 120) * TAU
    return new Vector3(Math.cos(a) * ORBIT_ASPECT, 0, Math.sin(a))
  })
  return new CatmullRomCurve3(pts, true, 'centripetal')
}

const LINE_VERTEX = /* glsl */ `
varying float vA;
void main() {
  // ângulo no caminho a partir da própria posição (exato, independente de como o tubo foi dividido)
  vA = atan(position.z, position.x / 1.5);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`

// Caminho: pérola apagada; o trecho já percorrido (da 1ª estação até a frente) acende em dourado,
// com um brilho que corre na ponta.
const LINE_FRAGMENT = /* glsl */ `
uniform float uFrom;
uniform float uSpan;
uniform float uOpacity;
uniform float uTime;
varying float vA;
void main() {
  float a = mod(vA, 6.2831853);
  float rel = mod(a - uFrom, 6.2831853);
  float done = step(rel, uSpan + 0.001);
  float head = exp(-pow((rel - uSpan) * 5.0, 2.0)) * done;
  float pulse = 0.5 + 0.5 * sin(a * 6.0 - uTime * 2.2);
  vec3 idle = vec3(0.62, 0.7, 0.82) * (0.22 + 0.08 * pulse);
  vec3 gold = vec3(0.98, 0.8, 0.46);
  vec3 col = mix(idle, gold * (0.75 + 0.6 * head), done);
  gl_FragColor = vec4(col * uOpacity, 1.0);
}`

export type JourneyState = {
  /** posição na jornada (0 = Escuta … 4 = Retorno), contínua */
  s: number
  /** estação sob o mouse/dedo (−1 = nenhuma) */
  hover: number
  /** 0–1: quanto a órbita aparece (entrada/saída do capítulo) */
  amount: number
  time: number
}

export type Journey3D = {
  group: Group
  ring: Group
  count: number
  /** ângulo de cada estação no caminho, para um estado */
  angleOf: (k: number, s: number) => number
  /** posição de uma estação no espaço da órbita (antes da escala/posição do grupo) */
  localPoint: (angle: number, out: Vector3) => Vector3
  /** raio da estação (espaço da órbita) — para o mouse e os rótulos */
  orbRadius: (k: number, s: number, hover: number) => number
  update: (st: JourneyState) => void
  dispose: () => void
}

export function createJourney3D(stations = 5): Journey3D {
  const group = new Group()
  const ring = new Group()
  // mesma ordem do shader das partículas: primeiro rotX, depois rotZ
  ring.rotation.set(ORBIT_TILT_X, 0, ORBIT_TILT_Z, 'ZYX')
  group.add(ring)

  // ---- caminho (linha luminosa)
  const lineUniforms = { uFrom: { value: 0 }, uSpan: { value: 0 }, uOpacity: { value: 0 }, uTime: { value: 0 } }
  const lineGeometry = new TubeGeometry(ellipse(), 300, 0.011, 6, true)
  const line = new Mesh(
    lineGeometry,
    new ShaderMaterial({
      uniforms: lineUniforms,
      vertexShader: LINE_VERTEX,
      fragmentShader: LINE_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    }),
  )
  line.frustumCulled = false
  line.renderOrder = 5
  ring.add(line)

  // ---- estações (pérolas; a da vez fica dourada e acesa)
  const orbGeometry = new IcosahedronGeometry(1, 3)
  const glow = new InstancedBufferAttribute(new Float32Array(stations), 1)
  glow.setUsage(DynamicDrawUsage)
  orbGeometry.setAttribute('aGlow', glow)
  const orbMaterial = new MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.18,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    sheen: 0.4,
    sheenColor: new Color('#fff3dd'),
    envMapIntensity: 1.3,
  })
  const orbUniforms = { uGold: { value: new Color().setRGB(1, 0.72, 0.32) } }
  orbMaterial.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, orbUniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aGlow;\nvarying float vGlow;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = aGlow;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vGlow;\nuniform vec3 uGold;')
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        // luz própria: pérola discreta; a estação da vez brilha em dourado
        totalEmissiveRadiance += mix(vec3(0.09, 0.1, 0.12), uGold * 0.9, vGlow);`,
      )
  }
  const orbs = new InstancedMesh(orbGeometry, orbMaterial, stations)
  orbs.instanceMatrix.setUsage(DynamicDrawUsage)
  orbs.frustumCulled = false
  ring.add(orbs)

  const pearl = new Color().setRGB(0.95, 0.94, 0.92)
  const gold = new Color().setRGB(1, 0.84, 0.55)
  const c = new Color()
  const m = new Matrix4()
  const q = new Quaternion()
  const pv = new Vector3()
  const sv = new Vector3()
  const hoverAmt = new Float32Array(stations)

  const angleOf = (k: number, s: number) => FRONT + ((k - s) * TAU) / stations
  const localPoint = (a: number, out: Vector3) => out.set(Math.cos(a) * ORBIT_ASPECT, 0, Math.sin(a))
  /** quão "da vez" é cada estação (1 na frente, cai para 0 a meia estação) */
  const nearness = (k: number, s: number) => Math.max(0, 1 - Math.abs(k - s) * 1.6)
  const orbRadius = (k: number, s: number, hover: number) => 0.1 * (1 + 0.55 * nearness(k, s) + (k === hover ? 0.25 : 0))

  const update = (st: JourneyState) => {
    for (let k = 0; k < stations; k++) {
      hoverAmt[k] += ((k === st.hover ? 1 : 0) - hoverAmt[k]) * 0.2
      const near = nearness(k, st.s)
      const r = 0.1 * (1 + 0.55 * near + 0.25 * hoverAmt[k]) * (0.4 + 0.6 * st.amount)
      localPoint(angleOf(k, st.s), pv)
      sv.setScalar(r)
      orbs.setMatrixAt(k, m.compose(pv, q, sv))
      c.copy(pearl).lerp(gold, near)
      orbs.setColorAt(k, c)
      glow.setX(k, Math.min(1, near + hoverAmt[k] * 0.5))
    }
    orbs.instanceMatrix.needsUpdate = true
    if (orbs.instanceColor) orbs.instanceColor.needsUpdate = true
    glow.needsUpdate = true
    // trecho percorrido: da 1ª estação (que já passou) até a frente
    lineUniforms.uFrom.value = (((angleOf(0, st.s) % TAU) + TAU) % TAU)
    lineUniforms.uSpan.value = (Math.max(0, st.s) * TAU) / stations
    lineUniforms.uOpacity.value = st.amount
    lineUniforms.uTime.value = st.time
    group.visible = st.amount > 0.01
  }

  return {
    group,
    ring,
    count: stations,
    angleOf,
    localPoint,
    orbRadius,
    update,
    dispose: () => {
      lineGeometry.dispose()
      ;(line.material as ShaderMaterial).dispose()
      orbGeometry.dispose()
      orbMaterial.dispose()
      orbs.dispose()
    },
  }
}
