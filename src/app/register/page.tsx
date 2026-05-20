import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import RecaptchaProvider from '@/components/recaptcha-provider';
import RegisterForm from './RegisterForm';

export default function RegisterPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-muted/40 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl">Criar conta</CardTitle>
          <CardDescription>
            Cadastre-se para começar a usar a aplicação.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RecaptchaProvider>
            <RegisterForm />
          </RecaptchaProvider>
        </CardContent>
      </Card>
    </main>
  );
}
