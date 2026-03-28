import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  // Tes langues supportées
  locales: ['fr', 'en'],        // ← change selon tes besoins

  // Langue par défaut (fallback)
  defaultLocale: 'fr',

  // Option recommandée : enlève le préfixe /fr pour la langue par défaut
  localePrefix: 'always',
});