# nextjs-base-template

Template oficial para aplicações **web** corporativas. Ponto de partida
único para que qualquer pessoa da equipe — assistida ou não por IA —
inicie um projeto Next.js já aderente às Diretrizes de Desenvolvimento
com IA Generativa (v2).

> **O que esta aplicação faz?** É um esqueleto pronto para uso: já vem
> com autenticação Supabase (login / cadastro / esqueci-senha / reset),
> ReCAPTCHA v3, proteção de rotas, validação server-side e Docker.
> Substitua o `dashboard/page.tsx` pelas funcionalidades do seu projeto.

## Classificação

Defina ao iniciar o projeto real:

- **INTERNO** — sistemas de uso da empresa → rodam em **Hostinger** (Dockploy).
- **CLIENTE** — produtos comercializados → rodam em **Microsoft Azure**.

Não rode sistema interno na Azure (e vice-versa). Em dúvida, consulte a TI.

## Stack técnica

| Camada           | Ferramenta                                        |
| ---------------- | ------------------------------------------------- |
| Framework        | Next.js 14 (App Router)                           |
| Linguagem        | TypeScript (strict)                               |
| Estilo           | Tailwind CSS                                      |
| Componentes      | shadcn/ui (Radix + class-variance-authority)      |
| Ícones           | lucide-react                                      |
| Formulários      | React Hook Form + Zod                             |
| Backend          | Supabase (PostgreSQL + Auth + Storage)            |
| Anti-bot         | Google ReCAPTCHA v3                               |
| Testes           | Vitest + Testing Library                          |
| Qualidade        | ESLint, Prettier, Husky, lint-staged, Commitlint  |
| Container        | Docker (multi-stage, alpine, output `standalone`) |

## Estrutura de pastas

```
src/
├── app/                # rotas (App Router)
│   ├── auth/           # Server Actions + callback PKCE
│   ├── dashboard/      # área autenticada
│   ├── login/
│   ├── register/
│   ├── forgot-password/
│   ├── reset-password/
│   └── globals.css
├── components/
│   └── ui/             # primitives shadcn (Button, Input, Card, Alert, Label)
├── lib/
│   ├── auth/           # require, password-policy, safe-redirect
│   ├── config/         # appConfig (nome/descrição via env)
│   ├── recaptcha/      # config + verify server-side
│   └── supabase/       # clients (server, middleware, admin)
├── schemas/            # Zod (compartilhado client + server)
├── hooks/              # hooks customizados (vazio)
└── types/              # tipos globais (vazio)
sql/                    # schema base com RLS de exemplo
docs/                   # decisões arquiteturais (ADR-style)
```

## Rodando localmente

### Pré-requisitos

- Node.js 20+
- npm (vem com o Node)
- Conta Supabase (provisionada pela TI)

### Passos

```bash
# 1. Instalar dependências
npm install

# 2. Copiar e preencher variáveis de ambiente
cp .env.example .env.local
# edite .env.local com a URL/keys reais do Supabase

# 3. Subir o schema base no Supabase (uma vez)
#    Cole o conteúdo de sql/schema.sql no SQL Editor do projeto.

# 4. Iniciar o servidor de desenvolvimento
npm run dev
# acesse http://localhost:3000 — redireciona para /login
```

### Com Docker (mesma imagem que vai a produção)

```bash
cp .env.example .env
# preencha .env com valores reais
docker compose up -d --build
docker compose logs -f app
```

## Variáveis de ambiente

Veja `.env.example` para a lista completa. Resumo:

| Variável                          | Onde       | Para quê                                  |
| --------------------------------- | ---------- | ----------------------------------------- |
| `NEXT_PUBLIC_APP_NAME`            | client+srv | título exibido na UI                      |
| `NEXT_PUBLIC_APP_DESCRIPTION`     | client+srv | meta description                          |
| `NEXT_PUBLIC_SUPABASE_URL`        | client+srv | endpoint do projeto Supabase              |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`   | client+srv | chave pública (RLS-bound)                 |
| `SUPABASE_SERVICE_ROLE_KEY`       | server     | admin client — **nunca expor no client**  |
| `NEXT_PUBLIC_RECAPTCHA_ENABLED`   | client+srv | liga/desliga ReCAPTCHA (use `false` dev)  |
| `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`  | client+srv | site key do Google ReCAPTCHA v3           |
| `RECAPTCHA_SECRET_KEY`            | server     | secret key (verify side)                  |
| `RECAPTCHA_MIN_SCORE`             | server     | score mínimo aceito (0–1, default 0.5)    |

> Variáveis com prefixo `NEXT_PUBLIC_` são embutidas no bundle do client
> em build-time. **Nada sensível** pode levar esse prefixo.

## Scripts

```bash
npm run dev          # desenvolvimento
npm run build        # build de produção (standalone)
npm run start        # serve build
npm run lint         # ESLint (regras oficiais do Next)
npm run format       # Prettier (escreve)
npm run format:check # Prettier (só verifica — usado no CI)
npm run typecheck    # tsc --noEmit
npm run test         # Vitest (uma vez)
npm run test:watch   # Vitest watch
```

Husky + lint-staged executam `eslint --fix` e `prettier --write` nos
arquivos staged a cada commit. Commitlint valida que a mensagem segue
[Conventional Commits](https://www.conventionalcommits.org/) (`feat:`,
`fix:`, `chore:`, etc.).

## Decisões arquiteturais

Veja a pasta `docs/` para os ADRs (Architecture Decision Records).
Adicione um arquivo curto cada vez que tomar uma decisão estrutural —
especialmente as sugeridas pela IA.

## Responsável técnico

Defina aqui o nome + contato (e-mail/canal) do mantenedor atual do projeto.

```
Responsável: <NOME>
Contato:     <EMAIL ou canal>
```

## Onde está documentado o padrão completo

Diretrizes Corporativas de Desenvolvimento com IA Generativa (v2.0 — 2026-05-18).
O `CLAUDE.md` na raiz reproduz o prompt inicial obrigatório do Anexo A para
configurar o contexto da IA ao começar um novo projeto.
