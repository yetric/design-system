import { ChartColumn, House, List, Plus, Search, Settings } from "lucide-react";
import { useLocation } from "wouter";
import {
  AppShell,
  CommandPalette,
  IconButton,
  LookSwitcher,
  ThemeToggle,
  Toaster,
} from "@yetric/ui";
import { brand } from "./brand";

const pages = [
  { label: "Översikt", href: "/", icon: House },
  { label: "Ordrar", href: "/ordrar", icon: List },
  { label: "Statistik", href: "/statistik", icon: ChartColumn },
  { label: "Inställningar", href: "/installningar", icon: Settings },
];

/** Header, menu and footer around every page. */
export function Shell({ children }: { children: React.ReactNode }) {
  const [pathname, navigate] = useLocation();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  return (
    <AppShell
      nav={pages.map(({ icon: Icon, ...page }) => ({
        ...page,
        icon: <Icon size={18} />,
        active: isActive(page.href),
      }))}
      mobileNav="tabs"
      size="full"
      actions={
        <>
          {/* Also opens with Ctrl+K, or Cmd+K on a Mac. */}
          <CommandPalette
            trigger={
              <IconButton aria-label="Sök" variant="ghost">
                <Search size={18} />
              </IconButton>
            }
            items={[...pages, { label: "Ny order", href: "/ordrar/ny", icon: Plus }].map(
              ({ label, href, icon }) => ({
                id: href,
                label,
                icon,
                onSelect: () => navigate(href),
              })
            )}
          />
          <LookSwitcher />
          <ThemeToggle />
        </>
      }
      footer={brand.name}
    >
      {children}
      <Toaster />
    </AppShell>
  );
}
