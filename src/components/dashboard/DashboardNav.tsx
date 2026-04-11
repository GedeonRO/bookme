"use client";

import { useState } from "react";
import { Menu, Search, Bell } from "lucide-react";

type Props = {
  user: { name: string; email: string };
  onMenuClick: () => void;
};

export function DashboardNav({ user, onMenuClick }: Props) {
  const [search, setSearch] = useState("");

  const initials = user.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <header className="h-16 bg-white border-b border-gray-100 flex items-center px-4 sm:px-6 gap-4 shrink-0">
      {/* Hamburger — mobile only */}
      <button
        onClick={onMenuClick}
        className="lg:hidden size-9 flex items-center justify-center rounded-xl text-gray-500 hover:bg-gray-100 transition-colors"
        aria-label="Ouvrir le menu"
      >
        <Menu className="size-5" />
      </button>

      {/* Search */}
      <div className="flex-1 max-w-sm">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400 pointer-events-none" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un rendez-vous…"
            className="w-full h-9 pl-9 pr-4 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-indigo-400 focus:bg-white transition-colors"
          />
        </div>
      </div>

      {/* Right */}
      <div className="ml-auto flex items-center gap-2">
        <button
          className="size-9 flex items-center justify-center rounded-xl text-gray-400 hover:bg-gray-100 transition-colors"
          aria-label="Notifications"
        >
          <Bell className="size-4" />
        </button>

        <div className="size-9 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
          <span className="text-xs font-bold text-indigo-700">{initials}</span>
        </div>
      </div>
    </header>
  );
}
