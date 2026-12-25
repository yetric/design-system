import { use, useSyncExternalStore } from "react";

export const STATUSES = ["Ny", "Packas", "Skickad"] as const;
export type Status = (typeof STATUSES)[number];

export interface Order {
  id: string;
  customer: string;
  status: Status;
  /** Year, month and day, such as 2026-12-21. */
  date: string;
  total: number;
  note?: string;
}

/** Example data. Replace it with a call to your API: `(await fetch("/api/orders")).json()`. */
async function fetchOrders(): Promise<Order[]> {
  return [
    { id: "1010", customer: "Björk & Co", status: "Ny", date: "2026-12-21", total: 1240 },
    { id: "1009", customer: "Exempel AB", status: "Ny", date: "2026-12-21", total: 560 },
    { id: "1008", customer: "Provbutiken", status: "Ny", date: "2026-12-20", total: 4300 },
    { id: "1007", customer: "Test & Son", status: "Packas", date: "2026-12-18", total: 12900 },
    { id: "1006", customer: "Exempel AB", status: "Packas", date: "2026-12-18", total: 3400 },
    { id: "1005", customer: "Björk & Co", status: "Skickad", date: "2026-12-17", total: 2150 },
    { id: "1004", customer: "Provbutiken", status: "Skickad", date: "2026-12-16", total: 780 },
    { id: "1003", customer: "Test & Son", status: "Skickad", date: "2026-12-16", total: 6200 },
    { id: "1002", customer: "Exempel AB", status: "Skickad", date: "2026-12-15", total: 1890 },
    { id: "1001", customer: "Björk & Co", status: "Skickad", date: "2026-12-15", total: 950 },
  ];
}

let request: Promise<Order[]> | undefined;
let changed: Order[] | undefined;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const loadOrders = () => (request ??= fetchOrders());

/** The orders right now, for code outside pages. */
export const getOrders = async () => changed ?? (await loadOrders());

/** All orders, for pages. They are fetched the first time, and every page sees the changes below. */
export function useOrders(): Order[] {
  const current = useSyncExternalStore(subscribe, () => changed);
  return current ?? use(loadOrders());
}

/** Changes last until the page is reloaded. Send them to your API here. */
async function change(update: (orders: Order[]) => Order[]) {
  changed = update(await getOrders());
  listeners.forEach((listener) => listener());
}

export async function addOrder(order: Omit<Order, "id" | "status">): Promise<string> {
  let id = "";
  await change((orders) => {
    id = String(Math.max(1000, ...orders.map((other) => Number(other.id))) + 1);
    return [{ ...order, id, status: "Ny" }, ...orders];
  });
  return id;
}

export const setStatus = (id: string, status: Status) =>
  change((orders) => orders.map((order) => (order.id === id ? { ...order, status } : order)));

export const removeOrder = (id: string) =>
  change((orders) => orders.filter((order) => order.id !== id));

export const formatKronor = (value: number) =>
  value.toLocaleString("sv-SE", { style: "currency", currency: "SEK", maximumFractionDigits: 0 });
