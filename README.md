# Dental Clin – Clínica Odontológica

Site de luxo + agendamento online + painel administrativo da **Dental Clin**, clínica do
**Dr. Klefeson de Oliveira** em **Catolé do Rocha – PB**.

![Página inicial](docs/home.jpg)

![Simulador de sorriso](docs/simulador.jpg)

| Agendamento (celular) | Painel — linha do tempo | Comanda impressa |
| --- | --- | --- |
| ![Agendamento](docs/agendamento.jpg) | ![Painel](docs/painel.jpg) | ![Comanda](docs/comanda.jpg) |

## O que tem no projeto

**Site (público) — feito para a pessoa interagir**

- **Apresentação de abertura** (celular e PC): o dente dourado se desenha, a marca surge, três frases
  em sequência e uma "cortina" abre revelando o site. Toca uma vez por visita na página inicial e
  pode ser pulada (botão, toque ou Esc/Enter).
- **Início** — hero com palavra que troca sozinha e **dente que dá para arrastar/girar** (solta
  brilhos dourados ao toque), inclinação 3D com parallax, auroras e holofote que segue o cursor;
  números animados; **explorador de tratamentos** em abas que avançam sozinhas (com barra de
  progresso, pausa ao passar o mouse, deslizar no celular); **simulador de sorriso** (marque o que
  incomoda → veja o "antes" → "com tratamento" → ajuste a cor → tratamentos indicados com atalho
  para agendar); antes/depois arrastável; **experiência em formato de apresentação** guiada pela
  rolagem; cirurgia ortognática e chamada final com botões magnéticos.
- **Tratamentos** — 8 cards com inclinação 3D + holofote, detalhes em janela animada, benefícios,
  indicações, botão de agendar e dúvidas frequentes.
- **Resultados** — galeria antes/depois com divisor arrastável (mouse, toque e teclado) e filtros.
- **Sobre** — Dr. Klefeson, missão/visão/valores e estrutura da clínica.
- **Contato** — WhatsApp, Instagram, Threads, "copiar número" e "ligar agora", horários com
  "aberto agora", mensagem rápida que abre pronta no WhatsApp e mapa com rota.
- **Agendamento** — tratamento → data (domingo fechado, dias lotados/bloqueados desativados) →
  horário (08h–18h sem 12h; sábado até 11h; só horários livres) → dados → confirmação com
  explosão de brilhos, resumo no WhatsApp e arquivo de agenda (.ics).
- **Micro-interações em tudo**: botões com elevação e clique físico (`scale(0.97)`), curva
  `cubic-bezier(0.16, 1, 0.3, 1)`, cards com holofote e borda iluminada que seguem o mouse/dedo,
  menu com pílula deslizante, cursor dourado com rótulos ("Arraste", "Ver"), toasts animados,
  vibração curta no celular (Android) e barra de progresso de leitura.
- **Desempenho e acessibilidade**: animações só com `transform`/`opacity` (60 fps), entrada ao
  rolar com um único `IntersectionObserver`, páginas carregadas sob demanda e tudo respeita
  "reduzir movimento" do sistema. Sem depoimentos inventados.
- Identidade de luxo: azul-marinho `#0B0F1A`, dourado champanhe `#C9A86A`, branco perolado
  `#F5F1E8`, Cormorant Garamond + Manrope. 100% responsivo (prioridade celular).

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

React 19 · Vite 8 · TypeScript · Tailwind CSS 4 · shadcn/ui (Radix) · Framer Motion ·
Supabase (Postgres, Auth, RLS, Realtime) · deploy na Vercel ou Netlify.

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
| Cores e fontes | [`src/index.css`](src/index.css) |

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
src/
  admin/            painel (/admin): login, agenda, bloqueios, procedimentos, comandas, impressão
  components/       layout, efeitos (reveal, holofote, magnético, parallax, cursor…), abertura, UI (shadcn), agendamento
  data/             conteúdo: tratamentos, resultados, FAQ
  lib/              clínica, agenda/horários, datas, Supabase, API, modo demonstração, formatação
  pages/            páginas do site
  seo/              títulos e descrições por página
build/seo-plugin.ts HTML por página, JSON-LD, sitemap e robots no build
supabase/migrations banco de dados (tabelas, RLS, funções, seed)
```
