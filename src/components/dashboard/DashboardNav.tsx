"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";

const navItems = (locale: string) => [
  { label: "appointments", href: `/${locale}/dashboard` },
  { label: "services", href: `/${locale}/dashboard/services` },
  { label: "availability", href: `/${locale}/dashboard/availability` },
  { label: "profile", href: `/${locale}/dashboard/profile` },
  { label: "share", href: `/${locale}/dashboard/share` },
];

export default function DashboardNav() {
  const t = useTranslations("dashboard");
  const locale = useLocale();
  const pathname = usePathname();

  return (
    <header className="border-b bg-background sticky top-0 z-10">
      <div className="max-w-2xl mx-auto px-4">
        {/* Top bar */}
        <div className="flex items-center justify-between h-14">
          <span className="font-semibold text-base">BookMe</span>
          <button
            onClick={() => signOut({ callbackUrl: `/${locale}/auth/login` })}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            {locale === "fr" ? "Déconnexion" : "Sign out"}
          </button>
        </div>

        {/* Nav tabs — scrollable on mobile */}
        <nav className="flex gap-1 overflow-x-auto pb-0 -mb-px">
          {navItems(locale).map(({ label, href }) => {
            const isActive =
              label === "appointments"
                ? pathname === `/${locale}/dashboard`
                : pathname.startsWith(href);

            return (
              <Link
                key={label}
                href={href}
                className={cn(
                  "shrink-0 px-3 py-2 text-sm border-b-2 transition-colors",
                  isActive
                    ? "border-foreground text-foreground font-medium"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                {t(label)}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}