# 002 — UI com Tailwind CSS + shadcn/ui

Status: aceita

## Contexto

A diretriz corporativa estabelece Tailwind CSS + shadcn/ui como padrão
de UI para projetos web. shadcn/ui não é uma biblioteca instalada via
npm — são componentes copiados para `src/components/ui/`, baseados em
Radix UI primitives + `class-variance-authority`.

## Decisão

- Tailwind configurado em `tailwind.config.ts`; variáveis CSS de cor em
  `src/app/globals.css` (modo claro/escuro via `class`).
- Os componentes base (`Button`, `Input`, `Label`, `Card`, `Alert`) ficam
  em `src/components/ui/`. Componentes específicos do produto ficam em
  `src/components/` (raiz), por exemplo `password-input.tsx`.
- Para adicionar novos componentes shadcn, use a CLI oficial:
  `npx shadcn@latest add <component>`. O `components.json` já está
  configurado.
- Ícones usam `lucide-react` (default da shadcn).

## Consequências

- Não há lock-in com nenhum runtime de UI — os componentes são código
  do próprio projeto e podem ser editados livremente.
- Não use MUI, Chakra ou Ant Design no mesmo projeto. Adicionar duas
  bibliotecas de UI viola a regra e dobra o tamanho do bundle.
