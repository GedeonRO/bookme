# BookMe — Roadmap MVP

> Référence : Cahier des charges `BookMe_CahierDesCharges_v1.pdf` — MVP v1.0
> Mise à jour : 2026-04-19

---

## Légende

| Statut | Signification |
|--------|--------------|
| ✅ Fait | Implémenté et fonctionnel |
| 🔶 Partiel | Commencé mais incomplet |
| ❌ À faire | Non commencé |

---

## Phase 1 — Core (MVP obligatoire)

> Auth entrepreneur, profil, disponibilités, services, page de réservation publique

| Fonctionnalité | Statut | Fichiers concernés |
|----------------|--------|--------------------|
| Inscription email + mot de passe | ✅ Fait | `api/register/route.ts`, `auth/register/page.tsx` |
| Connexion (credentials) | ✅ Fait | `api/auth/[...nextauth]/route.ts`, `auth/login/page.tsx` |
| Génération automatique du slug URL | ✅ Fait | `lib/slugify.ts`, `api/register/route.ts` |
| Édition du profil (nom, slug, bio, catégorie, phone) | ✅ Fait | `dashboard/profile/page.tsx`, `api/profile/route.ts` |
| Upload photo de profil | ❌ À faire | — (champ `photoUrl` en DB, mais pas d'UI d'upload) |
| Gestion des disponibilités (jours + horaires) | ✅ Fait | `dashboard/availability/page.tsx`, `api/availability/route.ts` |
| Blocage de créneaux ponctuels (congés, pauses) | 🔶 Partiel | Modèle `BlockedSlot` en DB ✅, pas d'UI dashboard ❌ |
| Ajout / suppression de services | ✅ Fait | `dashboard/services/page.tsx`, `api/services/route.ts` |
| Capacité simultanée par service | ✅ Fait | Champ `capacity` sur `Service` |
| Page de réservation publique `/:slug` | ✅ Fait | `[locale]/[slug]/page.tsx` |
| Flow de réservation (service → date → créneau → formulaire) | ✅ Fait | `components/booking/BookingFlow.tsx` |
| Calcul des créneaux disponibles (gestion capacité + bloqués) | ✅ Fait | `server/services/booking.service.ts` |
| Page de confirmation après réservation | ✅ Fait | `[locale]/[slug]/confirmation/page.tsx` |
| Validation des données serveur (Zod) | ✅ Fait | `lib/validators.ts` |
| Protection CORS / auth JWT (NextAuth) | ✅ Fait | `lib/auth.ts` |
| Landing page marketing `/` | ✅ Fait | `app/page.tsx` — hero, features, témoignages, CTA |
| Validation par OTP SMS ou lien email | ❌ À faire | — (non implémenté, email+mdp simple uniquement) |
| Connexion Google OAuth | ❌ À faire | — (MVP+, prévu dans le CdC) |

---

## Phase 2 — Notifications (MVP obligatoire)

> Intégration WhatsApp/SMS via Twilio, confirmations et rappels automatiques

| Fonctionnalité | Statut | Notes |
|----------------|--------|-------|
| Notification WhatsApp entrepreneur (nouvelle réservation) | ✅ Fait | `notification.service.ts` + Meta Cloud API |
| Notification WhatsApp client (confirmation) | ✅ Fait | Envoi message libre (templates en attente d'approbation) |
| Rappel automatique J-1 (client) | ✅ Fait | `api/cron/reminders/route.ts` |
| Rappel H-2 client | ❌ À faire | MVP+ selon CdC |
| Notification annulation (client + entrepreneur) | ✅ Fait | `notifyCancellation()` avec motif optionnel |
| Notification modification RDV (client) | ❌ À faire | — |
| Fallback SMS si WhatsApp indisponible | ❌ À faire | Twilio SMS |
| Champs DB pour traçabilité (`confirmationSentAt`, `reminderSentAt`) | ✅ Fait | Déjà dans le schéma Prisma |

---

## Phase 3 — Calendrier & QR Code (MVP obligatoire)

| Fonctionnalité | Statut | Notes |
|----------------|--------|-------|
| Export ICS (bouton "Ajouter à mon calendrier") | ❌ À faire | Sur la page de confirmation client |
| Génération QR code à partir du lien entrepreneur | ✅ Fait | `dashboard/share/page.tsx` via api.qrserver.com |
| Téléchargement QR code en PNG | ✅ Fait | Bouton télécharger sur la page partage |
| Page dashboard `/dashboard/share` (lien + QR code) | ✅ Fait | `app/dashboard/share/page.tsx` |

---

## Phase 4 — Dashboard complet (MVP obligatoire)

| Fonctionnalité | Statut | Notes |
|----------------|--------|-------|
| Vue agenda / liste des RDV à venir et passés | ✅ Fait | `components/dashboard/AgendaView.tsx` — onglets À venir / Historique / Calendrier |
| Affichage des statuts RDV (Confirmé / Annulé / En attente) | ✅ Fait | Badges colorés dans `AgendaView` (CONFIRMED / CANCELLED / COMPLETED / NO_SHOW) |
| Modification d'un RDV depuis le dashboard | ❌ À faire | — |
| Annulation d'un RDV (avec notif auto au client) | 🔶 Partiel | Annulation UI ✅ (`PATCH /api/appointments/[id]`), notification auto ❌ |
| Accès rapide au lien de réservation | ✅ Fait | Bouton "Copier mon lien" avec feedback visuel dans `AgendaView` |
| Statistiques basiques (nb RDV ce mois, taux no-show) | 🔶 Partiel | Compteurs À venir / Ce mois / Total ✅, taux no-show ❌ |
| Gestion des créneaux bloqués (UI) | ❌ À faire | Modèle DB prêt, pas de page |

---

## Phase 5 — Google Calendar Sync (MVP+)

| Fonctionnalité | Statut | Notes |
|----------------|--------|-------|
| OAuth2 Google (connexion agenda entrepreneur) | ❌ À faire | `googleapis` npm |
| Sync bidirectionnelle BookMe ↔ Google Calendar | ❌ À faire | — |
| Blocage automatique des créneaux Google dans BookMe | ❌ À faire | — |

---

## Phase 6 — Statistiques (MVP+)

| Fonctionnalité | Statut | Notes |
|----------------|--------|-------|
| Tableau de statistiques (nb RDV, revenus, no-show) | ❌ À faire | — |

---

## Phase 7 — Paiement (V2)

| Fonctionnalité | Statut | Notes |
|----------------|--------|-------|
| Paiement en ligne (acomptes, réservation payante) | ❌ À faire | Hors scope MVP |

---

## Phase 8 — Marketplace (V2)

| Fonctionnalité | Statut | Notes |
|----------------|--------|-------|
| Annuaire public des pros BookMe | ❌ À faire | Hors scope MVP |
| Recherche par ville / catégorie | ❌ À faire | Hors scope MVP |

---

## Résumé général

| Phase | Priorité | Statut global |
|-------|----------|---------------|
| Phase 1 — Core | MVP obligatoire | 🔶 ~85% fait |
| Phase 2 — Notifications | MVP obligatoire | 🔶 ~75% fait |
| Phase 3 — Calendrier & QR | MVP obligatoire | 🔶 ~75% fait |
| Phase 4 — Dashboard complet | MVP obligatoire | 🔶 ~60% fait |
| Phase 5 — Google Calendar | MVP+ | ❌ 0% |
| Phase 6 — Statistiques | MVP+ | ❌ 0% |
| Phase 7 — Paiement | V2 | ❌ 0% |
| Phase 8 — Marketplace | V2 | ❌ 0% |

---

## Prochaines priorités recommandées

1. **Dashboard agenda** — afficher les RDV, permettre annulation/modification
2. **Page de partage** — lien + QR code téléchargeable
3. **Export ICS** — bouton sur page de confirmation
4. **Notifications WhatsApp** — intégration Twilio (ou simulation par email en dev)
5. **Blocage créneaux ponctuels** — UI pour `BlockedSlot`
6. **Upload photo de profil** — Cloudinary ou S3
7. **Landing page marketing** — page `/` publique
