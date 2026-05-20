/**
 * Configurações públicas da aplicação. Lidas no client e no server.
 *
 * Defina NEXT_PUBLIC_APP_NAME / NEXT_PUBLIC_APP_DESCRIPTION em .env
 * para personalizar sem precisar editar código.
 */
export const appConfig = {
  name: process.env.NEXT_PUBLIC_APP_NAME ?? 'App',
  description:
    process.env.NEXT_PUBLIC_APP_DESCRIPTION ??
    'Aplicação web baseada no template Next.js corporativo.',
} as const;
