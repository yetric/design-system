import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Link, Router } from "wouter";
import { YetricProvider } from "@yetric/ui";
import "@yetric/ui/styles";
import { App } from "./App";
import { brand } from "./brand";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/* Works in a subfolder too, when built with `vite build --base /folder/`. */}
    <Router base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <YetricProvider brand={brand} locale="sv" link={Link}>
        <App />
      </YetricProvider>
    </Router>
  </StrictMode>
);
