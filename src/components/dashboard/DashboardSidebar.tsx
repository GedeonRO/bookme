"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import {
  CalendarCheck,
  CalendarDays,
  Wrench,
  Clock,
  User,
  Share2,
  LogOut,
  X,
  Building2,
  Palette,
  Ban,
} from "lucide-react";

const NAV_MAIN = [
  { label: "Rendez-vous",       href: "/dashboard",                   icon: CalendarDays },
  { label: "Services",          href: "/dashboard/services",          icon: Wrench },
  { label: "Disponibilités",    href: "/dashboard/availability",      icon: Clock },
  { label: "Créneaux bloqués",  href: "/dashboard/blocked-slots",     icon: Ban },
  { label: "Profil",            href: "/dashboard/profile",           icon: User },
  { label: "Partager",          href: "/dashboard/share",             icon: Share2 },
];

const NAV_ENTREPRISE = [
  { label: "Personnalisation", href: "/dashboard/entreprise", icon: Palette },
];

type Props = {
  user: { name: string; email: string };
  open: boolean;
  onClose: () => void;
};

export function DashboardSidebar({ user, open, onClose }: Props) {
  const pathname = usePathname();

  const initials = user.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-gray-100 flex flex-col",
        "transition-transform duration-300 ease-in-out",
        "lg:static lg:z-auto lg:translate-x-0",
        open ? "translate-x-0" : "-translate-x-full"
      )}
    >
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-gray-100 shrink-0">
        <Link
          href="/dashboard"
          onClick={onClose}
          className="flex items-center gap-2.5"
        >
          <div className="size-8 rounded-xl bg-indigo-600 flex items-center justify-center shrink-0">
            <CalendarCheck className="size-4 text-white" />
          </div>
          <span className="font-bold text-gray-900 text-[17px] tracking-tight">BookMe</span>
        </Link>
        <button
          onClick={onClose}
          className="lg:hidden size-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        {NAV_MAIN.map(({ label, href, icon: Icon }) => {
          const isActive =
            href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                isActive
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              )}
            >
              <Icon className={cn("size-4 shrink-0", isActive ? "text-indigo-600" : "text-gray-400")} />
              {label}
            </Link>
          );
        })}

        {/* Entreprise section */}
        <div className="pt-4 pb-1">
          <div className="flex items-center gap-2 px-3 mb-1">
            <Building2 className="size-3 text-gray-400" />
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Entreprise</span>
          </div>
          {NAV_ENTREPRISE.map(({ label, href, icon: Icon }) => {
            const isActive = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                  isActive
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                )}
              >
                <Icon className={cn("size-4 shrink-0", isActive ? "text-indigo-600" : "text-gray-400")} />
                {label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* User + Logout */}
      <div className="px-3 py-4 border-t border-gray-100 space-y-1 shrink-0">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="size-8 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
            <span className="text-xs font-bold text-indigo-700">{initials}</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-gray-900 truncate">{user.name}</p>
            <p className="text-xs text-gray-400 truncate">{user.email}</p>
          </div>
        </div>

        <button
          onClick={() => signOut({ callbackUrl: "/auth/login" })}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-500 hover:bg-red-50 hover:text-red-600 transition-colors"
        >
          <LogOut className="size-4 shrink-0" />
          Déconnexion
        </button>
      </div>
    </aside>
  );
}
