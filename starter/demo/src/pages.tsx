import { lazy } from "react";
import { ChartColumn, House, List, Plus, Settings } from "lucide-react";
import { Start } from "./pages/Start";

/** Every page. Those with `menu` are in the menu, and all of them are in the search. */
export const pages = [
  { href: "/", label: "Översikt", icon: House, menu: true, component: Start },
  // `lazy` loads a page when someone opens it, so the start page stays small.
  {
    href: "/ordrar",
    label: "Ordrar",
    icon: List,
    menu: true,
    component: lazy(() => import("./pages/Orders")),
  },
  {
    href: "/ordrar/ny",
    label: "Ny order",
    icon: Plus,
    component: lazy(() => import("./pages/NewOrder")),
  },
  {
    href: "/statistik",
    label: "Statistik",
    icon: ChartColumn,
    menu: true,
    component: lazy(() => import("./pages/Statistics")),
  },
  {
    href: "/installningar",
    label: "Inställningar",
    icon: Settings,
    menu: true,
    component: lazy(() => import("./pages/Settings")),
  },
];
