"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Home, Receipt, PlusCircle, Bell, LayoutGrid,
  Landmark, LogOut, Settings, CreditCard,
  FileText, Package, Users, TrendingUp, Sun, X,
  ChevronRight,
} from "lucide-react";
import { getAlertes } from "@/lib/localStore";

// ── MENU DU BAS (mobile) — 5 boutons fixes ──────────────────
const NAV_ITEMS = [
  { href: "/accueil",             label: "Accueil",    icon: Home       },
  { href: "/transactions",       label: "Opérations", icon: Receipt    },
  { href: "/nouvelle-operation", label: "Nouveau",    icon: PlusCircle, accent: true },
  { href: "/alertes",            label: "Alertes",    icon: Bell,       badge: true  },
  { id:   "menu",                label: "Plus",       icon: LayoutGrid, menu: true   },
];

// ── MENU "PLUS" — toutes les sections ───────────────────────
const MENU_SECTIONS = [
  {
    titre: "Finance",
    items: [
      { href: "/accueil",      label: "Tableau de bord",  icon: Home       },
      { href: "/caisse",       label: "Caisse du jour",   icon: Sun        },
      { href: "/transactions", label: "Transactions",      icon: Receipt    },
      { href: "/rapports",     label: "Rapports PDF",      icon: FileText   },
    ],
  },
  {
    titre: "Mon commerce",
    items: [
      { href: "/credits",      label: "Crédits clients",  icon: CreditCard },
      { href: "/stocks",       label: "Stocks",            icon: Package    },
      { href: "/fournisseurs", label: "Fournisseurs",      icon: Users      },
      { href: "/rentabilite",  label: "Rentabilité",       icon: TrendingUp },
    ],
  },
  {
    titre: "Mon compte",
    items: [
      { href: "/score-credit", label: "Score de crédit",  icon: CreditCard },
      { href: "/documents",    label: "Documents",         icon: FileText   },
      { href: "/profil",       label: "Profil",            icon: Home       },
    ],
  },
];

// ── NAVIGATION LATÉRALE DESKTOP ──────────────────────────────
const SIDE_SECTIONS = [
  {
    titre: "Finance",
    items: [
      { href: "/accueil",                label: "Tableau de bord",    icon: Home       },
      { href: "/caisse",             label: "Caisse du jour",      icon: Sun        },
      { href: "/transactions",       label: "Transactions",        icon: Receipt    },
      { href: "/nouvelle-operation", label: "Nouvelle opération",  icon: PlusCircle, accent: true },
    ],
  },
  {
    titre: "Commerce",
    items: [
      { href: "/credits",      label: "Crédits clients",  icon: CreditCard },
      { href: "/stocks",       label: "Stocks",            icon: Package    },
      { href: "/fournisseurs", label: "Fournisseurs",      icon: Users      },
      { href: "/rentabilite",  label: "Rentabilité",       icon: TrendingUp },
    ],
  },
  {
    titre: "Gestion",
    items: [
      { href: "/score-credit", label: "Score de crédit",  icon: CreditCard },
      { href: "/documents",    label: "Documents",         icon: FileText   },
      { href: "/rapports",     label: "Rapports PDF",      icon: FileText   },
      { href: "/alertes",      label: "Alertes",           icon: Bell,  badge: true },
      { href: "/profil",       label: "Profil",            icon: Home       },
    ],
  },
];

// ── BOTTOM NAV (mobile) ──────────────────────────────────────
export function BottomNav() {
  const pathname    = usePathname();
  const [nbAlertes, setNb]      = useState(0);
  const [menuOuvert, setMenu]   = useState(false);

  useEffect(() => {
    try { setNb(getAlertes().filter(a => a.priorite === "haute").length); } catch {}
  }, []);

  return (
    <>
      {/* Panneau "Plus" — s'affiche par-dessus le contenu */}
      {menuOuvert && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end md:hidden">
          {/* Fond semi-transparent */}
          <div className="absolute inset-0 bg-black/40" onClick={() => setMenu(false)} />

          {/* Panneau blanc qui remonte depuis le bas */}
          <div className="relative rounded-t-[var(--radius-card-lg)] bg-[var(--color-surface)] pb-8 pt-4 shadow-[var(--shadow-card)]">
            {/* Poignée + bouton fermer */}
            <div className="mb-4 flex items-center justify-between px-5">
              <div className="h-1 w-10 rounded-full bg-[var(--color-surface-strong)]" />
              <button onClick={() => setMenu(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-surface-soft)]">
                <X size={18} className="text-[var(--color-on-surface-soft)]" />
              </button>
            </div>

            {/* Sections du menu */}
            <div className="max-h-[70vh] overflow-y-auto px-4 space-y-5">
              {MENU_SECTIONS.map(section => (
                <div key={section.titre}>
                  <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-wider text-[var(--color-outline)]">
                    {section.titre}
                  </p>
                  <div className="space-y-1">
                    {section.items.map(item => {
                      const Icon = item.icon;
                      const isActive = pathname === item.href;
                      return (
                        <Link key={item.href} href={item.href}
                          onClick={() => setMenu(false)}
                          className={`flex items-center justify-between rounded-[var(--radius-button)] px-4 py-3 transition-all ${isActive ? "bg-[var(--color-primary)]/10 font-bold text-[var(--color-primary)]" : "text-[var(--color-on-surface)]"}`}>
                          <div className="flex items-center gap-3">
                            <div className={`flex h-9 w-9 items-center justify-center rounded-[var(--radius-button)] ${isActive ? "bg-[var(--color-primary)] text-white" : "bg-[var(--color-surface-soft)] text-[var(--color-on-surface-soft)]"}`}>
                              <Icon size={18} />
                            </div>
                            <span className="text-sm font-medium">{item.label}</span>
                          </div>
                          <ChevronRight size={16} className="text-[var(--color-outline)]" />
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Barre de navigation fixe en bas */}
      <nav className="safe-bottom fixed bottom-0 left-0 z-40 flex w-full items-center justify-around border-t border-[var(--color-surface-strong)] bg-[var(--color-surface)]/90 px-1 py-2 shadow-[0_-4px_12px_rgba(13,27,42,0.06)] backdrop-blur-md md:hidden">
        {NAV_ITEMS.map((item) => {
          const isActive = !item.menu && pathname === item.href;
          const Icon = item.icon;

          // Bouton central "Nouveau" (accent doré)
          if (item.accent) {
            return (
              <Link key={item.href} href={item.href} className="flex flex-col items-center gap-1">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-secondary)] text-[var(--color-primary)] shadow-[var(--shadow-soft)] transition-transform active:scale-90">
                  <Icon size={24} />
                </div>
                <span className="text-[10px] font-bold text-[var(--color-on-surface-soft)]">{item.label}</span>
              </Link>
            );
          }

          // Bouton "Plus" → ouvre le panneau
          if (item.menu) {
            return (
              <button key={item.id} onClick={() => setMenu(true)}
                className="flex flex-col items-center gap-1 rounded-[var(--radius-button)] px-3 py-1.5 text-xs font-medium text-[var(--color-on-surface-soft)] transition-all active:scale-90">
                <Icon size={20} strokeWidth={1.8} />
                <span>{item.label}</span>
              </button>
            );
          }

          // Boutons normaux
          return (
            <Link key={item.href} href={item.href}
              className={`relative flex flex-col items-center gap-1 rounded-[var(--radius-button)] px-3 py-1.5 text-xs font-medium transition-all active:scale-90 ${isActive ? "text-[var(--color-primary)]" : "text-[var(--color-on-surface-soft)]"}`}>
              <div className="relative">
                <Icon size={20} strokeWidth={isActive ? 2.5 : 1.8} />
                {item.badge && nbAlertes > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--color-danger)] text-[9px] font-bold text-white">
                    {nbAlertes}
                  </span>
                )}
              </div>
              <span className={isActive ? "font-bold" : ""}>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}

// ── SIDEBAR DESKTOP ──────────────────────────────────────────
export function SideNav() {
  const pathname = usePathname();
  const [nbAlertes, setNb] = useState(0);

  useEffect(() => {
    try { setNb(getAlertes().filter(a => a.priorite === "haute").length); } catch {}
  }, []);

  return (
    <aside className="fixed left-0 top-0 hidden h-screen w-64 flex-col border-r border-[var(--color-surface-strong)] bg-[var(--color-surface-soft)] py-4 md:flex">
      {/* Logo */}
      <div className="mb-4 flex items-center gap-3 border-b border-[var(--color-surface-strong)] px-6 pb-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary)] text-[var(--color-secondary-light)]">
          <Landmark size={20} />
        </div>
        <div>
          <p className="font-display text-base font-bold text-[var(--color-primary)]">BCX Finance</p>
          <p className="text-xs text-[var(--color-on-surface-soft)]">Portail Marchand</p>
        </div>
      </div>

      {/* Liens */}
      <nav className="scrollbar-thin flex-1 space-y-4 overflow-y-auto px-3">
        {SIDE_SECTIONS.map(section => (
          <div key={section.titre}>
            <p className="mb-1 px-3 text-[10px] font-bold uppercase tracking-wider text-[var(--color-outline)]">
              {section.titre}
            </p>
            <div className="space-y-0.5">
              {section.items.map(item => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                if (item.accent) {
                  return (
                    <Link key={item.href} href={item.href}
                      className="my-1 flex items-center gap-3 rounded-[var(--radius-button)] bg-[var(--color-secondary)] px-4 py-2.5 text-sm font-bold text-[var(--color-primary)] shadow-sm">
                      <Icon size={18} /><span>{item.label}</span>
                    </Link>
                  );
                }
                return (
                  <Link key={item.href} href={item.href}
                    className={`flex items-center justify-between rounded-[var(--radius-button)] px-4 py-2.5 text-sm font-medium transition-all ${isActive ? "bg-[var(--color-primary)]/10 font-bold text-[var(--color-primary)]" : "text-[var(--color-on-surface-soft)] hover:bg-[var(--color-surface-strong)]"}`}>
                    <div className="flex items-center gap-3"><Icon size={18} /><span>{item.label}</span></div>
                    {item.badge && nbAlertes > 0 && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--color-danger)] text-[10px] font-bold text-white">{nbAlertes}</span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Pied */}
      <div className="space-y-0.5 border-t border-[var(--color-surface-strong)] px-3 pt-3">
        <Link href="#" className="flex items-center gap-3 rounded-[var(--radius-button)] px-4 py-2.5 text-sm font-medium text-[var(--color-on-surface-soft)] hover:bg-[var(--color-surface-strong)]">
          <Settings size={18} /><span>Paramètres</span>
        </Link>
        <Link href="#" className="flex items-center gap-3 rounded-[var(--radius-button)] px-4 py-2.5 text-sm font-medium text-[var(--color-on-surface-soft)] hover:bg-[var(--color-surface-strong)]">
          <LogOut size={18} /><span>Déconnexion</span>
        </Link>
      </div>
    </aside>
  );
}
