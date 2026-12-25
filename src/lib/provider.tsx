"use client";

import * as React from "react";
import { LinkProvider, type LinkComponent } from "./link";
import { LocaleProvider, type Locale, type Messages } from "./messages";
import { ThemeProvider, type ThemeProviderProps } from "./theme";

export interface YetricProviderProps extends ThemeProviderProps {
  /** Language of the library's own texts. Defaults to "en". */
  locale?: Locale;
  messages?: Partial<Messages>;
  /**
   * The router's link component, such as next/link. It must take `href`. In Next.js, render
   * YetricProvider from a file with "use client", since next/link cannot be passed from the server.
   */
  link?: LinkComponent;
}

/** Everything an app sets once: theme, language and router links. Wrap the whole app in it. */
export function YetricProvider({
  locale,
  messages,
  link = "a",
  children,
  ...theme
}: YetricProviderProps) {
  return (
    <ThemeProvider {...theme}>
      <LocaleProvider locale={locale} messages={messages}>
        <LinkProvider component={link}>{children}</LinkProvider>
      </LocaleProvider>
    </ThemeProvider>
  );
}
