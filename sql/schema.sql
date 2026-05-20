-- =========================================================================
-- Schema base do projeto.
--
-- Substitua o conteúdo abaixo pelas tabelas reais do seu sistema. Este
-- arquivo serve como ponto de partida e demonstra o padrão obrigatório:
--
--   1. Cada tabela DEVE ter Row Level Security (RLS) habilitada.
--   2. Cada tabela DEVE ter ao menos uma policy explícita por operação
--      (SELECT, INSERT, UPDATE, DELETE) — sem policy = acesso negado.
--   3. Não use a chave service_role no frontend. Operações administrativas
--      ficam em Server Actions/Route Handlers que rodam server-side.
--
-- Consulte a diretriz interna (seção 7 — Backend e dados — Supabase).
-- =========================================================================

-- -------------------------------------------------------------------------
-- Exemplo: tabela "profiles" 1:1 com auth.users.
-- Cada usuário só vê e edita o próprio perfil.
-- -------------------------------------------------------------------------
create table if not exists public.profiles (
    id          uuid primary key references auth.users(id) on delete cascade,
    full_name   text,
    avatar_url  text,
    created_at  timestamptz not null default now(),
    updated_at  timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- SELECT: usuário lê só o próprio perfil.
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
    on public.profiles for select
    to authenticated
    using (auth.uid() = id);

-- INSERT: usuário cria o próprio perfil (geralmente via trigger no signup).
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
    on public.profiles for insert
    to authenticated
    with check (auth.uid() = id);

-- UPDATE: usuário edita só o próprio perfil.
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
    on public.profiles for update
    to authenticated
    using (auth.uid() = id)
    with check (auth.uid() = id);

-- DELETE: sem policy. Quem precisa apagar usuário usa cascata via auth.users.

-- -------------------------------------------------------------------------
-- Trigger opcional: cria a linha em public.profiles assim que um usuário
-- é criado em auth.users. Descomente quando quiser ativar.
-- -------------------------------------------------------------------------
-- create or replace function public.handle_new_user()
-- returns trigger
-- language plpgsql
-- security definer
-- set search_path = public
-- as $$
-- begin
--   insert into public.profiles (id) values (new.id);
--   return new;
-- end;
-- $$;
--
-- drop trigger if exists on_auth_user_created on auth.users;
-- create trigger on_auth_user_created
--   after insert on auth.users
--   for each row execute function public.handle_new_user();
