import { lazy, Suspense } from "react";
import { Route, Switch, useLocation } from "wouter";
import { Skeleton } from "@yetric/ui";
import { ErrorBoundary } from "./ErrorBoundary";
import { NotFound } from "./pages/NotFound";
import { Start } from "./pages/Start";
import { Shell } from "./Shell";

// Loaded when someone opens the page, so the start page stays small.
const Orders = lazy(() => import("./pages/Orders"));
const NewOrder = lazy(() => import("./pages/NewOrder"));
const Statistics = lazy(() => import("./pages/Statistics"));
const Settings = lazy(() => import("./pages/Settings"));

/** The pages and their addresses. */
export function App() {
  const [pathname] = useLocation();
  return (
    <Shell>
      <ErrorBoundary key={pathname}>
        <Suspense fallback={<Skeleton preset="heading" />}>
          <Switch>
            <Route path="/" component={Start} />
            <Route path="/ordrar" component={Orders} />
            <Route path="/ordrar/ny" component={NewOrder} />
            <Route path="/statistik" component={Statistics} />
            <Route path="/installningar" component={Settings} />
            <Route component={NotFound} />
          </Switch>
        </Suspense>
      </ErrorBoundary>
    </Shell>
  );
}
