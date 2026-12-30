import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import RecaptchaProvider from '@/components/recaptcha-provider';
import { safeRedirectTarget } from '@/lib/auth/safe-redirect';
import { appConfig } from '@/lib/config/app';
import LoginForm, { type LoginNotice } from './LoginForm';

/**
 * Mapa de avisos exibidos no topo do formulário de login. Usar codes em vez
 * de strings na URL evita injection de texto e mantém i18n no servidor.
 */
const NOTICES: Record<
  string,
  { severity: LoginNotice['severity']; message: string }
> = {
  'verify-email': {
    severity: 'success',
    message:
      'Cadastro recebido! Verifique seu e-mail para confirmar a conta antes de entrar.',
  },
  'session-expired': {
    severity: 'info',
    message: 'Sua sessão expirou. Entre novamente para continuar.',
  },
  'password-reset-sent': {
    severity: 'success',
    message:
      'Se este e-mail estiver cadastrado, enviaremos um link de recuperação em alguns instantes.',
  },
  'password-updated': {
    severity: 'success',
    message: 'Senha atualizada com sucesso. Faça login com a nova senha.',
  },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectedFrom?: string; notice?: string }>;
}) {
  const params = await searchParams;
  const redirectTo = safeRedirectTarget(params.redirectedFrom);
  const notice = params.notice ? NOTICES[params.notice] : undefined;

  return (
    <main className="grid min-h-dvh place-items-center bg-muted/40 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl">{appConfig.name}</CardTitle>
          <CardDescription>
            Entre com suas credenciais para continuar.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RecaptchaProvider>
            <LoginForm redirectTo={redirectTo} notice={notice} />
          </RecaptchaProvider>
        </CardContent>
      </Card>
    </main>
  );
}
