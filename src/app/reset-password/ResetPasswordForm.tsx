'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { PasswordInput } from '@/components/password-input';
import { PasswordRequirements } from '@/components/password-requirements';
import { resetPasswordAction } from '@/app/auth/actions';
import { recaptchaEnabled } from '@/lib/recaptcha/config';
import { resetPasswordSchema, type ResetPasswordInput } from '@/schemas/auth';

export default function ResetPasswordForm() {
  const { executeRecaptcha } = useGoogleReCaptcha();
  const [serverError, setServerError] = React.useState<string | undefined>();
  const [isPending, startTransition] = React.useTransition();
  const captchaReady = !recaptchaEnabled || Boolean(executeRecaptcha);

  const form = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
    mode: 'onChange',
  });

  const password = form.watch('password');

  async function onSubmit(values: ResetPasswordInput) {
    setServerError(undefined);

    const data = new FormData();
    data.set('password', values.password);
    data.set('confirmPassword', values.confirmPassword);

    if (recaptchaEnabled) {
      if (!executeRecaptcha) return;
      const token = await executeRecaptcha('reset_password');
      data.set('captchaToken', token);
    }

    startTransition(async () => {
      const result = await resetPasswordAction(data);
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
        <Label htmlFor="reset-password">Nova senha</Label>
        <PasswordInput
          id="reset-password"
          autoComplete="new-password"
          {...form.register('password')}
        />
        <PasswordRequirements value={password ?? ''} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="reset-confirm">Confirmar nova senha</Label>
        <PasswordInput
          id="reset-confirm"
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
        {isPending ? 'Salvando…' : 'Atualizar senha'}
      </Button>
    </form>
  );
}
