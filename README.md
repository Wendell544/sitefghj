# Dental Clin – Clínica Odontológica

Site de luxo + agendamento online + painel administrativo da **Dental Clin**, clínica do
**Dr. Klefeson de Oliveira** em **Catolé do Rocha – PB**.

![Apresentação de abertura em 3D — nebulosa → o dente de cristal se condensa → a marca](docs/abertura.jpg)

![Página inicial — dente de cristal em 3D (cena única atrás do site)](docs/home.jpg)

![Arcada 3D de porcelana que se transforma com a rolagem (antes → depois)](docs/arcada.jpg)

![No fim de toda página as partículas voltam e o dente se remonta sobre o letreiro](docs/remontagem.jpg)

![Transformação do sorriso guiada pela rolagem (antes → depois)](docs/transformacao.jpg)

![A jornada do paciente numa órbita 3D — a rolagem traz cada etapa para a frente](docs/orbita.jpg)

![O dente da jornada muda a cada estação — Escuta (marfim com ondas), Desenho (holograma azul-gelo), Prévia (pérola acesa), Arte (filigrana de ouro), Retorno (branco polido com brilhos)](docs/dente-jornada.jpg)

| Agendamento (celular) | Painel — linha do tempo | Comanda impressa |
| --- | --- | --- |
| ![Agendamento](docs/agendamento.jpg) | ![Painel](docs/painel.jpg) | ![Comanda](docs/comanda.jpg) |

## O que tem no projeto

**Site (público) — refeito do zero: interativo de verdade e leve**

- **Apresentação de abertura em 3D** (celular e PC; 1ª visita da sessão, na página inicial): é a
  própria cena 3D do site que faz o "filme" — a poeira surge como uma nebulosa perolada que se fecha
  em volta do centro, o **dente de cristal se condensa a partir dela** (raízes douradas primeiro),
  girando até se encaixar enquanto a câmera se aproxima e um brilho o atravessa; as letras
  "Dental Clin" sobem, uma linha dourada se estende e o lugar aparece. Na saída, o dente desliza
  para o topo do site e a página surge por baixo. Sem vídeo nem segunda cena: 3 chamadas de desenho
  (~25 mil triângulos) e o 3D começa a carregar junto com a página. O contador 000 → 100 acompanha
  o carregamento real (fontes + dente); sem WebGL, ou se o 3D demorar, entra a versão desenhada
  (dente em traço dourado e cortina). Pode ser pulada a qualquer momento (botão, toque,
  Esc/Enter/Espaço — o filme acelera até o fim, sem saltos) e não toca com "reduzir movimento".
- **Uma única cena 3D (Three.js) fixa atrás do site inteiro** — nunca na frente de botões ou
  textos. Um **dente de cristal** perolado com raízes douradas (refração do fundo calculada no
  próprio shader, reflexo suave, leve iridescência; iluminação de estúdio feita com *lightformers*
  locais → mapa de ambiente, sem HDR externo), gerado por código num Web Worker. No topo ele flutua e inclina seguindo o mouse
  (no celular, a inclinação do aparelho e o toque); arrastar gira com inércia, tocar faz um brilho
  atravessá-lo. Ao descer, **a cena muda a cada seção**: o dente gira e **se desfaz em partículas
  brilhantes** (cada partícula sai exatamente de onde o cristal se dissolve, com borda dourada) →
  explosão → poeira que corre de lado junto com o trilho dos tratamentos → **uma arcada 3D de porcelana
  (10 dentes) que vive a transformação ao rolar** — clareia, alinha, fecha os espaços e ganha brilho; arraste
  para girar, passe o mouse/dedo para levantar os dentes, toque para uma onda — → **a "Jornada" numa órbita 3D**: o dente de cristal se remonta no centro e 5
  estações giram em volta (a da vez vem para a frente, dourada; o caminho percorrido acende; clique numa
  estação para ir até ela) **e o dente muda a cada estação** — marfim com ondas de som na Escuta,
  holograma azul-gelo com grade e varredura no Desenho, pérola acesa na Prévia, filigrana de ouro na
  Arte, branco polido com brilhos no Retorno; na troca, uma faixa dourada desce da coroa às raízes
  trocando o material e o dente dá uma volta inteira (sem 3D, o dente em vetor muda de cor) → poeira
  calma → e,
  **no fim de toda página, as partículas voltam e o dente se remonta** sobre o letreiro
  "Dental Clin". O mouse (ou o dedo) abre caminho entre as partículas e uma luz suave segue o
  cursor — e o cristal refrata essa luz. Páginas internas abrem com uma nebulosa no canto.
- **Início** em formato de apresentação: título gigante que surge letra por letra, letreiro que
  acelera e **curva em "sorriso"** com a velocidade da rolagem, números que contam ao aparecer,
  manifesto que "acende" palavra por palavra, **tratamentos num trilho 3D** (a seção
  fica parada e os cartões deslizam de lado — o da vez no centro, os vizinhos dobrados em
  profundidade; arrastar com o mouse ou o dedo também avança), **transformação do sorriso fixa na tela** (manchas somem, dentes alinham, espaços
  fecham, brilho final — etapas clicáveis), antes/depois arrastável, **a jornada do paciente em
  órbita** (Escuta → Desenho → Prévia → Arte → Retorno, que volta ao começo — o dente do centro
  muda de material a cada etapa), apresentação do Dr. Klefeson e perguntas frequentes.
- **Tratamentos** — lista grande e interativa: no computador, uma prévia com a arte do tratamento
  segue o mouse; cada item abre com descrição, benefícios, indicação e botão de agendar
  (links `#tratamento` abrem o item certo). Faixa da parceria com o Hospital Geral da Paraíba.
- **Resultados** — antes/depois com divisor arrastável (mouse, toque e teclado) e filtros.
- **Sobre** — Dr. Klefeson, princípios do atendimento e texto que acende com a rolagem.
- **Contato** — número gigante com "copiar" e "ligar", Instagram, horários com "aberto agora" e o
  dia de hoje destacado, mensagem rápida que abre pronta no WhatsApp e **mapa que só carrega quando
  a pessoa pede** (página leve e nada vai ao Google antes disso).
- **Agendamento** — tratamento → data (domingo fechado, dias lotados/bloqueados desativados) →
  horário (08h–18h sem 12h; sábado até 11h; só horários livres) → dados → confirmação com "check"
  desenhado e faíscas douradas, resumo no WhatsApp e arquivo de agenda (.ics).
- **Em todo o site**: transição entre páginas com cortina dourada/azul (e pré-carregamento ao passar
  o mouse nos links), rolagem suave com inércia no computador ligada às animações, títulos que
  surgem letra por letra, **cartões que inclinam em 3D sob o mouse com um brilho que segue o
  cursor**, imagens e ilustrações com **parallax em camadas**, cursor personalizado com **rastro de
  luz** que cresce sobre botões e links (só no computador), botões magnéticos com texto que rola no
  hover e clique físico (`scale(0.97)`), botão do WhatsApp com pulso discreto, cabeçalho que se
  esconde ao descer e volta ao subir, menu em tela cheia no celular e rodapé com letreiro gigante.
- **Desempenho**: só `transform`/`opacity` em movimento, nada de `backdrop-filter` nem desfoque
  animado, um único relógio (`gsap.ticker`) para tudo, animações contínuas só enquanto visíveis,
  páginas carregadas sob demanda e tudo respeita "reduzir movimento". Títulos letra por letra e
  blocos que surgem rodam no compositor do navegador (Web Animations, sem JavaScript a cada quadro);
  camada própria na placa de vídeo (`will-change`) só para o que está perto da tela; cabeçalho,
  letreiro, trilho e contadores só mexem na página quando algo muda de fato; fontes pré-carregadas
  e o 3D começa a baixar junto com a abertura — sem tirar nenhum efeito. Sem depoimentos inventados.
- Identidade de luxo: azul-marinho `#0B0F1A`, dourado champanhe `#C9A86A`, branco perolado
  `#F5F1E8`, Cormorant Garamond + Manrope. 100% responsivo (prioridade celular).

**Componente Órbita (independente)** — a primeira versão da seção da jornada (em SVG) existe como peça avulsa em
[`orbita/`](orbita/LEIA-ME.md): SVG, rolagem e luz, **zero dependências e 5,9 KB** de CSS + JS, que
roda em qualquer site (HTML puro ou framework). Trocar as cinco palavras e a palavra gigante basta
para servir a qualquer marca, onboarding ou funil. Demonstração publicada em `/orbita/` (ex.:
`https://wendell544.github.io/sitefghj/orbita/`).

**Painel administrativo (`/admin`)**

- Login com Supabase Auth (e-mail/senha). Só entra quem tem papel `admin` na tabela `user_roles`.
- **Paleta de comandos** (`Ctrl+K` / `⌘K` ou `/`): busque pacientes, crie agendamentos e comandas,
  vá para qualquer página — tudo pelo teclado.
- **Agenda** em **Lista** (hoje / semana / todos, busca, filtro de status) ou **Linha do tempo**
  (faixa de 14 dias, horários do dia, bloqueios, marcador "Agora" e **clique no horário livre para
  agendar**). Mudar status, editar/remarcar, excluir com **Desfazer**, WhatsApp do paciente com
  mensagem pronta, gerar comanda, encaixes — e novos agendamentos aparecem sozinhos (tempo real).
- **Bloqueios**: dia inteiro ou horário específico (somem do agendamento na hora).
- **Procedimentos**: cadastro com nome, valor, duração e "disponível no site".
- **Comandas**: do zero ou a partir de um agendamento, com **prévia ao vivo** (A4/80 mm) enquanto
  digita; itens, desconto, Pix/dinheiro/débito/crédito parcelado, observações e total. Impressão
  em **A4** e **térmica 80 mm** (ou "Salvar como PDF"), com logo, dados da clínica, nº sequencial,
  paciente (nome, telefone, CPF), tabela de procedimentos, desconto, total em destaque, pagamento,
  QR Code do WhatsApp, assinaturas e rodapé "Obrigado por confiar seu sorriso a nós".

## Stack

React 19 · Vite 8 · TypeScript · Tailwind CSS 4 · GSAP (ScrollTrigger + SplitText) · Lenis ·
Three.js (cena 3D, carregada sob demanda) · shadcn/ui (Radix) e Framer Motion no painel · Supabase (Postgres,
Auth, RLS, Realtime) · deploy no GitHub Pages, Vercel ou Netlify.

### Desempenho (medido)

**Ajuste de velocidade sem tirar nenhum efeito** — página inicial no celular, CPU 4× mais lenta,
comparada com a versão imediatamente anterior:

| Medida | Antes | Agora |
| --- | --- | --- |
| Fontes principais prontas | ~1,3 s | **~0,1 s** (pré-carregadas junto com o código) |
| Elementos com camada permanente na placa de vídeo (`will-change`) | 40 | **3** (os outros só ganham camada perto da tela) |
| Alterações de estilo durante uma rolagem completa | 4486 (7,1 por quadro) | **2870 (4,7 por quadro)** |
| — só no cabeçalho | ~1200 | **36** |
| — só nos cartões do trilho de tratamentos | ~1000 | **~190** |
| Camadas compostas ao longo da página (média) | ~92 | **~75** |
| JavaScript de animação nos quadros (rolagem completa) | ~2,0 s | **~1,6 s** (−20%) |
| Montagem de camadas + pintura | ~1,7 s | **~1,4 s** (−17%) |

Neste ambiente de testes não há placa de vídeo (o 3D é desenhado pela CPU), então a taxa de quadros
fica presa à pintura em software e deu igual antes e depois (≈49–50 qps em 3 rolagens de cada). Por
isso a tabela mede o trabalho que o navegador deixou de fazer; a diferença na fluidez aparece num
aparelho com placa de vídeo, o que não dá para medir aqui.

Na reforma do site — rolando a página inicial inteira num navegador sem placa de vídeo, com a CPU 4×
mais lenta para simular aparelhos modestos (comparação com a versão anterior do site):

| Perfil | Antes | Agora (dente em vetor) | Agora (dente 3D desenhado pela CPU) |
| --- | --- | --- | --- |
| Celular (CPU 4×) | 52,8 fps · 13% quadros atrasados | 59,9 fps · 0,2% | 58,4 fps · 2,7% |
| Computador | 45 fps · 27% · 4 travadas | 59,8 fps · 0,3% · 0 travadas | 57,3 fps · 4,7% · 0 travadas |
| Notebook fraco (CPU 4×) | 29,6 fps · 70% · 28 travadas | 58,8 fps · 2,1% · 0 travadas | 52,7 fps · 10,8% |

JavaScript da página inicial: 195 KB → 188 KB (gzip), mesmo com o 3D. Em aparelhos reais o dente é
desenhado pela placa de vídeo (custo mínimo); `?webgl=0` no endereço mostra a versão em vetor.

**Cena 3D global — orçamento e garantias**

| Item | Valor |
| --- | --- |
| Draw calls por quadro | **3** (fundo, dente, partículas) — sem passe extra de transmissão; limite pedido: 100 |
| Triângulos | **≈25 mil** (≈16 mil em aparelhos modestos) — limite: 100 mil |
| Partículas | 10 mil no computador · 5 mil no celular (uma única chamada) |
| Resolução | no máximo 1,25× (1× em aparelhos modestos); antisserrilhado só em telas comuns |
| JavaScript por quadro | menos de 1 ms (só uniforms; posições das seções ficam em cache, medidas sem depender de animações) |
| Parado | a animação ambiente desenha a 30 qps (rolou, mexeu o mouse ou tocou → volta a 60) |
| Carregamento | 158 KB (gzip), em paralelo: com a apresentação de abertura começa junto com a página; sem ela, quando o navegador fica ocioso — o texto nunca espera o 3D |

- Para quando a aba fica oculta, quando uma seção clara cobre a tela inteira e com o menu aberto.
- **Regulador de desempenho**: abaixo de ~48 qps reduz a resolução e as partículas, depois os
  efeitos do material e, se ainda pesar, desliga a cena (as seções voltam ao fundo original e o
  dente vira vetor). Na mesma máquina sem placa de vídeo, a rolagem ficou ~12× mais leve que na
  primeira versão da cena.
- Dente e arcada **presos ao conteúdo**: o dente acompanha o topo e o palco do rodapé; a arcada
  da "Transformação" ocupa o lugar do sorriso ilustrado (que volta se não houver 3D) e se encaixa,
  com perspectiva, no espaço reservado — nunca por cima de texto.
- **"Reduzir movimento"**: versão calma — nada gira ou flutua sozinho, as formas trocam por
  esmaecimento e a cena só redesenha quando a página rola.
- Sem WebGL (ou `?webgl=0`), o site fica exatamente como antes, com o dente em vetor.
- Textos, telefones, endereço, preços e seções: **idênticos** à versão anterior (comparação
  automática do texto, rótulos acessíveis, `alt` e links de todas as páginas).

---

## 1. Rodar no computador

Requisitos: **Node.js 20.19+** (recomendado 22).

```bash
npm install
npm run dev
```

Abra <http://localhost:5173>. **Sem o Supabase configurado o site funciona em modo
demonstração**: os dados ficam só no seu navegador e o painel aceita
`admin@dentalclin.demo` / `demo1234`. Ótimo para conhecer tudo antes de configurar o banco.

Outros comandos:

```bash
npm run build     # verifica os tipos e gera a pasta dist/
npm run preview   # serve o build localmente
npm run lint      # análise estática (oxlint)
```

## 2. Configurar o Supabase

1. Crie um projeto em <https://supabase.com> (região **São Paulo** é a mais próxima).
2. Em **SQL Editor**, cole todo o arquivo
   [`supabase/migrations/20261129000000_dental_clin.sql`](supabase/migrations/20261129000000_dental_clin.sql)
   e clique em **Run**. Ele cria tabelas, RLS, funções, tempo real e os procedimentos iniciais.
   (Com a Supabase CLI: `supabase link --project-ref SEU_REF` e `supabase db push`.)
3. Crie o administrador: **Authentication → Users → Add user** (e-mail + senha, marque
   *Auto Confirm User*). Depois rode no SQL Editor, trocando o e-mail:

   ```sql
   insert into public.user_roles (user_id, role)
   select id, 'admin' from auth.users where email = 'seu-email@exemplo.com';
   ```

4. **Importante:** em **Authentication → Sign In / Providers**, desative
   *Allow new users to sign up* (ninguém deve criar conta pelo site).
5. Copie as chaves em **Project Settings → API** e crie o arquivo `.env.local`
   (use o [`.env.example`](.env.example) como modelo):

   ```bash
   VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
   VITE_SUPABASE_ANON_KEY=sua-chave-anon-publica
   VITE_SITE_URL=https://www.seudominio.com.br
   ```

   Use a chave **anon/publishable** (pública). **Nunca** coloque a `service_role` no site.

### Segurança do banco (resumo)

| Tabela | Visitante do site | Administrador |
| --- | --- | --- |
| `procedures` | lê apenas os ativos | tudo |
| `appointments` | **só cria** (validado no banco) | tudo |
| `blocked_slots`, `comandas` | nada | tudo |
| `user_roles` | nada | lê o próprio papel (papéis só via SQL) |

- A disponibilidade vem das funções `get_busy_slots(data)` e `get_unavailable_days(de, até)`,
  que retornam **apenas horários/datas** — nenhum dado de paciente é exposto.
- Um gatilho valida todo agendamento público: data (até 90 dias), expediente, horário passado,
  bloqueios, status sempre “pendente”, nome/telefone e limite de 3 pendentes por telefone.
- Um índice único parcial impede dois agendamentos no mesmo horário; **cancelar libera o horário**.
- O total da comanda é recalculado no próprio banco a partir dos itens.

## 3. Publicar

> ⚠️ O GitHub Pages **não executa** o código-fonte: se ele publicar a branch diretamente
> (“Deploy from a branch”), o site aparece **todo preto**. Ele precisa publicar o resultado do
> build — é isso que o workflow [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) faz.

### Opção A — GitHub Pages (grátis, repositório público)

1. No repositório: **Settings → Pages → Build and deployment → Source: “GitHub Actions”**.
2. Vá em **Actions → “Publicar no GitHub Pages” → Run workflow** (ou faça qualquer push).
   Em 1–2 minutos o site fica no ar em `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.
3. Para ligar o banco de dados: **Settings → Secrets and variables → Actions → aba Variables →
   New repository variable** e crie `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`
   (e `VITE_SITE_URL` se usar domínio próprio). Depois rode o workflow de novo.

O workflow ajusta sozinho o caminho `/NOME-DO-REPOSITORIO/` e gera um `404.html` para os links
diretos (ex.: `/admin`) funcionarem.
**Atenção:** no plano gratuito, o GitHub Pages **só funciona com repositório público**. Se for
deixar o repositório privado, use a opção B (ou o plano GitHub Pro).

### Opção B — Vercel ou Netlify (grátis, funciona com repositório privado) — recomendado

O repositório já tem [`vercel.json`](vercel.json) e [`netlify.toml`](netlify.toml).

**Vercel:** *Add New → Project* → importe este repositório do GitHub → em *Environment Variables*
adicione `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` e `VITE_SITE_URL` → **Deploy**.

**Netlify:** *Add new site → Import an existing project* → escolha o repositório → em
*Site configuration → Environment variables* adicione as mesmas variáveis → **Deploy**.

A cada `git push` o site é publicado de novo automaticamente.

## 4. Personalizar

| O quê | Onde |
| --- | --- |
| Nome, WhatsApp, Instagram, endereço, **CRO**, CNPJ, horários | [`src/lib/clinic.ts`](src/lib/clinic.ts) |
| **Fotos** (hero, Dr. Klefeson, clínica, antes/depois) | [`src/assets/photos/`](src/assets/photos/LEIA-ME.md) — basta colocar os arquivos com o nome indicado |
| Textos dos tratamentos | [`src/data/treatments.ts`](src/data/treatments.ts) |
| Casos de antes/depois | [`src/data/results.ts`](src/data/results.ts) |
| Perguntas frequentes | [`src/data/faq.ts`](src/data/faq.ts) |
| Título/descrição de cada página (SEO) | [`src/seo/routes.ts`](src/seo/routes.ts) |
| Regras de horário | [`src/lib/schedule.ts`](src/lib/schedule.ts) **e** a função `clinic_slots` no SQL |
| Cores e fontes | [`src/index.css`](src/index.css) e [`src/site/site.css`](src/site/site.css) |
| Textos da página inicial | [`src/site/home/`](src/site/home) (uma seção por arquivo) |

Enquanto as fotos não forem adicionadas, o site mostra artes e ilustrações (as de antes/depois
são marcadas como “Ilustração”).

## 5. Impressão das comandas

- No painel, em **Comandas**, use **A4** ou **80mm** (ou “Salvar e imprimir” no editor).
- **PDF:** na janela de impressão, escolha **“Salvar como PDF”** como destino. O nome do arquivo já
  vem sugerido (ex.: `Comanda 000012 - Maria Silva - Dental Clin`).
- **Térmica 80 mm:** selecione a impressora térmica, papel 80 mm e margens mínimas/nenhuma. A altura
  da página acompanha o tamanho do cupom.

## 6. SEO

- Título, descrição, Open Graph e Twitter Card por página, idioma `pt-BR` e palavras-chave como
  “dentista Catolé do Rocha” e “lentes de contato dental Catolé”.
- No build, cada página recebe um HTML próprio com as tags certas — os links compartilhados no
  WhatsApp/Instagram mostram título, descrição e a imagem [`public/og-image.jpg`](public/og-image.jpg).
- Dados estruturados `Dentist` (Schema.org) com endereço, horários e redes sociais, `sitemap.xml` e
  `robots.txt` (bloqueando `/admin`).
- Defina **`VITE_SITE_URL`** com o domínio final (na Vercel/Netlify o domínio de produção é
  detectado automaticamente se a variável ficar vazia).
- Recomendado: cadastrar a clínica no **Google Business Profile** e enviar o sitemap no
  **Google Search Console**.

## ✅ Checklist antes de publicar

- [ ] Supabase configurado, administrador criado e **cadastro público desativado**.
- [ ] Variáveis `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` e `VITE_SITE_URL` na Vercel/Netlify.
- [ ] **Número do CRO** do responsável técnico em `src/lib/clinic.ts` (exigido pelo CFO na
      publicidade odontológica) e, se quiser, endereço completo e CNPJ.
- [ ] Fotos reais em `src/assets/photos/` — **antes/depois somente com autorização por escrito do
      paciente** (Resolução CFO 196/2019 e LGPD).
- [ ] Repositório do GitHub como **privado** (Settings → General → Danger Zone → Change visibility) —
      só se publicar pela Vercel/Netlify (o GitHub Pages gratuito exige repositório público).
- [ ] Fazer um agendamento de teste pelo celular e conferir no painel.

## Estrutura

```
orbita/             componente Órbita independente (HTML + CSS + JS puros) — veja orbita/LEIA-ME.md
src/
  admin/            painel (/admin): login, agenda, bloqueios, procedimentos, comandas, impressão
  site/             site público
    motion/         GSAP, rolagem suave, transição de páginas, revelações, cursor, ímã, inclinação e parallax
    scene/          cena 3D global (Three.js): motor, formas das partículas, capítulos por seção
    webgl/          geometria procedural do dente (worker) — usada pela cena
    home/           seções da página inicial
    layout/         cabeçalho, rodapé, abertura, botão do WhatsApp
    ui/             botão, ilustrações, comparador antes/depois, sorriso animado
    booking/        etapas, calendário e confirmação do agendamento
  components/       marca (logo/ícones), UI do painel (shadcn) e ilustração de sorriso
  data/             conteúdo: tratamentos, resultados, FAQ
  lib/              clínica, agenda/horários, datas, Supabase, API, modo demonstração, formatação
  pages/            páginas do site
  seo/              títulos e descrições por página
build/seo-plugin.ts HTML por página, JSON-LD, sitemap e robots no build
supabase/migrations banco de dados (tabelas, RLS, funções, seed)
```
