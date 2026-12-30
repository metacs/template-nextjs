# Decisões arquiteturais (ADR)

Esta pasta guarda decisões relevantes do projeto — uma decisão por
arquivo Markdown curto. Atualize sempre que tomar uma escolha estrutural
importante, especialmente quando a IA propôs a solução.

## Formato sugerido

```markdown
# NNN — Título da decisão

Data: YYYY-MM-DD
Status: aceita | superseded | em discussão

## Contexto

O problema que motivou a decisão.

## Decisão

O que foi decidido, em uma frase ou duas.

## Consequências

Implicações positivas, negativas e o que isso bloqueia/permite no futuro.
```

## Decisões registradas

- [001 — Autenticação via Supabase Auth + RLS](./001-auth-supabase-rls.md)
- [002 — UI com Tailwind + shadcn/ui](./002-ui-tailwind-shadcn.md)
- [003 — Server Actions com ReCAPTCHA antes do Supabase](./003-recaptcha-before-auth.md)
- [004 — Next 16, React 19 e Zod 4 para eliminar CVEs](./004-next-16-security-upgrade.md)
