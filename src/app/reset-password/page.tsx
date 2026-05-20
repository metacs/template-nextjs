import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import RecaptchaProvider from '@/components/recaptcha-provider';
import { requireUser } from '@/lib/auth/require';
import ResetPasswordForm from './ResetPasswordForm';

/**
 * /reset-password — Server Component.
 *
 * Pré-condição: o usuário só chega aqui depois de clicar no link enviado
 * por e-mail e o /auth/callback ter trocado o code por uma sessão de
 * recuperação. `requireUser` garante que existe sessão; caso contrário
 * o usuário é mandado para /login.
 */
export const dynamic = 'force-dynamic';

export default async function ResetPasswordPage() {
  await requireUser('/reset-password');

  return (
    <main className="grid min-h-dvh place-items-center bg-muted/40 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl">Definir nova senha</CardTitle>
          <CardDescription>
            Escolha uma nova senha para sua conta. Você será deslogado após
            salvar.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RecaptchaProvider>
            <ResetPasswordForm />
          </RecaptchaProvider>
        </CardContent>
      </Card>
    </main>
  );
}
