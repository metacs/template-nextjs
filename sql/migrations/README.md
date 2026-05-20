# Migrações de banco

Toda alteração de banco — criar/alterar tabela, mudar policy de RLS,
adicionar índice, criar função, trigger, etc. — **deve** virar um
arquivo `.sql` nesta pasta. Veja a regra completa em `CLAUDE.md`
(seção "Migrações e mudanças de schema").

## Convenção de nomes

```
YYYYMMDD_HHMM_descricao_em_snake_case.sql
```

Exemplos:

```
20260520_0915_add_phone_to_profiles.sql
20260520_1100_profiles_rls_add_admin_read.sql
20260601_1700_drop_legacy_field.sql
```

A data é a do dia em que o arquivo é criado, não a do deploy.

## Estrutura mínima do arquivo

```sql
-- Migração: <slug do nome do arquivo>
-- Autor: <nome>
-- Motivo: <por que essa mudança existe — uma ou duas frases>
-- Issue/PR: #<n>  (se houver)

-- --- UP ----------------------------------------------------------------
-- comandos que aplicam a mudança

-- --- DOWN (opcional, recomendado) --------------------------------------
-- comandos que revertem a mudança, comentados ou em arquivo separado
```

## Regras de ouro

- Um arquivo por mudança lógica.
- Idempotência sempre que possível (`if not exists`, `if exists`,
  `drop policy if exists` + `create policy`).
- **Nunca edite** uma migração já comitada e aplicada em produção.
  Crie outra que corrija.
- Toda nova tabela precisa ter RLS habilitada e ao menos uma policy
  por operação.
- Comite a migração no MESMO PR que o código que depende dela.

## Como aplicar

Em desenvolvimento, cole o conteúdo no SQL Editor do Supabase ou rode
via `supabase db push` (Supabase CLI). Em produção, a aplicação fica
a cargo da TI.
