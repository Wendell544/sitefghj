/**
 * Renderizador WebGL do dente 3D — sem bibliotecas (~6 KB).
 *
 * Um único "draw call" por quadro, shader leve (porcelana perolada + raízes douradas,
 * reflexo de estúdio falso, aro dourado e um feixe de brilho que varre a superfície).
 * Quem chama decide QUANDO desenhar (só enquanto visível), via `frame(dt)`.
 */
import type { ToothMesh } from './tooth-geometry'

export type ToothRenderer = {
  /** Avança a física e desenha um quadro. `dt` em segundos. Devolve se o dente estava visível. */
  frame: (dt: number) => boolean
  /** Muda a resolução máxima (o regulador de desempenho usa para aliviar aparelhos fracos) */
  setMaxDpr: (value: number) => void
  resize: () => void
  /** 0 → 1 conforme o hero sai da tela */
  setScroll: (progress: number) => void
  /** Posição do cursor relativa ao centro (-1 → 1) para inclinar o dente */
  setPointer: (x: number, y: number) => void
  dragStart: () => void
  dragMove: (dxPx: number, dyPx: number, dtMs: number) => void
  dragEnd: () => void
  /** Toque/clique: feixe de brilho + "pulo" */
  pulse: () => void
  /** Entrada (giro + escala), usada ao fim da apresentação */
  appear: () => void
  /** 0 = esmalte amarelado · 1 = branco (usado no clareamento) */
  setWhiteness: (value: number) => void
  destroy: () => void
}

type Options = {
  reducedMotion: boolean
  maxDpr: number
  /** Permite WebGL sem GPU (só para testes automatizados) */
  allowSoftware?: boolean
  onContextLost?: () => void
}

// ---------------------------------------------------------------------------
// Shaders (GLSL ES 1.0 — funciona em WebGL 1 e 2)
// ---------------------------------------------------------------------------

const VERTEX = /* glsl */ `
attribute vec3 aPosition;
attribute vec3 aNormal;
attribute float aAO;
uniform mat4 uModel;
uniform mat4 uViewProj;
uniform mat3 uNormalMatrix;
varying vec3 vNormal;
varying vec3 vPos;
varying float vY;
varying float vAO;
void main() {
  vec4 world = uModel * vec4(aPosition, 1.0);
  vPos = world.xyz;
  vNormal = uNormalMatrix * aNormal;
  vY = aPosition.y;
  vAO = aAO;
  gl_Position = uViewProj * world;
}`

const FRAGMENT = /* glsl */ `
precision highp float;
varying vec3 vNormal;
varying vec3 vPos;
varying float vY;
varying float vAO;
uniform vec3 uCamPos;
uniform float uShine;
uniform float uWhite;
uniform float uAlpha;

// "Estúdio" falso para os reflexos: chão azul-marinho, horizonte dourado, céu claro e dois softboxes
vec3 studio(vec3 r) {
  float t = r.y * 0.5 + 0.5;
  vec3 c = mix(vec3(0.02, 0.03, 0.06), vec3(0.5, 0.4, 0.26), smoothstep(0.08, 0.5, t));
  c = mix(c, vec3(0.96, 0.94, 0.9), smoothstep(0.5, 0.95, t));
  c += vec3(1.6) * smoothstep(0.86, 0.985, dot(r, normalize(vec3(-0.62, 0.5, 0.6))));
  c += vec3(1.0, 0.8, 0.48) * 1.3 * smoothstep(0.84, 0.98, dot(r, normalize(vec3(0.9, 0.05, -0.42))));
  return c;
}

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(uCamPos - vPos);
  float NdV = max(dot(N, V), 0.0);
  float ao = mix(0.35, 1.0, vAO);
  vec3 gold = vec3(0.83, 0.66, 0.39);
  vec3 L1 = normalize(vec3(-0.6, 0.8, 0.75));
  vec3 L2 = normalize(vec3(0.9, 0.25, -0.55));
  vec3 R = reflect(-V, N);
  vec3 H = normalize(L1 + V);
  float NdH = max(dot(N, H), 0.0);

  // ---- Coroa: porcelana polida (clareia de amarelado → branco com uWhite)
  vec3 enamel = mix(vec3(0.86, 0.76, 0.56), vec3(0.965, 0.955, 0.935), uWhite);
  float diffuse = max((dot(N, L1) + 0.5) / 1.5, 0.0);
  float fill = max(dot(N, V), 0.0); // luz suave vinda da câmera: frente sempre luminosa
  vec3 crown = enamel * (0.24 + 0.62 * diffuse + 0.24 * fill) * ao;
  // translucidez: as bordas finas do esmalte "acendem" com a luz de trás
  crown += vec3(1.0, 0.9, 0.72) * pow(1.0 - NdV, 2.0) * max(dot(-V, L2) * 0.5 + 0.5, 0.0) * 0.22;
  crown += vec3(1.0) * (pow(NdH, 160.0) * 1.35 + pow(NdH, 36.0) * 0.22);
  float fres = 0.05 + 0.95 * pow(1.0 - NdV, 5.0);
  crown = mix(crown, studio(R) * mix(0.55, 1.0, vAO), fres * 0.85);
  crown += gold * pow(1.0 - NdV, 2.6) * 0.32;

  // ---- Raízes: ouro metálico (pouco difuso, reflexo colorido forte)
  vec3 metal = gold * (0.1 + 0.25 * diffuse) * ao;
  metal += studio(R) * gold * 1.25 * mix(0.45, 1.0, vAO);
  metal += vec3(1.0, 0.88, 0.62) * pow(NdH, 48.0) * 1.4;

  float root = smoothstep(0.04, -0.36, vY);
  vec3 col = mix(crown, metal, root);

  // Feixe de brilho que atravessa o dente
  float s = dot(vPos, normalize(vec3(1.0, 0.8, 0.3)));
  float band = exp(-pow((s - uShine) * 2.4, 2.0));
  col += vec3(1.0, 0.95, 0.84) * band * 0.6 * (0.35 + 0.65 * NdV);

  // Tone mapping (ACES aproximado) — branco "caro", sem estourar
  col = clamp((col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14), 0.0, 1.0);
  gl_FragColor = vec4(col * uAlpha, uAlpha);
}`

// ---------------------------------------------------------------------------
// Matrizes 4x4 (coluna-maior), só o necessário
// ---------------------------------------------------------------------------

type Mat4 = Float32Array<ArrayBuffer>

function multiply(a: Mat4, b: Mat4, out: Mat4 = new Float32Array(16)): Mat4 {
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      out[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]
    }
  }
  return out
}

function perspective(fovY: number, aspect: number, near: number, far: number): Mat4 {
  const f = 1 / Math.tan(fovY / 2)
  const m = new Float32Array(16)
  m[0] = f / aspect
  m[5] = f
  m[10] = (far + near) / (near - far)
  m[11] = -1
  m[14] = (2 * far * near) / (near - far)
  return m
}

/** Modelo = Translação · RotY · RotX · RotZ · Escala */
function modelMatrix(yaw: number, pitch: number, roll: number, scale: number, ty: number, out: Mat4) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw)
  const cx = Math.cos(pitch), sx = Math.sin(pitch)
  const cz = Math.cos(roll), sz = Math.sin(roll)
  // R = Ry * Rx * Rz
  const r00 = cy * cz + sy * sx * sz, r01 = -cy * sz + sy * sx * cz, r02 = sy * cx
  const r10 = cx * sz, r11 = cx * cz, r12 = -sx
  const r20 = -sy * cz + cy * sx * sz, r21 = sy * sz + cy * sx * cz, r22 = cy * cx
  out[0] = r00 * scale; out[1] = r10 * scale; out[2] = r20 * scale; out[3] = 0
  out[4] = r01 * scale; out[5] = r11 * scale; out[6] = r21 * scale; out[7] = 0
  out[8] = r02 * scale; out[9] = r12 * scale; out[10] = r22 * scale; out[11] = 0
  out[12] = 0; out[13] = ty; out[14] = 0; out[15] = 1
  return out
}

const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t))
const damp = (current: number, target: number, lambda: number, dt: number) =>
  current + (target - current) * (1 - Math.exp(-lambda * dt))

// ---------------------------------------------------------------------------

export function createToothRenderer(canvas: HTMLCanvasElement, mesh: ToothMesh, options: Options): ToothRenderer | null {
  // Sem aceleração de vídeo de verdade (WebGL "por software"), o 3D pesaria: recusa e o site usa o dente em vetor
  const attrs: WebGLContextAttributes = {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
    depth: true,
    failIfMajorPerformanceCaveat: !options.allowSoftware,
  }
  const gl = (canvas.getContext('webgl2', attrs) || canvas.getContext('webgl', attrs)) as WebGLRenderingContext | null
  if (!gl) return null

  const compile = (type: number, src: string) => {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, src)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'shader')
    return shader
  }
  const program = gl.createProgram()!
  try {
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX))
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT))
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'link')
  } catch (error) {
    console.warn('[dente 3D] shader indisponível:', error)
    return null
  }
  gl.useProgram(program)

  // Malha
  const uploadAttr = (name: string, data: Float32Array, size: number) => {
    const loc = gl.getAttribLocation(program, name)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0)
    return buf
  }
  const posBuf = uploadAttr('aPosition', mesh.positions, 3)
  const nrmBuf = uploadAttr('aNormal', mesh.normals, 3)
  const aoBuf = uploadAttr('aAO', mesh.ao, 1)
  const idxBuf = gl.createBuffer()
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW)
  const is32 = mesh.indices instanceof Uint32Array
  if (is32 && !(gl instanceof WebGL2RenderingContext) && !gl.getExtension('OES_element_index_uint')) return null
  const indexType = is32 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT
  const indexCount = mesh.indices.length

  const u = (name: string) => gl.getUniformLocation(program, name)
  const uModel = u('uModel'), uViewProj = u('uViewProj'), uNormalMatrix = u('uNormalMatrix')
  const uCamPos = u('uCamPos'), uShine = u('uShine'), uWhite = u('uWhite'), uAlpha = u('uAlpha')

  gl.enable(gl.DEPTH_TEST)
  gl.enable(gl.CULL_FACE)
  gl.clearColor(0, 0, 0, 0)

  // Câmera: o dente ocupa ~78% da altura do quadro
  const fov = (28 * Math.PI) / 180
  const camDist = (mesh.height / 0.78) / 2 / Math.tan(fov / 2)
  gl.uniform3f(uCamPos, 0, 0, camDist)
  let viewProj = new Float32Array(16)

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, options.maxDpr)
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr))
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    gl.viewport(0, 0, w, h)
    const aspect = w / h
    // Em quadros estreitos (celular), afasta a câmera para o dente caber na largura
    const fit = aspect < 0.62 ? 0.62 / aspect : 1
    const view = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -camDist * fit, 1])
    viewProj = multiply(perspective(fov, aspect, 0.1, 50), view)
    gl.uniform3f(uCamPos, 0, 0, camDist * fit)
  }
  resize()

  // ---------------- estado / física ----------------
  const reduced = options.reducedMotion
  const idleSpin = reduced ? 0 : 0.32 // rad/s
  let time = 0
  let yaw = -0.5
  let yawVel = idleSpin
  let dragging = false
  let dragPitch = 0
  let tiltX = 0, tiltY = 0, targetX = 0, targetY = 0
  let scroll = 0, scrollSmooth = 0
  let white = 1
  let shine = -3, shineFrom = -3, shineT = 1
  let nextAutoShine = 3.5
  let bounce = 0, bounceVel = 0
  let appearT = reduced ? 1 : -1 // -1 = aguardando appear()
  let lastDragVel = 0

  const model = new Float32Array(16)
  const normalMatrix = new Float32Array(9)

  const startShine = () => {
    shineFrom = -3.2
    shineT = 0
  }

  const frame = (dtRaw: number): boolean => {
    const dt = Math.min(dtRaw, 1 / 20)
    time += dt

    if (!dragging) {
      yawVel = damp(yawVel, idleSpin, 1.4, dt)
      yaw += yawVel * dt
      dragPitch = damp(dragPitch, 0, 3, dt)
    }
    tiltX = damp(tiltX, targetX, 5, dt)
    tiltY = damp(tiltY, targetY, 5, dt)
    scrollSmooth = damp(scrollSmooth, scroll, 10, dt)

    // mola do "pulo" ao tocar
    bounceVel += (-bounce * 180 - bounceVel * 14) * dt
    bounce += bounceVel * dt

    // feixe de brilho (automático a cada ~7 s, ou ao tocar)
    if (!reduced && time > nextAutoShine) {
      startShine()
      nextAutoShine = time + 7
    }
    if (shineT < 1) {
      shineT = Math.min(1, shineT + dt / 1.1)
      shine = shineFrom + 6.4 * easeOutExpo(shineT)
    }

    let appearScale = 1, appearSpin = 0, alpha = 1
    if (appearT < 0) {
      alpha = 0
    } else if (appearT < 1) {
      appearT = Math.min(1, appearT + dt / 1.8)
      const e = easeOutExpo(appearT)
      appearScale = 0.55 + 0.45 * e
      appearSpin = (1 - e) * -Math.PI * 1.6
      alpha = Math.min(1, appearT * 3)
    }

    const float = reduced ? 0 : Math.sin(time * 1.1) * 0.045
    const p = scrollSmooth
    const finalYaw = yaw + appearSpin + tiltX * 0.32 + p * 2.4
    const pitch = 0.18 + tiltY * 0.22 + dragPitch + p * 0.45 + (reduced ? 0 : Math.sin(time * 0.7) * 0.03)
    const roll = -tiltX * 0.1 + (reduced ? 0 : Math.sin(time * 0.5) * 0.025)
    const scale = appearScale * (1 - p * 0.18) * (1 + bounce)
    modelMatrix(finalYaw, pitch, roll, scale, float - p * 0.35, model)

    // matriz normal = rotação pura (escala uniforme)
    for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) normalMatrix[c * 3 + r] = model[c * 4 + r] / scale

    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    if (alpha <= 0) return false
    gl.uniformMatrix4fv(uModel, false, model)
    gl.uniformMatrix4fv(uViewProj, false, viewProj)
    gl.uniformMatrix3fv(uNormalMatrix, false, normalMatrix)
    gl.uniform1f(uShine, shine)
    gl.uniform1f(uWhite, white)
    gl.uniform1f(uAlpha, alpha)
    gl.drawElements(gl.TRIANGLES, indexCount, indexType, 0)
    return true
  }

  const onLost = (e: Event) => {
    e.preventDefault()
    options.onContextLost?.()
  }
  canvas.addEventListener('webglcontextlost', onLost)

  return {
    frame,
    setMaxDpr: (value) => {
      options.maxDpr = value
      resize()
    },
    resize,
    setScroll: (value) => {
      scroll = Math.max(0, Math.min(1, value))
    },
    setPointer: (x, y) => {
      targetX = x
      targetY = y
    },
    dragStart: () => {
      dragging = true
      lastDragVel = 0
    },
    dragMove: (dx, dy, dtMs) => {
      const delta = dx * 0.0095
      yaw += delta
      dragPitch = Math.max(-0.55, Math.min(0.55, dragPitch + dy * 0.004))
      const v = delta / Math.max(dtMs / 1000, 1 / 120)
      lastDragVel = lastDragVel * 0.6 + v * 0.4
    },
    dragEnd: () => {
      dragging = false
      yawVel = Math.max(-14, Math.min(14, lastDragVel))
    },
    pulse: () => {
      startShine()
      bounceVel += 1.6
      nextAutoShine = time + 7
    },
    appear: () => {
      if (appearT < 0) appearT = 0
    },
    setWhiteness: (value) => {
      white = Math.max(0, Math.min(1, value))
    },
    destroy: () => {
      canvas.removeEventListener('webglcontextlost', onLost)
      gl.deleteBuffer(posBuf)
      gl.deleteBuffer(nrmBuf)
      gl.deleteBuffer(aoBuf)
      gl.deleteBuffer(idxBuf)
      gl.deleteProgram(program)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
