# Órbita

Seção de página que transforma um processo de **5 estágios que volta ao começo** numa
coreografia de elipses em SVG. A rolagem escolhe o estágio; a luz faz o resto.

**Zero dependências. Zero WebGL. Zero build.** Só SVG, rolagem e luz — `orbita.css` + `orbita.js`
somam **5.994 bytes** (2,5 KB com gzip).

Abra [`index.html`](index.html) para ver funcionando (precisa de um servidor local, porque o script
é um módulo ES: `npx serve orbita` ou `python3 -m http.server`).

## As oito regras, como foram cumpridas

| Regra | Como |
| --- | --- |
| 1. Nomeie em uma palavra | A seção se chama **órbita**: cinco estágios que voltam ao começo. |
| 2. A palavra vira forma | 5 elipses em `<svg>` pousadas sobre uma linha (o chão, `y = 500`), igualmente espaçadas e levemente sobrepostas — os estágios "se dobram" uns sobre os outros. |
| 3. O tamanho carrega o sentido | Alturas 60 · 70 · **100** · 75 · 65 % (`data-h`). A mais alta é o instante em que a página respira. |
| 4. Acenda só a órbita em que você está | Inativas: 1px, branco a 20%. Ativa: 2px, gradiente quente de 3 paradas, `drop-shadow(0 0 12px)`. Todo traço usa `vector-effect: non-scaling-stroke`. |
| 5. O scroll escolhe o estágio | `Math.floor(progress * 5)`, com `progress` de 0 a 1 ao longo da seção (`min-height: 500vh`, palco `position: sticky`). |
| 6. Os nomes correm dentro das órbitas | `writing-mode: vertical-rl` + `text-orientation: upright`: letras em pé, de cima para baixo. |
| 7. Uma palavra gigante atrás de tudo | `20vw`, 8% de opacidade, `aria-hidden="true"`. |
| 8. Repita a metáfora no herói | Cinco cartões (a lista real dos estágios) que acendem junto com a elipse correspondente. |

Detalhes de luz: ao acender, o traço quente **se desenha** ao redor da órbita (`stroke-dashoffset`),
uma **poça de luz** aparece no chão e há um **reflexo** discreto abaixo da linha — profundidade sem 3D.

## Parâmetros — o único lugar que você mexe

Tudo fica no HTML da seção (veja o bloco comentado em `index.html`):

```html
<section class="orbita" aria-labelledby="titulo"
  style="--orbita-c1:#ffe2ad; --orbita-c2:#f59e5b; --orbita-c3:#d9485f; --orbita-vh:100vh">
  …
  <span class="orbita__word" aria-hidden="true">Órbita</span>   <!-- palavra gigante -->
  …
  <li class="orbita__item" data-h="60">                         <!-- altura em % -->
    <button class="orbita__card" type="button">
      <span class="orbita__num">01</span>
      <strong class="orbita__label">Escutar</strong>             <!-- nome -->
      <span class="orbita__desc">Entender quem chega…</span>      <!-- descrição -->
    </button>
  </li>
```

| Parâmetro | Onde |
| --- | --- |
| Palavra gigante | texto de `.orbita__word` |
| Cinco estágios (nome e altura) | cada `<li data-h="…">`: nome em `.orbita__label`, descrição em `.orbita__desc` |
| Gradiente quente (3 paradas) | `--orbita-c1`, `--orbita-c2`, `--orbita-c3` |
| Altura da seção | `--orbita-vh` (altura por estágio; `100vh` → seção de `500vh`) |
| Cores de fundo e texto (opcional) | `--orbita-bg`, `--orbita-fg` |

O SVG **não precisa ser editado**: ao carregar, o script redesenha alturas e nomes a partir da
lista. O SVG estático que vem no HTML serve para quem navega sem JavaScript.

## Como usar

**HTML puro** (qualquer site):

```html
<link rel="stylesheet" href="orbita.css" />
<!-- a <section class="orbita"> de index.html -->
<script type="module" src="orbita.js"></script>
```

O módulo liga sozinho todas as `.orbita` da página.

**Frameworks** (React, Vue…): renderize a mesma marcação e ligue/desligue manualmente:

```js
import { mount } from './orbita.js'
const desligar = mount(secao)              // ou mount(secao, (y) => lenis.scrollTo(y))
// … ao desmontar:
desligar()
```

O segundo argumento é opcional e troca a rolagem nativa (útil com Lenis/rolagem suave). Com mais
de uma Órbita na mesma página, dê ids únicos aos `<linearGradient>`, `<radialGradient>` e `<mask>`.

## Contrato de qualidade

| Item | Situação |
| --- | --- |
| Peso | `orbita.css` 3.124 B + `orbita.js` 2.870 B = **5.994 B** (≤ 6 kb), zero dependências, sem build |
| GPU | Só `opacity`, `stroke` (`stroke-dashoffset`) e `filter` mudam; nada de `width`, `height` ou `top` |
| Só anima o que acende | As transições ficam apenas na regra `.is-on`: o estágio que apaga troca na hora |
| Rolagem | Listener `{ passive: true }` + `requestAnimationFrame` com flag `ticking`; `getBoundingClientRect()` só dentro do rAF |
| Acessibilidade | SVG e palavra gigante com `aria-hidden`; estágios numa `<ul>` real; cartão ativo com `aria-current="step"`; teclado: Tab chega aos cartões, setas giram pelos estágios (do 5º voltam ao 1º); `prefers-reduced-motion` desliga as transições |
| Responsivo | Moldura com `aspect-ratio: 1000 / 640`: nomes e elipses vivem no mesmo SVG e nunca desalinham. No celular, números sob as órbitas e a descrição do estágio ativo abaixo |
| Sem JS | Seção com altura normal, os 5 estágios visíveis, o primeiro aceso |
| Escopo | Todo seletor começa em `.orbita`; nada de `scroll-behavior` global (âncoras do site continuam funcionando) |

Medido no Chromium com a CPU 4× mais lenta: **60 fps, 0% de quadros atrasados** rolando a página
inteira, no celular e no notebook.

## Compatibilidade

Navegadores modernos (Chrome/Edge, Safari 15.4+, Firefox): usa módulos ES, `svh`, `aspect-ratio`,
`min()/max()` e texto vertical em SVG.
