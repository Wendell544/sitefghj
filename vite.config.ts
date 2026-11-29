import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { resolveSiteUrl, seoPlugin } from './build/seo-plugin.ts'

/** "/sitefghj" → "/sitefghj/" (GitHub Pages publica o site dentro de /nome-do-repositorio/) */
function normalizeBase(value?: string) {
  const v = value?.trim()
  if (!v || v === '/') return '/'
  return `/${v.replace(/^\/+|\/+$/g, '')}/`
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    base: normalizeBase(env.VITE_BASE_PATH),
    plugins: [react(), tailwindcss(), seoPlugin(resolveSiteUrl(env))],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    build: {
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
