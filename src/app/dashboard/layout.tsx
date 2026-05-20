import * as React from 'react';
import { Button } from '@/components/ui/button';
import { requireUser } from '@/lib/auth/require';
import { logoutAction } from '@/app/auth/actions';
import { appConfig } from '@/lib/config/app';

/**
 * Layout protegido. Toda página dentro de /dashboard herda essa proteção:
 * sem usuário autenticado, `requireUser()` redireciona para /login antes
 * de qualquer filho renderizar.
 */
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser('/dashboard');

  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b bg-card">
        <div className="container flex h-14 items-center justify-between gap-4">
          <h1 className="text-lg font-semibold">{appConfig.name}</h1>
          <div className="flex items-center gap-3">
            {user.email && (
              <span className="hidden text-sm text-muted-foreground sm:inline">
                {user.email}
              </span>
            )}
            <form action={logoutAction}>
              <Button type="submit" variant="ghost" size="sm">
                Sair
              </Button>
            </form>
          </div>
        </div>
      </header>

      <main className="container py-8">{children}</main>
    </div>
  );
}
