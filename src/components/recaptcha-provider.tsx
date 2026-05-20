'use client';

import * as React from 'react';
import { GoogleReCaptchaProvider } from 'react-google-recaptcha-v3';
import { recaptchaEnabled } from '@/lib/recaptcha/config';

/**
 * Provider do ReCAPTCHA v3 (script invisível). Só é montado nas
 * páginas que realmente precisam (login/register), evitando carregar
 * o script do Google em rotas autenticadas.
 *
 * Curto-circuita quando NEXT_PUBLIC_RECAPTCHA_ENABLED=false ou
 * quando a site key não está configurada.
 */
export default function RecaptchaProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

  if (!recaptchaEnabled || !siteKey) {
    return <>{children}</>;
  }

  return (
    <GoogleReCaptchaProvider
      reCaptchaKey={siteKey}
      scriptProps={{ async: true, defer: true, appendTo: 'head' }}
    >
      {children}
    </GoogleReCaptchaProvider>
  );
}
