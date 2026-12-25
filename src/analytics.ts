/**
 * Eventos de conversão para o Google Analytics 4. Só funciona se VITE_GA_ID estiver
 * configurado (o gtag é injetado no HTML pelo vite.config.ts); sem ele, não faz nada.
 */
declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function track(event: string, params: Record<string, string> = {}) {
  window.gtag?.('event', event, params);
}

/**
 * Conta como lead todo clique em link do WhatsApp (botões, planos, rodapé, demonstrações)
 * e marca de qual parte da página ele veio.
 */
export function trackWhatsAppClicks() {
  document.addEventListener(
    'click',
    (e) => {
      const a = (e.target as Element | null)?.closest?.('a[href*="wa.me/"]');
      if (!a) return;
      const where = a.closest('section[id], header, footer, [data-track]');
      track('generate_lead', {
        method: 'whatsapp',
        location: where?.getAttribute('data-track') || where?.id || where?.tagName.toLowerCase() || 'page',
        label: (a.textContent || '').trim().slice(0, 80),
      });
    },
    { capture: true },
  );
}
