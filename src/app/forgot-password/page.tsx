import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import RecaptchaProvider from '@/components/recaptcha-provider';
import ForgotPasswordForm from './ForgotPasswordForm';

export default function ForgotPasswordPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-muted/40 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl">Recuperar senha</CardTitle>
          <CardDescription>
            Informe o e-mail da sua conta. Enviaremos um link para definir uma
            nova senha.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RecaptchaProvider>
            <ForgotPasswordForm />
          </RecaptchaProvider>
        </CardContent>
      </Card>
    </main>
  );
}
