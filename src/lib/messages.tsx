"use client";

import * as React from "react";

/** Every fixed text in the library. Per-component props still win over these. */
const en = {
  acceptedFormats: (formats: string) => `Accepted formats: ${formats}`,
  addTag: "Add tag…",
  anyFormat: "Any file type accepted",
  avatar: "Avatar",
  chooseLook: "Choose look",
  commandMenu: "Command menu",
  completed: "completed",
  dropFiles: "Drop files here or click to upload",
  pagination: "Pagination",
  progress: "Progress",
  status: { online: "online", away: "away", offline: "offline", busy: "busy" },
  assistant: "Assistant",
  conversation: "Conversation",
  marker: "Marker",
  message: "Message",
  model: "Model",
  selectModel: "Select a model",
  send: "Send",
  suggestions: "Suggestions",
  thinking: "Assistant is thinking",
  you: "You",
  breadcrumb: "Breadcrumb",
  cancel: "Cancel",
  clear: "Clear",
  clearAll: "Clear all",
  close: "Close",
  columns: "Columns",
  confirm: "Confirm",
  decrease: "Decrease",
  dismiss: "Dismiss",
  errorTitle: "Something went wrong",
  filter: "Filter…",
  filters: "Filters",
  increase: "Increase",
  loading: "Loading",
  look: "Look",
  mainNavigation: "Main",
  next: "Next",
  noResults: "No results.",
  openMenu: "Open menu",
  optionAll: "All",
  page: (page: number, total: number) => `Page ${page} of ${total}`,
  pinInput: "Code",
  previous: "Previous",
  remove: (name: string) => `Remove ${name}`,
  retry: "Try again",
  search: "Search…",
  select: "Select…",
  table: "Table",
  selectAllRows: "Select all rows",
  selectRow: (name: string) => `Select ${name}`,
  selected: (count: number) => `${count} selected`,
  skipToContent: "Skip to content",
  toggleTheme: "Switch between light and dark mode",
  color: "Color as hex code",
  commandHint: "Search and press Enter to open.",
  commandSearch: "Search commands…",
  noResultsHint: "Try another word.",
  pickDate: "Pick a date",
  pickDateRange: "Pick a date range",
  rating: "Rating",
  timeline: "Timeline",
  askAnything: "Ask anything…",
  chatEmpty: "Start a conversation",
  chatEmptyHint: "Ask a question or choose a suggestion.",
  textEditor: "Text editor",
};

export type Messages = typeof en;

const sv: Messages = {
  acceptedFormats: (formats) => `Tillåtna format: ${formats}`,
  addTag: "Lägg till tagg…",
  anyFormat: "Alla filtyper går bra",
  avatar: "Profilbild",
  chooseLook: "Välj utseende",
  commandMenu: "Kommandomeny",
  completed: "klart",
  dropFiles: "Släpp filer här eller klicka för att ladda upp",
  pagination: "Sidor",
  progress: "Förlopp",
  status: { online: "online", away: "borta", offline: "offline", busy: "upptagen" },
  assistant: "Assistenten",
  conversation: "Konversation",
  marker: "Markör",
  message: "Meddelande",
  model: "Modell",
  selectModel: "Välj en modell",
  send: "Skicka",
  suggestions: "Förslag",
  thinking: "Assistenten tänker",
  you: "Du",
  breadcrumb: "Brödsmulor",
  cancel: "Avbryt",
  clear: "Rensa",
  clearAll: "Rensa alla",
  close: "Stäng",
  columns: "Kolumner",
  confirm: "Bekräfta",
  decrease: "Minska",
  dismiss: "Stäng",
  errorTitle: "Något gick fel",
  filter: "Filtrera…",
  filters: "Filter",
  increase: "Öka",
  loading: "Laddar",
  look: "Utseende",
  mainNavigation: "Huvudmeny",
  next: "Nästa",
  noResults: "Inga träffar.",
  openMenu: "Öppna menyn",
  optionAll: "Alla",
  page: (page, total) => `Sida ${page} av ${total}`,
  pinInput: "Kod",
  previous: "Föregående",
  remove: (name) => `Ta bort ${name}`,
  retry: "Försök igen",
  search: "Sök…",
  select: "Välj…",
  table: "Tabell",
  selectAllRows: "Markera alla rader",
  selectRow: (name) => `Markera ${name}`,
  selected: (count) => `${count} markerade`,
  skipToContent: "Hoppa till innehållet",
  toggleTheme: "Växla mellan ljust och mörkt läge",
  color: "Färg som hex-kod",
  commandHint: "Sök och tryck Enter för att öppna.",
  commandSearch: "Sök…",
  noResultsHint: "Prova ett annat ord.",
  pickDate: "Välj datum",
  pickDateRange: "Välj period",
  rating: "Betyg",
  timeline: "Tidslinje",
  askAnything: "Fråga vad som helst…",
  chatEmpty: "Starta en konversation",
  chatEmptyHint: "Ställ en fråga eller välj ett förslag.",
  textEditor: "Textredigerare",
};

const MESSAGES = { en, sv };
/** The interface languages the library has texts for. */
export type Locale = keyof typeof MESSAGES;

interface LocaleContextValue {
  locale: Locale;
  messages: Messages;
}

const LocaleContext = React.createContext<LocaleContextValue>({ locale: "en", messages: en });

export interface LocaleProviderProps {
  /** Defaults to "en". */
  locale?: Locale;
  /** Replace single texts. */
  messages?: Partial<Messages>;
  children: React.ReactNode;
}

export function LocaleProvider({ locale = "en", messages, children }: LocaleProviderProps) {
  const value = React.useMemo(
    () => ({ locale, messages: { ...MESSAGES[locale], ...messages } }),
    [locale, messages]
  );
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export const useLocale = () => React.useContext(LocaleContext).locale;
export const useMessages = () => React.useContext(LocaleContext).messages;
