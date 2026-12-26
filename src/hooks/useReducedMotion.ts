"use client";

import { useMediaQuery } from "./useMediaQuery";

/** Whether the person has asked their device for less movement. Use it before animating with code. */
export const useReducedMotion = () => useMediaQuery("(prefers-reduced-motion: reduce)");
