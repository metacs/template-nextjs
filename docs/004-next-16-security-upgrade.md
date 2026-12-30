# 004 — Next 16, React 19 e Zod 4 para eliminar CVEs

Data: 2026-12-30
Status: aceita

## Contexto

`npm audit` apontava 33 pacotes vulneráveis (98 avisos únicos), incluindo
o bypass de middleware CVE-2025-29927 e execução remota de código no
otimizador de imagens. A linha 14 do Next não recebeu todas as correções.

## Decisão

- Next 14 → 16, React 18 → 19, Zod 3 → 4, Vitest 2 → 4, jsdom 25 → 29,
  ESLint 8 → 9. As dependências transitivas foram resolvidas novamente.
- Imagem Docker de Node 20 (fora de suporte desde abril de 2026) para 24.
- Next 16 em vez de 15 para não repetir a troca de major em seguida.

## Breaking changes que afetaram o projeto

- `cookies()`, `headers()` e `searchParams` são assíncronos. Por isso
  `createSupabaseServerClient()` agora exige `await`.
- `next lint` foi removido: o script usa `eslint .` com `eslint.config.mjs`.
- Zod: `required_error` virou `error`; `ZodIssueCode` foi descontinuado.
- `middleware.ts` passou a ser executado. Ele está na raiz, mas o app fica
  em `src/`, e o Next 14 o ignorava. O `/dashboard` já era protegido por
  `requireUser()`; agora também há renovação de sessão e redirecionamentos
  no middleware.

## Consequências

- `npm audit` sem vulnerabilidades conhecidas na data desta decisão.
- Projetos já criados a partir do template não são atualizados sozinhos.
- Código novo deve usar `await createSupabaseServerClient()`.
