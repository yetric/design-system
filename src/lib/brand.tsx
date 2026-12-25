"use client";

import * as React from "react";
import type { ThemeConfig } from "./theme";

/** What makes an app look like itself. Keep it in one file, and give it to `YetricProvider`. */
export interface Brand extends ThemeConfig {
  /** Name of the product. */
  name: string;
  /** Shown in the header of `AppShell` instead of the name. Give an image an `alt` text. */
  logo?: React.ReactNode;
}

const BrandContext = React.createContext<Brand | undefined>(undefined);
export const BrandProvider = BrandContext.Provider;

/** The app's brand, or undefined when `YetricProvider` has none. */
export const useBrand = () => React.useContext(BrandContext);
