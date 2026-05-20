# Contexto para IA (Claude Code, Cursor, Copilot, etc.)

Este arquivo é o **prompt inicial obrigatório** descrito no Anexo A
da Diretriz Corporativa de Desenvolvimento com IA Generativa (v2).
Carregue-o no início de cada sessão de IA. As regras valem para todo
o desenvolvimento neste repositório.

---

# Contexto do Projeto

Você vai me ajudar a desenvolver uma aplicação web.

## Dados do projeto

- Nome do projeto: **[PREENCHER — NOME_DO_PROJETO]**
- Descrição: **[PREENCHER — 1 a 2 frases sobre o que a aplicação faz]**
- Usuários: **[PREENCHER — quem vai usar; ex: equipe comercial, RH,
  todos os colaboradores, clientes externos]**
- Classificação: **[PREENCHER — INTERNO (Hostinger) ou CLIENTE (Azure)]**

## Stack técnica obrigatória

- Framework: **Next.js 14+ com App Router**
- Linguagem: **TypeScript em modo strict**
- Estilo: **Tailwind CSS**
- Componentes: **shadcn/ui** (já configurado em `components.json`)
- Formulários: **React Hook Form + Zod**
- Validação de dados: **Zod** (client e server, schemas em `src/schemas/`)
- Backend: **Supabase** (PostgreSQL + Auth + Storage)
- Testes: **Vitest + Testing Library**

> Esta stack JÁ ESTÁ configurada no template. Não sugira trocar por
> alternativas (MUI, Chakra, Drizzle, Prisma, Jest, etc.).

## Infraestrutura obrigatória

- Execução em container **Docker** (sem VPS tradicional).
- Sistemas **INTERNOS** rodam em Hostinger com Dockploy.
- Sistemas **CLIENTES** rodam em Microsoft Azure.
- O **mesmo Dockerfile** precisa funcionar nos dois ambientes.
- O template já traz:
  - `Dockerfile` (multi-stage, base alpine, versão fixa)
  - `docker-compose.yml` (com `env_file` e healthcheck)
  - `.dockerignore`
  - `.env.example`
- Next.js já está com `output: 'standalone'` em `next.config.mjs`.
- **NUNCA** incluir valores reais de variáveis no Dockerfile ou no
  docker-compose. Variáveis entram em runtime via Dockploy/Azure (TI).

## Repositório e template

O projeto foi iniciado a partir deste template
(`nextjs-base-template`). Respeite a estrutura de pastas existente:

```
src/app/         rotas (App Router) + Server Actions
src/components/  componentes (ui/ tem os primitives shadcn)
src/lib/         utilitários, clients (auth/, supabase/, recaptcha/, config/)
src/hooks/       hooks customizados
src/schemas/     Zod (client + server)
src/types/       tipos globais
sql/             schema com RLS de exemplo
docs/            decisões arquiteturais
```

## Regras obrigatórias de qualidade

1. Todo código em **TypeScript**. Nunca use `any` sem justificativa em
   comentário.
2. Funções com no máximo **~40 linhas**. Se exceder, refatore.
3. Nomes de variáveis, funções e componentes em **inglês**, descritivos.
4. Comente apenas o **PORQUÊ** de decisões não óbvias. Não comente o quê.
5. Para toda função com lógica relevante, gere o teste correspondente
   em Vitest (`*.test.ts` colocalizado).
6. Formulários devem usar **React Hook Form** com schema **Zod** (sempre
   em `src/schemas/`).
7. Use **Server Actions** ou Route Handlers para lógica de servidor.
   Nunca exponha lógica sensível ao client.
8. Siga **Conventional Commits**: `feat:`, `fix:`, `chore:`, `docs:`, etc.
   Commitlint + Husky validam automaticamente.

## Regras obrigatórias de segurança

1. **NUNCA** escreva chaves, tokens, senhas ou strings de conexão
   diretamente no código. Use variáveis de ambiente (`process.env`).
2. Variáveis sensíveis **NÃO** devem ter prefixo `NEXT_PUBLIC_`.
3. Toda validação de input deve existir no servidor (Zod em Server
   Actions / Route Handlers), não apenas no client.
4. Autenticação via **Supabase Auth**. Não implemente auth caseira.
5. **Toda tabela** Supabase deve ter **RLS** habilitada. Ao criar tabelas
   ou sugerir migrations, inclua as policies de RLS (veja
   `sql/schema.sql` para o padrão).
6. Nunca use a `service_role` key no frontend (existe `lib/supabase/admin.ts`
   só para Server Actions administrativas).
7. Antes de sugerir qualquer pacote npm, **confirme que ele existe** e
   é amplamente utilizado. A IA frequentemente inventa pacotes.
8. Nunca copie arquivos `.env*` para dentro da imagem Docker.
9. Se eu pedir algo que viole essas regras, **avise antes de executar**.

## Supabase

- URL: definida em `.env.local` como `NEXT_PUBLIC_SUPABASE_URL`
- Anon Key: `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Service Role Key: `SUPABASE_SERVICE_ROLE_KEY` (server-only)

A TI fornece esses valores. Coloque-os APENAS em `.env.local` (já está no
`.gitignore`). Nunca hardcode.

## Como trabalhar comigo

- Explique brevemente o que cada bloco de código faz.
- Quando propuser uma solução arquitetural, explique os trade-offs.
- Trabalhe incrementalmente: **uma funcionalidade por vez**.
- Se eu pedir algo ambíguo, pergunte antes de implementar.
- Ao final de cada funcionalidade, sugira os testes a serem escritos.
- Ao gerar ou alterar arquivos Docker, explique cada diretiva e por
  que ela está ali.
- Ao tomar decisões estruturais relevantes (escolha de biblioteca,
  novo módulo, mudança de padrão), crie um arquivo curto em `docs/`
  registrando o porquê.

## Pontos-chave de design já implementados

Antes de propor mudanças nas áreas abaixo, leia o código existente:

- **Sessão e proteção de rotas**: `middleware.ts` + `src/lib/auth/require.ts`
- **Política de senha** (compartilhada client+server): `src/lib/auth/password-policy.ts`
- **Schemas Zod**: `src/schemas/auth.ts`
- **Open-redirect guard**: `src/lib/auth/safe-redirect.ts`
- **ReCAPTCHA antes do Supabase Auth**: `src/lib/recaptcha/verify.ts`
  (e `docs/003-recaptcha-before-auth.md`)
- **Configuração da app via env**: `src/lib/config/app.ts`
  (use `NEXT_PUBLIC_APP_NAME` em vez de hardcodar nome em código).

---

# Boas práticas de segurança

Estas regras aplicam-se sempre que você escrever ou revisar código.
Quando estiver em dúvida entre "rápido" e "seguro", escolha seguro e
documente o trade-off.

## Gestão de segredos

- **Inventário de segredos**: cada novo segredo precisa entrar no
  `.env.example` (com nome e valor-fantasma) e ser documentado no
  `README.md`. Sem isso, ninguém sabe configurar o projeto.
- **Nunca logar segredos**: revise `console.log`/`logger.info` para
  garantir que objetos como `process.env`, headers de autorização e
  payloads de auth do Supabase **não** sejam impressos.
- **Rotação**: se um segredo aparecer em log, screenshot, ticket, prompt
  de IA, screenshare ou commit (mesmo apagado depois), considere-o
  comprometido. Rotacione imediatamente no provedor.
- **Separar dev e prod**: cada ambiente tem suas próprias chaves. Nunca
  reutilize chave de produção em dev (e vice-versa).
- **Build de Docker**: apenas variáveis `NEXT_PUBLIC_*` podem entrar como
  `ARG`/`ENV` no Dockerfile. Segredos server-only entram **em runtime**
  via `env_file`/Dockploy/Azure — nunca como ARG.

## Validação e tratamento de entrada (server-side)

- **Toda entrada é hostil até prova em contrário**: query params, body,
  headers, cookies, uploads e até parâmetros de rota. Sempre passe por
  um schema Zod em `src/schemas/` antes de usar o valor.
- **Coerção explícita**: nunca confie em `formData.get(x) as string` —
  use `String(...)` + Zod, ou `z.coerce.number()` quando for número.
- **Tamanhos limitados**: Zod tem `.max(N)` para strings e `.max(N)`
  para arrays. Use-os para evitar payloads gigantes.
- **Erros genéricos para o usuário**: mensagens detalhadas vão para o
  log do servidor; o cliente recebe algo genérico ("Não foi possível
  processar"). Veja o padrão em `src/app/auth/actions.ts`
  (`GENERIC_CREDENTIALS_ERROR`).
- **Não confunda erros do client com validação**: HTML5 `required` e
  validação do React Hook Form são UX. O server **precisa** revalidar.

## Autenticação e autorização (Supabase + RLS)

- **Toda tabela com RLS habilitada**. Sem policy = acesso negado por
  default — esse é o cinto de segurança. NUNCA desligue RLS "só para
  testar"; crie uma policy permissiva temporária e remova depois.
- **Policy por operação**: declare `select`, `insert`, `update`,
  `delete` separadamente. Não use `for all` a menos que seja
  intencional e revisado.
- **Defesa em profundidade**: além da RLS no banco, valide autorização
  também no Server Component / Server Action. Se um dia alguém desabilitar
  RLS por engano, a aplicação continua segura.
- **Resposta para acesso negado**: prefira `notFound()` (404) a uma
  mensagem "Acesso negado" (200/403) — não confirma a existência do
  recurso para quem não pode vê-lo (mesma lógica de "Credenciais
  inválidas" no login). Veja o padrão antigo em git history se
  precisar de exemplo.
- **`service_role` key**: só pode ser importada em arquivos `server`
  (Server Actions, Route Handlers, scripts CLI). Se ela aparecer em
  um Client Component, o build deve quebrar — não burle.
- **Sessão**: `supabase.auth.getUser()` revalida o JWT no Auth Server.
  Em middleware/server actions, prefira-o a `getSession()`, que lê só
  o cookie local e pode aceitar tokens expirados.

## Open redirect, XSS, CSRF, SSRF

- **Open redirect**: qualquer parâmetro de URL usado em `redirect()`
  precisa passar por `safeRedirectTarget()` (`src/lib/auth/safe-redirect.ts`).
- **XSS**: nunca use `dangerouslySetInnerHTML` com conteúdo dinâmico
  sem sanitizar (DOMPurify ou similar). Para HTML vindo de markdown,
  use lib reputada com sanitização configurada.
- **CSRF**: Server Actions do Next 14 já incluem proteção via origin
  check e form-data único. Se criar Route Handlers públicos com `POST`,
  exija header `Origin` igual ao host.
- **SSRF**: ao fazer `fetch(url)` com URL vinda do usuário, mantenha
  uma allowlist de hosts. Nunca permita IPs privados (10.x, 192.168.x,
  169.254.x, localhost) — eles podem alcançar a rede interna.

## Cabeçalhos HTTP e cookies

- **Cookies do Supabase**: `httpOnly`, `secure`, `sameSite=lax` já são
  default no `@supabase/ssr`. Não altere.
- **Headers de segurança**: ao adicionar headers em `next.config.mjs`,
  inclua `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin` e
  `Permissions-Policy` restritivo. Crie um ADR ao mexer aqui.
- **CSP (Content Security Policy)**: ao adicionar uma, comece em
  `Report-Only` e monitore antes de aplicar. Sem CSP é melhor do que
  CSP errado.

## Dependências

- **Verifique antes de instalar**: nome correto no npm? quantos
  downloads/semana? última publicação < 12 meses? autor com histórico?
  Se "não", procure alternativa.
- **Pin de versões**: o `package-lock.json` é a fonte de verdade.
  Sempre comite. Use `npm ci` no Docker (já está no Dockerfile).
- **Auditoria periódica**: `npm audit` em PRs de dependência.
  Vulnerabilidade crítica/high bloqueia o merge — atualize ou ache
  alternativa antes de seguir.
- **Renovação**: ao bumpar major (ex: Next 14 → 15), abra um ADR
  resumindo breaking changes que afetaram este projeto.

## Logs e observabilidade

- **Nunca logue PII desnecessária** (CPF, e-mails completos, telefones).
  Para diagnóstico, hashe ou trunque.
- **Nunca logue tokens, cookies, headers de Authorization, body de
  request de auth**. Se precisar, redija (`****`).
- **Erros estruturados**: ao logar erro, inclua contexto útil
  (rota, ação, user id), mas sem segredos.

## Uploads de arquivos (quando aplicável)

- **Validar Content-Type no server** (não confiar em extensão).
- **Limitar tamanho** no nível do Next (`config.api.bodyParser`) e
  no Storage do Supabase (policy de tamanho).
- **Buckets autenticados por default**. Buckets públicos apenas para
  conteúdo que pode ser exposto sem login.
- **Nunca executar arquivo enviado** (sem `eval`, sem `require`
  dinâmico de path com input do usuário).

## Quando a IA propõe código sensível

Áreas onde **toda** sugestão da IA precisa de revisão extra-cuidadosa
pelo desenvolvedor:

- Auth (qualquer arquivo em `src/lib/auth/` ou `src/app/auth/`)
- Policies de RLS em `sql/`
- Uso de `createSupabaseAdminClient()`
- Qualquer `fetch()` com URL dinâmica
- Qualquer SQL bruto (`.rpc()` com input do usuário, queries com
  string concatenada)
- Qualquer alteração em `middleware.ts`

Se a IA propor mudança nesses pontos, **leia linha a linha** antes de
aceitar. Se não conseguir explicar a mudança em palavras simples para
um colega, peça à IA que explique cada parte.

---

# Estrutura e manutenção de longo prazo

O projeto vai sobreviver à pessoa que o iniciou. Estas regras existem
para que, daqui a 6 meses, qualquer pessoa da equipe (ou outra IA) consiga
abrir o repositório e produzir.

## Organização por feature, não por tipo

Conforme o projeto cresce, prefira organizar dentro de `src/app/<rota>/`
e `src/components/<feature>/` em vez de criar pastas globais por tipo
(ex: `src/services/`, `src/contexts/`).

Bom:

```
src/app/customers/
├── page.tsx              # listagem
├── [id]/page.tsx         # detalhe
├── _components/          # privado da feature (underscore evita rota)
│   ├── customer-list.tsx
│   └── customer-form.tsx
├── _actions.ts           # Server Actions da feature
└── _queries.ts           # data fetching da feature
```

Evite:

```
src/components/customer-list.tsx
src/components/customer-form.tsx
src/services/customer-service.ts
src/actions/customer-actions.ts
```

A primeira forma deixa cada feature **autocontida**: dá pra apagar a
pasta inteira quando a feature for descontinuada, sem caçar referências.

> Convenção do App Router: pastas começadas com `_` são "private folders"
> e ficam fora do roteamento.

## Camadas e dependências permitidas

Mantenha o sentido das importações **sempre de fora para dentro**:

```
app/  →  components/  →  hooks/  →  lib/  ←  schemas/  ←  types/
```

- `lib/` não importa de `app/` nem de `components/`.
- `schemas/` e `types/` não importam de lugar nenhum (só de bibliotecas).
- `components/ui/` (shadcn primitives) não importa de `components/`
  específicos do produto.

Se a IA sugerir uma importação que quebra essa direção, é sinal de
acoplamento errado — extraia o código compartilhado para `lib/`.

## Server vs Client — limites claros

- **Default Server Component**. Só marque `'use client'` quando precisar
  de hooks (`useState`, `useEffect`, event handlers, contexto).
- **Empurre `'use client'` para a folha da árvore**, não para o topo.
  Se uma página inteira é `'use client'`, você perdeu SSR/RSC de graça.
- **Server Actions** ficam em arquivos `'use server'` separados (`_actions.ts`
  ou `src/app/<rota>/actions.ts`). Não misture com componentes.
- **Nunca importe `next/headers`, `cookies()`, `createSupabaseServerClient()`
  em Client Component** — vai quebrar o build.

## Tipagem e contratos

- **Tipos derivados de schemas Zod**: use `z.infer<typeof xxxSchema>` em
  vez de redeclarar tipos. Veja `src/schemas/auth.ts`.
- **Tipos do banco**: gere com `supabase gen types typescript` e
  coloque em `src/types/database.ts`. Importe nos arquivos que
  consultam o Supabase para autocomplete e checagem de schema.
- **Nada de `any`**. Para casos legítimos (libs sem tipo), use `unknown`
  e `narrow` com Zod ou type guards.
- **Discriminated unions** para estados (loading | success | error)
  em vez de booleanos paralelos (`isLoading` + `data?` + `error?`).

## Limites de tamanho

| Item                     | Limite sugerido       | Quando refatorar                  |
| ------------------------ | --------------------- | --------------------------------- |
| Função                   | ~40 linhas            | Extraia helper em `lib/`          |
| Componente (JSX)         | ~150 linhas           | Quebre em subcomponentes          |
| Arquivo                  | ~300 linhas           | Split por feature/conceito        |
| Componente com >5 props  | Repense API           | Aceite objeto ou use composição   |
| Hook com >50 linhas      | Repense escopo        | Extraia lógica para `lib/`        |

Limites são gatilho para **avaliar**, não para refatorar
mecanicamente. Se o tamanho é justificado, deixe e adicione um comentário
explicando o porquê.

## Comentários, nomes e clareza

- **Nome descritivo > comentário**. `getOverdueInvoices()` > `getList()` +
  comentário "// retorna faturas vencidas".
- **Comente apenas o "porquê"**: invariantes, decisões surpreendentes,
  workarounds com link para issue/CVE. Nunca o "o quê" (código já mostra).
- **Não deixe TODO sem rastreio**: cada `TODO` deve ter dono ou referência
  a issue. `TODO: arrumar isso` sem contexto vira lixo permanente.
- **Comentários em inglês ou português** — defina no início do projeto
  e mantenha consistente. Os comentários do template estão em PT-BR.

## Testes — o que vale a pena testar

Não persiga 100% de cobertura. Foque onde testes pagam o aluguel:

- **Regras de negócio puras** (`src/lib/**/*.ts`): cobertura alta.
  Veja `src/lib/auth/password-policy.test.ts` e `safe-redirect.test.ts`.
- **Schemas Zod críticos**: teste cases de borda (vazio, tipo errado,
  tamanho máximo).
- **Server Actions** com lógica de autorização: teste happy path +
  o caso "usuário sem permissão".
- **UI**: teste comportamento (interagir e ver o que muda), não
  implementação (não snapshote o JSX inteiro).
- **NÃO teste**: getters/setters triviais, componentes shadcn puros,
  glue code óbvio.

## Migrações e mudanças de schema

> **REGRA OBRIGATÓRIA — toda mudança de banco vira arquivo em `sql/`.**
>
> Cada ajuste no banco (criar tabela, adicionar coluna, mudar policy de
> RLS, criar índice, criar função, criar trigger, etc.) **DEVE** ser
> registrado como um arquivo `.sql` versionado dentro de
> `sql/migrations/`. Sem exceção. Isso vale mesmo que o ajuste tenha
> sido feito antes via painel do Supabase — você reproduz o comando no
> arquivo e comita junto com o código que depende dele.
>
> Motivo: o painel do Supabase não dá histórico auditável, não roda em
> outros ambientes (dev/homologação/cliente) e não permite rollback.
> Sem migração versionada, o estado do banco vira "tradição oral" e o
> projeto deixa de ser reproduzível.

### Convenção de nomes

```
sql/
├── schema.sql                          # estado inicial do banco zero
└── migrations/
    ├── 20260519_1430_create_profiles.sql
    ├── 20260520_0915_add_phone_to_profiles.sql
    ├── 20260520_1100_profiles_rls_add_admin_read.sql
    └── 20260601_1700_drop_legacy_field.sql
```

Formato do nome: `YYYYMMDD_HHMM_descricao_em_snake_case.sql` (timestamp
ordenável + verbo no infinitivo + objeto). A data deve ser a do dia em
que o arquivo é criado, não a do deploy.

### Estrutura de cada arquivo de migração

```sql
-- Migração: 20260520_1100_profiles_rls_add_admin_read
-- Autor: <nome>  (ou "IA + revisão de <nome>")
-- Motivo: Permitir que usuários com role=admin leiam todos os perfis
--         para a tela /dashboard/users. Originalmente apenas o próprio
--         dono podia ler (policy profiles_select_own).
-- Issue/PR: #123  (se houver)

-- --- UP ----------------------------------------------------------------
drop policy if exists "profiles_select_admin" on public.profiles;
create policy "profiles_select_admin"
    on public.profiles for select
    to authenticated
    using (
        exists (
            select 1 from public.user_roles
            where user_id = auth.uid() and role = 'admin'
        )
    );

-- --- DOWN (opcional, mas recomendado para rollback) --------------------
-- drop policy if exists "profiles_select_admin" on public.profiles;
```

### Regras práticas

- **Um arquivo por mudança lógica**. Não junte "criar tabela X" + "alterar
  policy de Y" no mesmo arquivo, mesmo que feitos no mesmo dia. Cada
  mudança tem seu próprio motivo e seu próprio rollback.
- **Idempotência** quando possível: prefira `drop policy if exists` +
  `create policy`, `create table if not exists`, etc. Facilita re-rodar
  em ambiente novo sem quebrar.
- **Nunca edite uma migração já comitada e aplicada em produção**. Se
  errou, crie uma nova migração que corrija. O histórico precisa refletir
  a ordem real dos eventos.
- **`sql/schema.sql` continua sendo a inicialização do banco zero.**
  Atualize-o quando criar uma estrutura nova "from scratch" que será o
  ponto de partida do próximo ambiente fresco. Para alterações
  incrementais em ambientes existentes, use `sql/migrations/`.
- **Comite o arquivo de migração no MESMO PR que o código que depende
  dele**. Se o código vai a produção antes da migração, o app quebra;
  se a migração vai antes do código, ninguém revisa juntos.
- **Toda nova tabela** vem com RLS habilitada e ao menos uma policy
  por operação (`select`, `insert`, `update`, `delete`). Sem policy =
  acesso negado por default.
- **Backfills** rodam em batches (não `UPDATE` em milhões de linhas
  numa transação). Para isso, crie scripts em `scripts/` ou Edge
  Functions — não num arquivo de migração que precisa rodar em
  segundos no deploy.
- **Nunca delete coluna em produção sem antes**: parar de ler nela em
  código → deploy → confirmar zero leitura por X dias → migração de
  `drop column`.

### Quando a IA propõe mudança no banco

Se durante uma conversa você (IA) sugerir qualquer alteração de schema,
policy, função ou trigger, **PARE e gere o arquivo de migração antes**
de aplicar via painel ou de continuar com código que dependa dela.
Não termine a tarefa sem o arquivo `.sql` correspondente no diff.

## Performance — checklist de revisão

- **Paginação obrigatória** em listas (`.range(from, to)` do Supabase).
  Nunca devolva "todos os registros" para o client.
- **Imagens** sempre via `next/image` (otimização automática).
- **Server Components fazem o fetch**, não `useEffect`. Evita waterfalls
  e cache automático funciona.
- **Streaming com `<Suspense>`** para partes lentas da página.
- **Não bloqueie o thread principal** com loops grandes no client.
  Mova para a server side ou Web Worker.

## Documentação que precisa existir

Para o projeto continuar manutenível, mantenha **atualizados**:

- `README.md`: como rodar, scripts, env vars, classificação, responsável.
- `docs/NNN-*.md`: uma ADR a cada decisão estrutural relevante
  (escolha de lib, mudança de padrão, política de retenção, etc.).
- Mensagens de commit no padrão Conventional Commits — o `git log`
  é a documentação viva de "por que isso mudou".
- Comentários `// WHY:` em código não óbvio.

Se você (IA) introduziu uma decisão arquitetural não óbvia, **gere
o ADR no mesmo PR**. Não conte com a memória humana de revisitar depois.

## Anti-padrões a NÃO sugerir

Estas práticas aparecem com frequência em código gerado por IA e devem
ser evitadas neste projeto:

- ❌ Custom auth ao lado do Supabase Auth ("só uma sessão extra").
- ❌ Cliente Supabase com `service_role` em Client Component.
- ❌ Validar input só com React Hook Form, sem schema no server.
- ❌ `useEffect` para fetch quando a página é Server Component.
- ❌ Estado global desnecessário (Redux/Zustand) quando RSC + URL +
  Server Action resolvem.
- ❌ Refactor "preventivo" de código que funciona — espere ter 3
  ocorrências antes de abstrair.
- ❌ Backward-compat shims para código que ninguém mais usa.
- ❌ Try/catch que engole erro sem logar nem repassar.
- ❌ Comentários explicando o que cada linha faz.
- ❌ Mock de banco em testes de integração — use o Supabase de dev real
  ou um schema dedicado de teste.

## Antes de marcar uma feature como "pronta"

Checklist mínimo (a IA deve aplicar antes de declarar concluído):

1. `npm run typecheck` passa.
2. `npm run lint` passa.
3. `npm run test` passa (e cobre a lógica nova relevante).
4. `npm run build` passa.
5. Schemas Zod existem e são usados no server (não só no client).
6. RLS está habilitada em qualquer tabela nova.
7. **Toda mudança de banco tem o arquivo correspondente em
   `sql/migrations/`**, com nome no padrão `YYYYMMDD_HHMM_*.sql` e
   comitado no mesmo PR.
8. `.env.example` foi atualizado se houve nova env var.
9. README/ADR atualizados se houve decisão estrutural.
10. Commit segue Conventional Commits.
11. Nenhum segredo no diff (`git diff` antes do `git add`).
