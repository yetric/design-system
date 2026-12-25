import { useLocation } from "wouter";
import { AppShell, Toaster } from "@yetric/ui";
import { brand } from "./brand";
import { HeaderActions } from "./HeaderActions";
import { pages } from "./pages";

/** Header, menu and footer around every page. */
export function Shell({ children }: { children: React.ReactNode }) {
  const [pathname] = useLocation();
  return (
    <AppShell
      nav={pages
        .filter((page) => page.menu)
        .map(({ href, label, icon: Icon }) => ({
          href,
          label,
          icon: <Icon size={18} />,
          active: href === "/" ? pathname === "/" : pathname.startsWith(href),
        }))}
      mobileNav="tabs"
      size="full"
      actions={<HeaderActions />}
      footer={brand.name}
    >
      {children}
      <Toaster />
    </AppShell>
  );
}
