import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArchiveIcon,
  ChartIcon,
  CloseIcon,
  DashboardIcon,
  HelpIcon,
  LogoutIcon,
  PackageIcon,
  SlidersIcon,
  TagIcon,
  TruckIcon,
  UsersIcon,
} from "@/components/icons";
import { Logo } from "@/components/logo";
import { ThemeRow } from "@/components/theme-toggle";

type NavItem = { label: string; icon: ReactNode; href?: string };

// Solo "Productos" y "Categorías" navegan de verdad; el resto es maqueta del producto completo.
const MAIN_NAV: NavItem[] = [
  { label: "Dashboard", icon: <DashboardIcon /> },
  { label: "Productos", icon: <PackageIcon />, href: "/products" },
  { label: "Categorías", icon: <TagIcon />, href: "/categories" },
  { label: "Inventario", icon: <ArchiveIcon /> },
];

const MANAGE_NAV: NavItem[] = [
  { label: "Proveedores", icon: <TruckIcon /> },
  { label: "Reportes", icon: <ChartIcon /> },
  { label: "Usuarios", icon: <UsersIcon /> },
];

const FOOTER_NAV: NavItem[] = [
  { label: "Configuración", icon: <SlidersIcon /> },
  { label: "Ayuda", icon: <HelpIcon /> },
];

const itemBase =
  "flex h-10 w-full items-center gap-3 rounded-[10px] px-3 text-left text-[14px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-nav-strong";
const itemIdle = "font-medium text-nav hover:bg-nav-hover";
const itemActive = "bg-nav-active font-semibold text-nav-strong";

function NavEntry({ item, active, onNavigate }: { item: NavItem; active: boolean; onNavigate: () => void }) {
  const icon = <span className={active ? "text-nav-strong" : "text-nav-muted"}>{item.icon}</span>;
  if (item.href) {
    return (
      <Link
        href={item.href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={`${itemBase} ${active ? itemActive : itemIdle}`}
      >
        {icon}
        {item.label}
      </Link>
    );
  }
  return (
    <button type="button" title="Próximamente" aria-disabled="true" className={`${itemBase} ${itemIdle}`}>
      {icon}
      {item.label}
      <span className="ml-auto rounded-full bg-nav-hover px-2 py-0.5 text-[11px] font-medium text-nav-muted">Pronto</span>
    </button>
  );
}

function NavGroup({
  title,
  items,
  activeHref,
  onNavigate,
}: {
  title?: string;
  items: NavItem[];
  activeHref: string;
  onNavigate: () => void;
}) {
  return (
    <div className="space-y-1">
      {title && <p className="px-3 pb-1 text-[12px] font-semibold text-nav-heading">{title}</p>}
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item.label}>
            <NavEntry item={item} active={item.href === activeHref} onNavigate={onNavigate} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function initialsOf(username: string) {
  return username.split("@")[0]!.slice(0, 2).toUpperCase();
}

type SidebarProps = {
  activeHref: string;
  user: { username: string; role: string } | null;
  onSignOut: () => void;
  /** Cierra el menú en móvil (al navegar o al pulsar la X). */
  onClose: () => void;
};

/** Menú lateral: texto claro directamente sobre el marco navy, sin caja ni borde. */
export function Sidebar({ activeHref, user, onSignOut, onClose }: SidebarProps) {
  return (
    <div className="flex h-full flex-col py-3">
      <div className="flex h-[68px] shrink-0 items-center justify-between px-7">
        <Logo variant="light" />
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar menú"
          className="flex size-10 items-center justify-center rounded-[10px] text-nav hover:bg-nav-hover lg:hidden"
        >
          <CloseIcon />
        </button>
      </div>

      <nav aria-label="Secciones" className="flex-1 space-y-6 overflow-y-auto px-4 py-3">
        <NavGroup items={MAIN_NAV} activeHref={activeHref} onNavigate={onClose} />
        <NavGroup title="Gestión" items={MANAGE_NAV} activeHref={activeHref} onNavigate={onClose} />
      </nav>

      <div className="mx-4 space-y-3 border-t border-nav-border pb-1 pt-3">
        <div className="space-y-1">
          <NavGroup items={FOOTER_NAV} activeHref={activeHref} onNavigate={onClose} />
          <ThemeRow />
        </div>
        {user && (
          <div className="flex items-center gap-3 rounded-[12px] bg-nav-hover p-3">
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-avatar text-[12px] font-semibold text-avatar-fg"
            >
              {initialsOf(user.username)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-medium text-nav-strong" title={user.username}>
                {user.username}
              </p>
              <p className="text-[12px] capitalize text-nav-heading">{user.role}</p>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
              className="flex size-8 shrink-0 items-center justify-center rounded-[8px] text-nav hover:bg-nav-hover hover:text-nav-strong"
            >
              <LogoutIcon className="size-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
