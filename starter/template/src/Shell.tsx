import { House, List } from "lucide-react";
import { useLocation } from "wouter";
import { AppShell, LookSwitcher, ThemeToggle } from "@yetric/ui";
import { brand } from "./brand";

const pages = [
  { label: "Start", href: "/", icon: <House size={18} /> },
  { label: "Ordrar", href: "/ordrar", icon: <List size={18} /> },
];

/** Header, menu and footer around every page. */
export function Shell({ children }: { children: React.ReactNode }) {
  const [pathname] = useLocation();
  return (
    <AppShell
      nav={pages.map((page) => ({ ...page, active: page.href === pathname }))}
      mobileNav="tabs"
      size="full"
      actions={
        <>
          <LookSwitcher />
          <ThemeToggle />
        </>
      }
      footer={brand.name}
    >
      {children}
    </AppShell>
  );
}
