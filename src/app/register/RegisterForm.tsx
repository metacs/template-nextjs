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
import { PasswordRequirements } from '@/components/password-requirements';
import { registerAction } from '@/app/auth/actions';
import { recaptchaEnabled } from '@/lib/recaptcha/config';
import { registerSchema, type RegisterInput } from '@/schemas/auth';

/**
 * Form de cadastro. Mesma estratégia do LoginForm: useTransition + chamada
 * direta da Server Action.
 *
 * A política de senha vive em `@/lib/auth/password-policy` e é exposta via
 * `@/schemas/auth` (Zod). O server (`registerAction`) re-valida — defense
 * in depth.
 */
export default function RegisterForm() {
  const { executeRecaptcha } = useGoogleReCaptcha();
  const [serverError, setServerError] = React.useState<string | undefined>();
  const [isPending, startTransition] = React.useTransition();
  const captchaReady = !recaptchaEnabled || Boolean(executeRecaptcha);

  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: '', password: '', confirmPassword: '' },
    mode: 'onChange',
  });

  const password = form.watch('password');

  async function onSubmit(values: RegisterInput) {
    setServerError(undefined);

    const data = new FormData();
    data.set('email', values.email);
    data.set('password', values.password);
    data.set('confirmPassword', values.confirmPassword);

    if (recaptchaEnabled) {
      if (!executeRecaptcha) return;
      const token = await executeRecaptcha('register');
      data.set('captchaToken', token);
    }

    startTransition(async () => {
      const result = await registerAction(data);
      if (result?.error) setServerError(result.error);
    });
  }

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-4"
    >
      {serverError && (
        <Alert variant="destructive">
          <AlertDescription>{serverError}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-2">
        <Label htmlFor="register-email">E-mail</Label>
        <Input
          id="register-email"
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
        <Label htmlFor="register-password">Senha</Label>
        <PasswordInput
          id="register-password"
          autoComplete="new-password"
          {...form.register('password')}
        />
        <PasswordRequirements value={password ?? ''} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="register-confirm">Confirmar senha</Label>
        <PasswordInput
          id="register-confirm"
          autoComplete="new-password"
          {...form.register('confirmPassword')}
        />
        {form.formState.errors.confirmPassword && (
          <p className="text-xs text-destructive">
            {form.formState.errors.confirmPassword.message}
          </p>
        )}
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={isPending || !captchaReady || !form.formState.isValid}
        className="w-full"
      >
        {isPending ? 'Cadastrando…' : 'Criar conta'}
      </Button>

      <div className="text-center text-sm">
        <Link
          href="/login"
          className="text-primary underline-offset-4 hover:underline"
        >
          Já tenho conta — voltar para o login
        </Link>
      </div>
    </form>
  );
}
