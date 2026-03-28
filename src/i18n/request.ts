import { getRequestConfig } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { routing } from './routing';   // ← maintenant ça devrait trouver le module

export default getRequestConfig(async ({ requestLocale }) => {
  // On récupère le locale demandé
  const requested = await requestLocale;

  // On s'assure que c'est un locale valide, sinon on prend le default
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,   // Toujours un string → plus d'erreur TS
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});