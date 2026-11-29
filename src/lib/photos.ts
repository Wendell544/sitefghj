/**
 * Fotos reais da clínica ficam em src/assets/photos/ (veja o LEIA-ME.md da pasta).
 * O Vite detecta automaticamente quais arquivos existem no build: se a foto existir
 * ela é usada; se não, o site mostra uma arte/ilustração elegante no lugar.
 */
const files = import.meta.glob('../assets/photos/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

const byName = new Map<string, string>()
for (const [path, url] of Object.entries(files)) {
  const base = path.split('/').pop()!.replace(/\.[^.]+$/, '').toLowerCase()
  byName.set(base, url)
}

export const photo = (name: string): string | undefined => byName.get(name.toLowerCase())
