import type { ToothMesh } from './tooth-geometry'
import { isLowEndDevice } from '@/site/motion/gsap'

let promise: Promise<ToothMesh> | null = null

/**
 * Gera (uma única vez por visita) a malha do dente num Web Worker.
 * A apresentação de abertura já chama isto, então o dente fica pronto antes de aparecer.
 */
export function loadToothMesh(): Promise<ToothMesh> {
  if (promise) return promise
  const cell = isLowEndDevice() ? 0.04 : 0.032
  promise = new Promise<ToothMesh>((resolve, reject) => {
    // Plano B: sem Worker, gera na thread principal (navegadores antigos)
    const fallback = () =>
      import('./tooth-geometry')
        .then((m) => resolve(m.buildToothMesh(cell)))
        .catch(reject)
    try {
      const worker = new Worker(new URL('./tooth.worker.ts', import.meta.url), { type: 'module' })
      worker.onmessage = (event: MessageEvent<ToothMesh>) => {
        resolve(event.data)
        worker.terminate()
      }
      worker.onerror = () => {
        worker.terminate()
        void fallback()
      }
      worker.postMessage({ cell })
    } catch {
      void fallback()
    }
  })
  promise.catch(() => {
    promise = null
  })
  return promise
}
