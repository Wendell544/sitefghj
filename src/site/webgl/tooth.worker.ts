/// <reference lib="webworker" />
/**
 * Gera a malha do dente fora da thread principal: a página continua rolando
 * lisa enquanto os ~25 mil triângulos são calculados.
 */
import { buildToothMesh } from './tooth-geometry'

self.onmessage = (event: MessageEvent<{ cell: number }>) => {
  const mesh = buildToothMesh(event.data.cell)
  ;(self as unknown as DedicatedWorkerGlobalScope).postMessage(mesh, [
    mesh.positions.buffer,
    mesh.normals.buffer,
    mesh.ao.buffer,
    mesh.indices.buffer,
  ])
}
