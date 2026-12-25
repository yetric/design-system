import { enUS, sv } from "react-day-picker/locale";

import { useLocale } from "./messages";

const LOCALES = { en: enUS, sv };

/** Month names, first day of the week and screen reader texts for dates. */
export const useDateLocale = () => LOCALES[useLocale()];
