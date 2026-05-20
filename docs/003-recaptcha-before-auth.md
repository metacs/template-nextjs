# 003 — ReCAPTCHA verificado ANTES da chamada ao Supabase Auth

Status: aceita

## Contexto

ReCAPTCHA v3 é silencioso (não interativo) e devolve um score 0–1.
Mitigar abuso de endpoints de auth (brute-force, bots) exige que o
token seja verificado server-side em cada Server Action.

## Decisão

- O cliente gera o token via `executeRecaptcha(action)` e envia para a
  Server Action junto do FormData (campo `captchaToken`).
- A Server Action chama `verifyRecaptcha(token, expectedAction)` ANTES
  de qualquer `supabase.auth.*`. Token inválido, score abaixo do
  `RECAPTCHA_MIN_SCORE` ou `action` errado → curto-circuita com erro
  genérico, sem tocar no Supabase.
- A flag `NEXT_PUBLIC_RECAPTCHA_ENABLED=false` torna a verificação
  no-op no cliente e no servidor — usar apenas em desenvolvimento local
  sem chaves reais.

## Consequências

- O endpoint de login fica protegido contra brute-force trivial sem
  CAPTCHA visível ao usuário.
- Em produção, a flag DEVE estar `true` e o `RECAPTCHA_SECRET_KEY` real
  configurado, senão a verificação retorna `recaptcha_misconfigured` e
  bloqueia todos os logins.
