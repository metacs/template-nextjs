# 001 — Autenticação via Supabase Auth + RLS

Status: aceita

## Contexto

A diretriz corporativa exige que toda autenticação use Supabase Auth e
que toda tabela tenha Row Level Security (RLS) habilitada. Implementações
caseiras de auth são proibidas.

## Decisão

- O middleware (`middleware.ts`) renova a sessão a cada request e bloqueia
  `/dashboard/*` para não-autenticados.
- Server Components dentro de `/dashboard` reforçam com
  `requireUser()` — defesa em profundidade caso o middleware mude.
- Server Actions de auth (`src/app/auth/actions.ts`) usam o cliente
  Supabase server-side; o cliente browser nunca fala direto com o banco
  para buscar dados protegidos.
- O `src/lib/supabase/admin.ts` expõe o cliente com `service_role` apenas
  para fluxos administrativos — nunca é importado em Client Components.

## Consequências

- A regra "se não tem policy, é negado" do PostgreSQL faz o esquecimento
  de RLS virar uma falha 401, não vazamento.
- Todo novo schema precisa lembrar de `enable row level security` e
  declarar pelo menos uma policy por operação. `sql/schema.sql` traz o
  exemplo do `profiles`.
