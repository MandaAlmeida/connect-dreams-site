/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL da Edge Function `contact`, ex.: https://<ref>.supabase.co/functions/v1/contact */
  readonly VITE_CONTACT_ENDPOINT?: string;
  /** Google Analytics 4, ex.: G-XXXXXXXXXX (lido no build pelo vite.config.ts) */
  readonly VITE_GA_ID?: string;
  /** Código de verificação do Google Search Console (meta tag) */
  readonly VITE_GSC_VERIFICATION?: string;
}
