/**
 * Formas que as partículas assumem ao longo da página. Tudo é calculado uma vez,
 * a partir dos pontos sorteados na superfície do dente (cada partícula "lembra"
 * de onde saiu do cristal — inclusive se era raiz dourada ou coroa perolada).
 *
 * Unidades: as formas são normalizadas (~1) e a cena as posiciona/escala no shader,
 * para caberem tanto no celular em pé quanto num monitor largo.
 */

export type ParticleData = {
  count: number
  /** ponto na superfície do dente (espaço do modelo) */
  tooth: Float32Array
  /** explosão: casca esférica irregular */
  burst: Float32Array
  /** arcada com 14 dentes alinhados */
  arch: Float32Array
  /** a mesma arcada "antes": dentes girados, fora do lugar */
  archBefore: Float32Array
  /** órbitas: (anel, ângulo, espessura) — o shader faz girar */
  orbit: Float32Array
  /** campo de poeira: (x −1…1, fase vertical 0…1, profundidade) */
  field: Float32Array
  /** (atraso, satélite, fase, cor/tamanho) */
  rand: Float32Array
}

function prng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const TEETH = 14
/** altura de cada dente da arcada, do centro (incisivo) para trás (molar) */
const ARCH_SIZE = [0.26, 0.235, 0.27, 0.245, 0.25, 0.285, 0.29]

export function buildParticles(surface: Float32Array, wanted: number, toothHeight: number): ParticleData {
  const count = Math.min(wanted, Math.floor(surface.length / 3))
  const rand = prng(29)
  const tooth = surface.slice(0, count * 3)
  const burst = new Float32Array(count * 3)
  const arch = new Float32Array(count * 3)
  const archBefore = new Float32Array(count * 3)
  const orbit = new Float32Array(count * 3)
  const field = new Float32Array(count * 3)
  const extra = new Float32Array(count * 4)

  // Arcada: posição, giro e "defeito" de cada dente
  const slots = Array.from({ length: TEETH }, (_, k) => {
    const theta = -1.22 + (2.44 * (k + 0.5)) / TEETH
    const fromCenter = Math.min(6, Math.floor(Math.abs(k - (TEETH - 1) / 2)))
    const size = ARCH_SIZE[fromCenter] / toothHeight
    return {
      theta,
      size,
      x: Math.sin(theta),
      z: (Math.cos(theta) - 1) * 0.9,
      // "antes": torto, girado, fora da linha
      twist: (rand() - 0.5) * 1.2,
      tip: (rand() - 0.5) * 0.62,
      dx: (rand() - 0.5) * 0.11,
      dy: (rand() - 0.5) * 0.12,
      dz: (rand() - 0.5) * 0.16,
    }
  })

  const place = (out: Float32Array, o: number, px: number, py: number, pz: number, s: (typeof slots)[number], before: boolean) => {
    // dente mais estreito que o modelo (molar), em pé, de frente para fora da arcada
    let x = px * s.size * 0.78
    let y = py * s.size
    let z = pz * s.size * 0.72
    if (before) {
      const c = Math.cos(s.tip), n = Math.sin(s.tip)
      ;[x, y] = [x * c - y * n, x * n + y * c]
    }
    const yaw = s.theta + (before ? s.twist : 0)
    const c = Math.cos(yaw), n = Math.sin(yaw)
    out[o] = x * c + z * n + s.x + (before ? s.dx : 0)
    out[o + 1] = y + (before ? s.dy : 0)
    out[o + 2] = -x * n + z * c + s.z + (before ? s.dz : 0)
  }

  for (let i = 0; i < count; i++) {
    const o = i * 3
    const px = tooth[o], py = tooth[o + 1], pz = tooth[o + 2]

    // explosão: direção uniforme na esfera, raio irregular (mais denso por dentro)
    const u = rand() * 2 - 1
    const phi = rand() * Math.PI * 2
    const ring = Math.sqrt(1 - u * u)
    const radius = 0.5 + 0.85 * Math.pow(rand(), 0.7)
    burst[o] = ring * Math.cos(phi) * radius
    burst[o + 1] = u * radius * 0.86
    burst[o + 2] = ring * Math.sin(phi) * radius

    const slot = slots[i % TEETH]
    place(arch, o, px, py, pz, slot, false)
    place(archBefore, o, px, py, pz, slot, true)

    orbit[o] = i % 3
    orbit[o + 1] = rand() * Math.PI * 2
    orbit[o + 2] = (rand() + rand() - 1) * 1.0

    field[o] = rand() * 2 - 1
    field[o + 1] = rand()
    field[o + 2] = -6 + rand() * 8.4

    const e = i * 4
    extra[e] = rand()
    extra[e + 1] = rand()
    extra[e + 2] = rand()
    extra[e + 3] = rand()
  }

  return { count, tooth, burst, arch, archBefore, orbit, field, rand: extra }
}
