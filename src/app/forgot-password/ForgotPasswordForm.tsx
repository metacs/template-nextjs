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
import { forgotPasswordAction } from '@/app/auth/actions';
import { recaptchaEnabled } from '@/lib/recaptcha/config';
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from '@/schemas/auth';

export default function ForgotPasswordForm() {
  const { executeRecaptcha } = useGoogleReCaptcha();
  const [serverError, setServerError] = React.useState<string | undefined>();
  const [isPending, startTransition] = React.useTransition();
  const captchaReady = !recaptchaEnabled || Boolean(executeRecaptcha);

  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  async function onSubmit(values: ForgotPasswordInput) {
    setServerError(undefined);

    const data = new FormData();
    data.set('email', values.email);

    if (recaptchaEnabled) {
      if (!executeRecaptcha) return;
      const token = await executeRecaptcha('forgot_password');
      data.set('captchaToken', token);
    }

    startTransition(async () => {
      const result = await forgotPasswordAction(data);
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
        <Label htmlFor="forgot-email">E-mail</Label>
        <Input
          id="forgot-email"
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

      <Button
        type="submit"
        size="lg"
        disabled={isPending || !captchaReady}
        className="w-full"
      >
        {isPending ? 'Enviando…' : 'Enviar link de recuperação'}
      </Button>

      <div className="text-center text-sm">
        <Link
          href="/login"
          className="text-primary underline-offset-4 hover:underline"
        >
          Voltar para o login
        </Link>
      </div>
    </form>
  );
}
