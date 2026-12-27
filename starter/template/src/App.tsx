import { Suspense } from "react";
import { Route, Switch, useLocation } from "wouter";
import { Skeleton, usePageChange } from "@yetric/ui";
import { ErrorBoundary } from "./ErrorBoundary";
import { pages } from "./pages";
import { NotFound } from "./pages/NotFound";
import { Shell } from "./Shell";

/** Shows the page for the current address. */
export function App() {
  const [pathname] = useLocation();
  usePageChange(pathname);
  return (
    <Shell>
      <ErrorBoundary key={pathname}>
        <Suspense fallback={<Skeleton preset="heading" />}>
          <Switch>
            {pages.map(({ href, component }) => (
              <Route key={href} path={href} component={component} />
            ))}
            <Route component={NotFound} />
          </Switch>
        </Suspense>
      </ErrorBoundary>
    </Shell>
  );
}
