"use client";

import * as React from "react";
import { ConfirmProvider } from "../components/confirm-dialog/confirm";
import { BrandProvider, type Brand } from "./brand";
import { LinkProvider, type LinkComponent } from "./link";
import { LocaleProvider, type Locale, type Messages } from "./messages";
import { ThemeProvider, type ThemeProviderProps } from "./theme";

export interface YetricProviderProps extends ThemeProviderProps {
  /** The app's name, logo, colors, fonts and shape. */
  brand?: Brand;
  /** Language of the library's own texts. Defaults to "en". */
  locale?: Locale;
  messages?: Partial<Messages>;
  /**
   * The router's link component, such as next/link. It must take `href`. In Next.js, render
   * YetricProvider from a file with "use client", since next/link cannot be passed from the server.
   */
  link?: LinkComponent;
}

/** Everything an app sets once: brand, theme, language and router links. Wrap the whole app in it. */
export function YetricProvider({
  brand,
  locale,
  messages,
  link = "a",
  children,
  ...theme
}: YetricProviderProps) {
  return (
    <ThemeProvider {...theme} config={brand?.looks ? theme.config : { ...brand, ...theme.config }}>
      <BrandProvider brand={brand} nonce={theme.nonce}>
        <LocaleProvider locale={locale} messages={messages}>
          <LinkProvider component={link}>
            <ConfirmProvider>{children}</ConfirmProvider>
          </LinkProvider>
        </LocaleProvider>
      </BrandProvider>
    </ThemeProvider>
  );
}
