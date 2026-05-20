'use client';

import * as React from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PasswordInput } from '@/components/password-input';
import { loginAction } from '@/app/auth/actions';
import { recaptchaEnabled } from '@/lib/recaptcha/config';
import { loginSchema, type LoginInput } from '@/schemas/auth';

export type LoginNotice = {
  severity: 'success' | 'info' | 'warning';
  message: string;
};

/**
 * Form de login.
 *
 * Por que NÃO usamos `useFormState` aqui:
 *   - Precisamos rodar lógica async antes de enviar (gerar o token do
 *     ReCAPTCHA v3 no client).
 *   - `useFormState` + dispatch programático (`formAction(data)`) tem um
 *     bug conhecido em Next 14 onde o `redirect()` da Server Action retorna
 *     200 mas não navega o cliente.
 *
 * Solução: `useTransition` + chamada direta da action. Quando a action
 * faz `redirect()`, o cliente do Next navega normalmente. Quando ela
 * devolve `{error}`, atualizamos o state local.
 */
export default function LoginForm({
  redirectTo,
  notice,
}: {
  redirectTo: string;
  notice?: LoginNotice;
}) {
  const { executeRecaptcha } = useGoogleReCaptcha();
  const [serverError, setServerError] = React.useState<string | undefined>();
  const [isPending, startTransition] = React.useTransition();
  const captchaReady = !recaptchaEnabled || Boolean(executeRecaptcha);

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  async function onSubmit(values: LoginInput) {
    setServerError(undefined);

    const data = new FormData();
    data.set('email', values.email);
    data.set('password', values.password);
    data.set('redirectTo', redirectTo);

    if (recaptchaEnabled) {
      if (!executeRecaptcha) return;
      const token = await executeRecaptcha('login');
      data.set('captchaToken', token);
    }

    startTransition(async () => {
      const result = await loginAction(data);
      if (result?.error) setServerError(result.error);
    });
  }

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-4"
    >
      {notice && !serverError && (
        <Alert variant={notice.severity}>
          <AlertDescription>{notice.message}</AlertDescription>
        </Alert>
      )}

      {serverError && (
        <Alert variant="destructive">
          <AlertDescription>{serverError}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-2">
        <Label htmlFor="login-email">E-mail</Label>
        <Input
          id="login-email"
          type="email"
          autoComplete="email"
          {...form.register('email')}
        />
        {form.formState.errors.email && (
          <p className="text-xs text-destructive">
            {form.formState.errors.email.message}
          </p>
        )}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="login-password">Senha</Label>
        <PasswordInput
          id="login-password"
          autoComplete="current-password"
          {...form.register('password')}
        />
        {form.formState.errors.password && (
          <p className="text-xs text-destructive">
            {form.formState.errors.password.message}
          </p>
        )}
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={isPending || !captchaReady}
        className="w-full"
      >
        {isPending ? 'Entrando…' : 'Entrar'}
      </Button>

      <div className="flex flex-col items-center gap-1 text-sm">
        <Link
          href="/forgot-password"
          className="text-primary underline-offset-4 hover:underline"
        >
          Esqueci minha senha
        </Link>
        <Link
          href="/register"
          className="text-primary underline-offset-4 hover:underline"
        >
          Não tenho conta — criar agora
        </Link>
      </div>
    </form>
  );
}
