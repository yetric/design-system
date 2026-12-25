"use client";

import * as React from "react";
import { readChoice, subscribeToChoices, writeChoice } from "./stored-choice";
import { themeConfigCss, type ThemeConfig } from "./theme";

/** Another set of colors, fonts and corners for the same brand. */
export interface Look extends ThemeConfig {
  /** Shown in `LookSwitcher`, and used to remember the choice. */
  name: string;
}

/** What makes an app look like itself. Keep it in one file, and give it to `YetricProvider`. */
export interface Brand extends ThemeConfig {
  /** Name of the product. */
  name: string;
  /** Shown in the header of `AppShell` instead of the name. Give an image an `alt` text. */
  logo?: React.ReactNode;
  /**
   * Looks to choose between with `LookSwitcher`. The first is the default. What a look leaves out
   * comes from the brand.
   */
  looks?: Look[];
}

const STORAGE_KEY = "yetric-ui-look";
const NO_LOOKS: Look[] = [];

interface BrandContextValue {
  brand?: Brand;
  looks: Look[];
  look?: Look;
  setLook: (name: string) => void;
}

const BrandContext = React.createContext<BrandContextValue>({ looks: NO_LOOKS, setLook() {} });
const setLook = (name: string) => writeChoice(STORAGE_KEY, name);

/** Every look is in the page's CSS, so ThemeScript can pick the stored one before the first paint. */
function looksCss({ looks = NO_LOOKS, ...brand }: Brand): string {
  return looks
    .map((look, index) => {
      const own = `[data-look=${JSON.stringify(look.name)}]`;
      const scopes = index === 0 ? [":not([data-look])", own] : [own];
      return scopes.map((scope) => themeConfigCss({ ...brand, ...look }, scope)).join("");
    })
    .join("");
}

export function BrandProvider({
  brand,
  nonce,
  children,
}: {
  brand?: Brand;
  nonce?: string;
  children: React.ReactNode;
}) {
  const looks = brand?.looks ?? NO_LOOKS;
  const stored = React.useSyncExternalStore(
    subscribeToChoices,
    () => readChoice(STORAGE_KEY),
    () => undefined
  );
  const look = looks.find(({ name }) => name === stored) ?? looks[0];

  React.useEffect(() => {
    if (looks.length === 0) return;
    // Read again: during hydration the rendered value is still the server's.
    const choice = readChoice(STORAGE_KEY);
    const current = looks.find(({ name }) => name === choice) ?? looks[0];
    document.documentElement.dataset.look = current.name;
  }, [looks, look]);

  const value = React.useMemo(() => ({ brand, looks, look, setLook }), [brand, looks, look]);
  return (
    <BrandContext.Provider value={value}>
      {brand && looks.length > 0 && (
        <style nonce={nonce} dangerouslySetInnerHTML={{ __html: looksCss(brand) }} />
      )}
      {children}
    </BrandContext.Provider>
  );
}

/** The app's brand, or undefined when `YetricProvider` has none. */
export const useBrand = () => React.useContext(BrandContext).brand;

/** The brand's looks, the current one, and a function to change it by name. */
export function useLook() {
  const { looks, look, setLook } = React.useContext(BrandContext);
  return { looks, look, setLook };
}
