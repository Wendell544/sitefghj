import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { gsap, haptic, hasFinePointer, isLowEndDevice, prefersReducedMotion } from '@/site/motion/gsap'
import { loadToothMesh } from '@/site/webgl/load-mesh'
import type { ToothRenderer } from '@/site/webgl/tooth-renderer'
import { ToothMark } from '@/components/brand/ToothMark'
import { cn } from '@/lib/utils'

/** Testes automatizados rodam sem placa de vídeo: ?webgl=1 (ou localStorage) força o 3D mesmo assim */
function allowSoftwareWebGL() {
  try {
    return new URLSearchParams(window.location.search).get('webgl') === '1' || localStorage.getItem('dc-force-webgl') === '1'
  } catch {
    return false
  }
}

/** ?webgl=0 mostra o dente em vetor (para conferir a versão reserva) */
function webglDisabled() {
  try {
    return new URLSearchParams(window.location.search).get('webgl') === '0'
  } catch {
    return false
  }
}

type Props = {
  className?: string
  /** Recebe o renderizador quando ele fica pronto (para ligar rolagem, entrada etc.) */
  onRenderer?: (renderer: ToothRenderer | null) => void
}

/**
 * Palco do dente 3D. Só desenha enquanto está visível na tela; arrastar gira
 * (com inércia), o mouse inclina, tocar faz um brilho. No celular, arrastar na
 * horizontal gira e na vertical rola a página normalmente.
 */
export function ToothStage({ className, onRenderer }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>(() => (webglDisabled() ? 'fallback' : 'loading'))
  const emitRenderer = useEffectEvent((renderer: ToothRenderer | null) => onRenderer?.(renderer))

  useEffect(() => {
    const wrap = wrapRef.current!
    const canvas = canvasRef.current!
    let renderer: ToothRenderer | null = null
    let disposed = false
    let running = false
    // Regulador de desempenho: se o aparelho não sustenta ~40 fps com o dente na tela,
    // primeiro reduz a resolução do 3D; se continuar pesado, troca pelo dente em vetor.
    let ema = 16.7
    let samples = 0
    let slow = 0
    let level = 0
    const downgrade = () => {
      if (!renderer) return
      if (level === 0) {
        level = 1
        renderer.setMaxDpr(1)
      } else {
        level = 2
        stop()
        renderer.destroy()
        renderer = null
        emitRenderer(null)
        setStatus('fallback')
      }
      samples = 0
      slow = 0
    }
    const tick = (_time: number, deltaMs: number) => {
      if (!renderer) return
      const drawn = renderer.frame(deltaMs / 1000)
      if (!drawn || level === 2 || document.visibilityState !== 'visible') return
      ema += (Math.min(deltaMs, 120) - ema) * 0.08
      if (++samples < 50) return // aquecimento
      slow = ema > 25 ? slow + 1 : 0
      if (slow > 70) downgrade()
    }
    const start = () => {
      if (running || !renderer) return
      running = true
      renderer.resize()
      gsap.ticker.add(tick)
    }
    const stop = () => {
      if (!running) return
      running = false
      gsap.ticker.remove(tick)
    }

    // Só desenha enquanto o palco aparece na tela
    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()), { rootMargin: '80px' })
    const ro = new ResizeObserver(() => renderer?.resize())

    // Arrastar para girar
    let dragging = false
    let lastX = 0, lastY = 0, lastT = 0, moved = 0
    const onDown = (e: PointerEvent) => {
      if (!renderer || (e.pointerType === 'mouse' && e.button !== 0)) return
      dragging = true
      moved = 0
      lastX = e.clientX
      lastY = e.clientY
      lastT = e.timeStamp
      canvas.setPointerCapture(e.pointerId)
      renderer.dragStart()
      wrap.dataset.dragging = 'true'
    }
    const onMove = (e: PointerEvent) => {
      if (dragging && renderer) {
        const dx = e.clientX - lastX
        const dy = e.clientY - lastY
        renderer.dragMove(dx, dy, e.timeStamp - lastT)
        moved += Math.abs(dx) + Math.abs(dy)
        lastX = e.clientX
        lastY = e.clientY
        lastT = e.timeStamp
      }
    }
    const onUp = () => {
      if (!dragging || !renderer) return
      dragging = false
      delete wrap.dataset.dragging
      renderer.dragEnd()
      if (moved < 6) {
        renderer.pulse()
        haptic(12)
      }
    }
    // Mouse por perto inclina o dente (só computador)
    const fine = hasFinePointer()
    const onHover = (e: PointerEvent) => {
      if (!renderer || e.pointerType !== 'mouse') return
      const r = wrap.getBoundingClientRect()
      const x = (e.clientX - (r.left + r.width / 2)) / (r.width * 0.9)
      const y = (e.clientY - (r.top + r.height / 2)) / (r.height * 0.9)
      renderer.setPointer(Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y)))
    }

    canvas.addEventListener('pointerdown', onDown)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerup', onUp)
    canvas.addEventListener('pointercancel', onUp)
    if (fine) window.addEventListener('pointermove', onHover, { passive: true })

    if (webglDisabled()) return () => undefined
    loadToothMesh()
      .then(async (mesh) => {
        if (disposed) return
        const { createToothRenderer } = await import('@/site/webgl/tooth-renderer')
        if (disposed) return
        renderer = createToothRenderer(canvas, mesh, {
          reducedMotion: prefersReducedMotion(),
          maxDpr: isLowEndDevice() ? 1.25 : fine ? 2 : 1.6,
          allowSoftware: allowSoftwareWebGL(),
          onContextLost: () => {
            stop()
            setStatus('fallback')
          },
        })
        if (!renderer) {
          setStatus('fallback')
          return
        }
        setStatus('ready')
        emitRenderer(renderer)
        io.observe(wrap)
        ro.observe(canvas)
      })
      .catch(() => !disposed && setStatus('fallback'))

    return () => {
      disposed = true
      stop()
      io.disconnect()
      ro.disconnect()
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp)
      window.removeEventListener('pointermove', onHover)
      emitRenderer(null)
      renderer?.destroy()
    }
  }, [])

  return (
    <div ref={wrapRef} className={cn('tooth-stage relative', className)} data-status={status}>
      {/* brilho dourado e sombra de contato: estáticos (custo zero ao rolar) */}
      <div aria-hidden className="tooth-stage__glow" />
      <div aria-hidden className="tooth-stage__shadow" />
      <canvas
        ref={canvasRef}
        className="tooth-stage__canvas"
        data-cursor="Arraste"
        role="img"
        aria-label="Dente 3D em porcelana com raízes douradas. Arraste para girar."
      />
      {status === 'fallback' && (
        <ToothMark variant="pearl" className="tooth-stage__fallback" title="Dente em porcelana" />
      )}
    </div>
  )
}
