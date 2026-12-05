import { copyFileSync, mkdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { resolveSiteUrl, seoPlugin } from './build/seo-plugin.ts'

/** "/sitefghj" → "/sitefghj/" (GitHub Pages publica o site dentro de /nome-do-repositorio/) */
function normalizeBase(value?: string) {
  const v = value?.trim()
  if (!v || v === '/') return '/'
  return `/${v.replace(/^\/+|\/+$/g, '')}/`
}

/** Publica a demonstração independente da Órbita em /orbita/ (HTML + CSS + JS, sem build) */
function orbitaDemo(): Plugin {
  let root = process.cwd()
  let outDir = 'dist'
  return {
    name: 'orbita-demo',
    apply: 'build',
    configResolved(config) {
      root = config.root
      outDir = resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      const target = join(outDir, 'orbita')
      mkdirSync(target, { recursive: true })
      for (const file of ['index.html', 'orbita.css', 'orbita.js']) copyFileSync(join(root, 'orbita', file), join(target, file))
    },
  }
}

/**
 * Pré-carrega as fontes da primeira tela (apresentação, título do topo e textos) junto com o HTML:
 * o navegador não espera o CSS ser lido para começar a baixá-las, e o texto aparece já na fonte certa.
 */
function preloadFonts(patterns: RegExp[]): Plugin {
  let base = '/'
  return {
    name: 'preload-fonts',
    apply: 'build',
    configResolved(config) {
      base = config.base
    },
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        const files = Object.keys(ctx.bundle ?? {}).filter((f) => f.endsWith('.woff2') && patterns.some((p) => p.test(f)))
        return files.map((f) => ({
          tag: 'link',
          attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: base + f, crossorigin: true },
          injectTo: 'head' as const,
        }))
      },
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    base: normalizeBase(env.VITE_BASE_PATH),
    plugins: [
      react(),
      tailwindcss(),
      seoPlugin(resolveSiteUrl(env)),
      orbitaDemo(),
      // Manrope (textos), Cormorant 500 e 500 itálico (marca, títulos e o "excelência." do topo)
      preloadFonts([/manrope-latin-wght-normal-/, /cormorant-garamond-latin-500-normal-/, /cormorant-garamond-latin-500-italic-/]),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    build: {
      // a cena 3D (Three.js) é um pedaço próprio, baixado só depois do conteúdo — o aviso de 500 kB não se aplica
      chunkSizeWarningLimit: 650,
      rolldownOptions: {
        output: {
          // Bibliotecas em pacotes separados: mudam pouco, ficam em cache entre as publicações
          codeSplitting: {
            groups: [
              { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/, priority: 30 },
              { name: 'motion', test: /node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/, priority: 20 },
              { name: 'supabase', test: /node_modules[\\/]@supabase[\\/]/, priority: 20 },
            ],
          },
        },
      },
    },
  }
})
