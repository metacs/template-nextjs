/**
 * Flag única para ligar/desligar o ReCAPTCHA em todo o app.
 * Como precisa ser lida no client (provider/forms) e no server (verify),
 * usamos `NEXT_PUBLIC_*`. O server é a fonte de verdade: mesmo se o client
 * for adulterado, o `verifyRecaptcha` server-side respeita o próprio env.
 *
 * Default = habilitado. Para desligar em dev: NEXT_PUBLIC_RECAPTCHA_ENABLED=false
 */
export const recaptchaEnabled =
  (process.env.NEXT_PUBLIC_RECAPTCHA_ENABLED ?? 'true').toLowerCase() !== 'false';
