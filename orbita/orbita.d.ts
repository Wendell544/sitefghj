/**
 * Liga uma seção `.orbita` (o módulo já liga sozinho as que existem quando carrega).
 * `scrollTo(y)` é opcional: troca a rolagem nativa (ex.: Lenis). Devolve a função que desliga.
 */
export declare function mount(root: HTMLElement | null, scrollTo?: (y: number) => void): () => void
