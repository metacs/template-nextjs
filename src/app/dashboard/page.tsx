import * as React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { requireUser } from '@/lib/auth/require';
import { appConfig } from '@/lib/config/app';

export const dynamic = 'force-dynamic';

/**
 * /dashboard — Server Component.
 *
 * Página inicial pós-login. Esta é a "tela em branco" do template:
 * substitua o conteúdo abaixo pelas funcionalidades reais do seu sistema.
 *
 * Defesa em profundidade: o layout já chama `requireUser`, mas a página
 * reforça caso o layout seja alterado no futuro.
 */
export default async function DashboardPage() {
  const user = await requireUser('/dashboard');

  return (
    <section className="flex flex-col gap-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">
          Bem-vindo ao {appConfig.name}
        </h2>
        <p className="mt-1 text-muted-foreground">
          Você está autenticado como{' '}
          <span className="font-medium text-foreground">{user.email}</span>.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Próximos passos</CardTitle>
          <CardDescription>
            Este é o template base. Substitua esta página pelas
            funcionalidades reais do seu sistema.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              Crie suas tabelas no Supabase com{' '}
              <strong>Row Level Security</strong> habilitada (veja{' '}
              <code>sql/schema.sql</code> para um exemplo).
            </li>
            <li>
              Adicione novas rotas em <code>src/app</code>. Server Components
              ficam protegidos automaticamente quando estão dentro de{' '}
              <code>/dashboard</code>.
            </li>
            <li>
              Use os componentes em <code>src/components/ui</code> (shadcn) e
              valide formulários com <code>react-hook-form</code> + Zod (
              <code>src/schemas</code>).
            </li>
          </ul>
        </CardContent>
      </Card>
    </section>
  );
}
