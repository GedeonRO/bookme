import Link from "next/link";
import {
  CalendarCheck,
  MessageCircle,
  QrCode,
  Clock,
  BarChart3,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  Star,
  Zap,
} from "lucide-react";

// ─── Data ─────────────────────────────────────────────────────────────────────

const STEPS = [
  {
    num: "01",
    title: "Créez votre profil en 2 minutes",
    desc: "Renseignez vos services, vos horaires et votre numéro WhatsApp. Votre page est prête.",
  },
  {
    num: "02",
    title: "Partagez votre lien ou QR code",
    desc: "Envoyez votre lien sur WhatsApp, Instagram ou imprimez votre QR code à poser en salon.",
  },
  {
    num: "03",
    title: "Recevez vos RDV automatiquement",
    desc: "Vos clients réservent à toute heure. Vous êtes notifié et votre agenda se remplit tout seul.",
  },
];

const FEATURES = [
  {
    icon: CalendarCheck,
    title: "Réservation 24h/24",
    desc: "Vos clients réservent même quand vous dormez, sans vous déranger.",
  },
  {
    icon: MessageCircle,
    title: "Notifications WhatsApp",
    desc: "Confirmations, rappels J-1 et annulations envoyés automatiquement.",
  },
  {
    icon: QrCode,
    title: "QR code & lien unique",
    desc: "Un QR code imprimable et un lien à partager partout. Aucun compte requis pour le client.",
  },
  {
    icon: Clock,
    title: "Zéro double réservation",
    desc: "Votre agenda en temps réel. Les créneaux pris disparaissent automatiquement.",
  },
  {
    icon: BarChart3,
    title: "Tableau de bord clair",
    desc: "Tous vos rendez-vous, statuts et statistiques dans un seul endroit.",
  },
  {
    icon: ShieldCheck,
    title: "Simple & sécurisé",
    desc: "Aucune donnée bancaire. Interface pensée pour être utilisée sur smartphone.",
  },
];

const PROFILES = [
  "Coiffeuses",
  "Nail artists",
  "Barbiers",
  "Maquilleuses",
  "Massothérapeutes",
  "Photographes",
  "Coaches sportifs",
  "Consultants",
];

const TESTIMONIALS = [
  {
    name: "Amina K.",
    role: "Nail artist · Lomé",
    text: "Avant BookMe je perdais des heures sur WhatsApp à confirmer des RDV. Maintenant mes clientes réservent elles-mêmes.",
    stars: 5,
  },
  {
    name: "Marcus T.",
    role: "Barbier · Abidjan",
    text: "Mon QR code est posé sur le miroir du salon. Les nouveaux clients scannent et réservent directement.",
    stars: 5,
  },
  {
    name: "Sophie M.",
    role: "Maquilleuse · Dakar",
    text: "Les rappels automatiques ont divisé mes no-shows par deux. C'est simple et ça marche vraiment.",
    stars: 5,
  },
];

// ─── Component ────────────────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-gray-900 antialiased">

      {/* ── Navbar ── */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="size-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <CalendarCheck className="size-4 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight">BookMe</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm text-gray-600">
            <a href="#fonctionnalites" className="hover:text-gray-900 transition-colors">
              Fonctionnalités
            </a>
            <a href="#comment-ca-marche" className="hover:text-gray-900 transition-colors">
              Comment ça marche
            </a>
            <a href="#tarifs" className="hover:text-gray-900 transition-colors">
              Tarifs
            </a>
            <a href="#temoignages" className="hover:text-gray-900 transition-colors">
              Témoignages
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/auth/login"
              className="hidden sm:inline-flex text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
            >
              Se connecter
            </Link>
            <Link
              href="/auth/register"
              className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
            >
              Commencer gratuitement
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden pt-20 pb-24 sm:pt-28 sm:pb-32">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 -right-40 size-[600px] rounded-full bg-indigo-50 blur-3xl opacity-60"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-60 -left-40 size-[400px] rounded-full bg-violet-50 blur-3xl opacity-50"
        />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row items-center gap-16">

            <div className="flex-1 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-6">
                <Zap className="size-3.5" />
                La réservation en ligne pour les pros du service
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] mb-6">
                Vos clients réservent.{" "}
                <span className="text-indigo-600">Vous gérez.</span>
                <br className="hidden sm:block" /> En toute simplicité.
              </h1>

              <p className="text-lg sm:text-xl text-gray-500 leading-relaxed mb-8 max-w-xl mx-auto lg:mx-0">
                BookMe donne à chaque entrepreneur une page de réservation
                professionnelle accessible via un lien ou un QR code.
                Vos clients réservent en quelques clics, vous recevez une notification.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
                <Link
                  href="/auth/register"
                  className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-semibold px-7 py-3.5 rounded-xl text-base transition-colors"
                >
                  Créer mon espace gratuit
                  <ArrowRight className="size-4" />
                </Link>
                <a
                  href="#comment-ca-marche"
                  className="inline-flex items-center justify-center gap-2 bg-white border border-gray-200 hover:border-gray-300 text-gray-700 font-semibold px-7 py-3.5 rounded-xl text-base transition-colors"
                >
                  Voir comment ça marche
                </a>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 justify-center lg:justify-start text-sm text-gray-400">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 text-green-500" />
                  Gratuit pour commencer
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 text-green-500" />
                  Aucune carte requise
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 text-green-500" />
                  Prêt en 2 minutes
                </span>
              </div>
            </div>

            <div className="flex-1 flex justify-center lg:justify-end w-full max-w-sm lg:max-w-none">
              <div className="relative">
                <div className="relative w-[340px] bg-white rounded-[3rem] border-[8px] border-gray-900 shadow-2xl overflow-hidden">
                  <div className="bg-gray-900 h-9 flex items-center justify-center">
                    <div className="w-24 h-5 bg-gray-800 rounded-full" />
                  </div>

                  <div className="bg-white px-5 pt-5 pb-8 space-y-5">
                    <div className="flex items-center gap-3.5">
                      <div className="size-14 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-base shrink-0">
                        AN
                      </div>
                      <div>
                        <p className="font-semibold text-base text-gray-900">Amina Nails</p>
                        <p className="text-sm text-gray-400">Nail art · Lomé</p>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
                      <p className="text-sm font-semibold text-gray-900">Pose gel complète</p>
                      <p className="text-sm text-gray-400 mt-0.5">90 min · 8 000 FCFA</p>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-gray-500 mb-2.5 uppercase tracking-wide">Choisir une date</p>
                      <div className="flex gap-2">
                        {[
                          { day: "lun", num: "7" },
                          { day: "mar", num: "8" },
                          { day: "mer", num: "9", active: true },
                          { day: "jeu", num: "10" },
                          { day: "ven", num: "11" },
                        ].map((d) => (
                          <div
                            key={d.num}
                            className={`flex flex-col items-center rounded-xl px-2 py-2 flex-1 text-xs ${
                              d.active
                                ? "bg-indigo-600 text-white"
                                : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            <span className="opacity-75">{d.day}</span>
                            <span className="font-bold text-base leading-tight">{d.num}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-gray-500 mb-2.5 uppercase tracking-wide">Créneaux disponibles</p>
                      <div className="grid grid-cols-3 gap-2">
                        {["09:00", "10:30", "14:00", "15:30", "16:00", "17:30"].map((t, i) => (
                          <div
                            key={t}
                            className={`text-center py-2 rounded-xl text-sm font-medium ${
                              i === 2
                                ? "bg-indigo-600 text-white"
                                : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {t}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-indigo-600 rounded-2xl py-3.5 text-center text-white text-sm font-semibold">
                      Confirmer le rendez-vous
                    </div>
                  </div>
                </div>

                <div className="absolute -top-4 -right-6 bg-white rounded-2xl shadow-lg border border-gray-100 px-3.5 py-2.5 flex items-center gap-2.5 text-sm font-medium text-gray-700 whitespace-nowrap">
                  <div className="size-7 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                    <MessageCircle className="size-4 text-green-600" />
                  </div>
                  Nouveau RDV reçu !
                </div>

                <div className="absolute -bottom-5 -left-8 bg-white rounded-2xl shadow-lg border border-gray-100 px-4 py-2.5 text-sm">
                  <p className="text-gray-400 text-xs">Ce mois-ci</p>
                  <p className="font-bold text-gray-900 text-xl leading-tight">47 RDV</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── Stats bar ── */}
      <section className="border-y border-gray-100 bg-gray-50 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { value: "500+", label: "Entrepreneurs actifs" },
            { value: "12 000+", label: "RDV gérés" },
            { value: "2 min", label: "Pour créer sa page" },
            { value: "Gratuit", label: "Pour commencer" },
          ].map((s) => (
            <div key={s.label}>
              <p className="text-3xl font-extrabold text-indigo-600 tracking-tight">{s.value}</p>
              <p className="text-sm text-gray-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How it works ── */}
      <section id="comment-ca-marche" className="py-24 max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-16">
          <p className="text-sm font-semibold text-indigo-600 uppercase tracking-widest mb-3">
            Comment ça marche
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Opérationnel en 3 étapes
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-10">
          {STEPS.map((step) => (
            <div key={step.num} className="flex flex-col items-start">
              <div className="flex items-center justify-center size-14 rounded-2xl bg-indigo-50 text-indigo-700 font-extrabold text-lg mb-5">
                {step.num}
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">{step.title}</h3>
              <p className="text-gray-500 leading-relaxed text-sm">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section id="fonctionnalites" className="py-24 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-indigo-600 uppercase tracking-widest mb-3">
              Fonctionnalités
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Tout ce qu&apos;il vous faut, rien de plus
            </h2>
            <p className="mt-4 text-gray-500 max-w-xl mx-auto text-lg">
              Conçu pour les entrepreneurs du service, pas pour les grandes entreprises.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
              >
                <div className="size-10 rounded-xl bg-indigo-50 flex items-center justify-center mb-4">
                  <f.icon className="size-5 text-indigo-600" />
                </div>
                <h3 className="font-bold text-gray-900 mb-1.5">{f.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── For who ── */}
      <section className="py-24 max-w-6xl mx-auto px-4 sm:px-6 text-center">
        <p className="text-sm font-semibold text-indigo-600 uppercase tracking-widest mb-3">
          Pour qui
        </p>
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-5">
          Fait pour votre métier
        </h2>
        <p className="text-gray-500 text-lg mb-12 max-w-xl mx-auto">
          BookMe s&apos;adapte à tous les professionnels du service personnalisé.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {PROFILES.map((p) => (
            <span
              key={p}
              className="bg-gray-100 text-gray-700 font-medium text-sm px-5 py-2.5 rounded-full hover:bg-indigo-50 hover:text-indigo-700 transition-colors cursor-default"
            >
              {p}
            </span>
          ))}
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section id="temoignages" className="py-24 bg-indigo-600">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Ils ont adopté BookMe
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-6 text-white"
              >
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: t.stars }).map((_, i) => (
                    <Star key={i} className="size-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-white/90 text-sm leading-relaxed mb-5">&ldquo;{t.text}&rdquo;</p>
                <div>
                  <p className="font-semibold text-sm">{t.name}</p>
                  <p className="text-white/60 text-xs mt-0.5">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ── */}
      <section id="tarifs" className="py-24 max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-16">
          <p className="text-sm font-semibold text-indigo-600 uppercase tracking-widest mb-3">Tarifs</p>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Un plan pour chaque étape
          </h2>
          <p className="mt-4 text-gray-500 text-lg max-w-xl mx-auto">
            Commencez gratuitement, évoluez quand vous êtes prêt.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Starter */}
          <div className="bg-white rounded-2xl border border-gray-200 p-7 flex flex-col">
            <div className="mb-5">
              <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-1">Starter</p>
              <p className="text-4xl font-extrabold text-gray-900">Gratuit</p>
              <p className="text-sm text-gray-400 mt-1">Pour démarrer sans risque</p>
            </div>
            <ul className="space-y-3 text-sm text-gray-600 flex-1 mb-7">
              {[
                "50 RDV / mois",
                "3 services",
                "Page de réservation",
                "Notifications WhatsApp",
                "QR code",
              ].map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 text-green-500 shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <Link
              href="/auth/register"
              className="w-full h-11 flex items-center justify-center rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 hover:border-indigo-300 hover:text-indigo-700 transition-colors"
            >
              Commencer gratuitement
            </Link>
          </div>

          {/* Pro */}
          <div className="bg-indigo-600 rounded-2xl p-7 flex flex-col relative overflow-hidden shadow-xl shadow-indigo-200">
            <div className="absolute top-5 right-5">
              <span className="text-xs font-bold bg-white/20 text-white px-2.5 py-1 rounded-full">
                Populaire
              </span>
            </div>
            <div className="mb-5">
              <p className="text-sm font-semibold text-indigo-200 uppercase tracking-wide mb-1">Pro</p>
              <div className="flex items-end gap-1">
                <p className="text-4xl font-extrabold text-white">4 900</p>
                <p className="text-indigo-200 mb-1 text-sm">FCFA / mois</p>
              </div>
              <p className="text-sm text-indigo-200 mt-1">Pour les pros qui veulent évoluer</p>
            </div>
            <ul className="space-y-3 text-sm text-indigo-100 flex-1 mb-7">
              {[
                "RDV illimités",
                "Services illimités",
                "Personnalisation de la page",
                "Logo et couleur de marque",
                "Rappels WhatsApp automatiques",
                "Support prioritaire",
              ].map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 text-white/80 shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <Link
              href="/auth/register"
              className="w-full h-11 flex items-center justify-center rounded-xl bg-white text-indigo-600 text-sm font-bold hover:bg-indigo-50 transition-colors"
            >
              Choisir Pro
            </Link>
          </div>

          {/* Business */}
          <div className="bg-white rounded-2xl border border-gray-200 p-7 flex flex-col">
            <div className="mb-5">
              <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-1">Business</p>
              <div className="flex items-end gap-1">
                <p className="text-4xl font-extrabold text-gray-900">14 900</p>
                <p className="text-gray-400 mb-1 text-sm">FCFA / mois</p>
              </div>
              <p className="text-sm text-gray-400 mt-1">Pour les équipes et grandes structures</p>
            </div>
            <ul className="space-y-3 text-sm text-gray-600 flex-1 mb-7">
              {[
                "Tout le plan Pro",
                "Galerie photos",
                "Plusieurs collaborateurs",
                "Statistiques avancées",
                "Domaine personnalisé (bientôt)",
                "Support dédié",
              ].map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 text-green-500 shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <Link
              href="/auth/register"
              className="w-full h-11 flex items-center justify-center rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 hover:border-indigo-300 hover:text-indigo-700 transition-colors"
            >
              Choisir Business
            </Link>
          </div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="relative py-28 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <div className="size-[500px] rounded-full bg-indigo-50 blur-3xl opacity-60" />
        </div>
        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-sm font-semibold text-indigo-600 uppercase tracking-widest mb-4">
            Prêt à démarrer ?
          </p>
          <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-6">
            Modernisez votre agenda aujourd&apos;hui
          </h2>
          <p className="text-gray-500 text-lg mb-10 max-w-xl mx-auto">
            Rejoignez des centaines d&apos;entrepreneurs qui ont dit adieu aux prises de
            RDV par WhatsApp.
          </p>
          <Link
            href="/auth/register"
            className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-9 py-4 rounded-xl text-lg transition-colors"
          >
            Créer mon espace gratuitement
            <ArrowRight className="size-5" />
          </Link>
          <p className="mt-4 text-sm text-gray-400">
            Gratuit · Aucune carte bancaire · Prêt en 2 minutes
          </p>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-gray-100 bg-gray-50 py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-gray-400">
          <div className="flex items-center gap-2">
            <div className="size-6 rounded-md bg-indigo-600 flex items-center justify-center">
              <CalendarCheck className="size-3.5 text-white" />
            </div>
            <span className="font-semibold text-gray-700">BookMe</span>
          </div>
          <p>© {new Date().getFullYear()} BookMe · Tous droits réservés</p>
          <div className="flex gap-5">
            <Link href="/auth/login" className="hover:text-gray-600 transition-colors">
              Se connecter
            </Link>
            <Link href="/auth/register" className="hover:text-gray-600 transition-colors">
              Créer un compte
            </Link>
          </div>
        </div>
      </footer>

    </div>
  );
}
