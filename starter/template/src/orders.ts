export const STATUSES = ["Ny", "Packas", "Skickad"] as const;

export interface Order {
  id: string;
  customer: string;
  status: (typeof STATUSES)[number];
  date: string;
  total: number;
}

/** Example data. Replace it with a call to your API: `(await fetch("/api/orders")).json()`. */
async function fetchOrders(): Promise<Order[]> {
  return [
    { id: "1006", customer: "Björk & Co", status: "Ny", date: "2026-12-21", total: 1240 },
    { id: "1005", customer: "Exempel AB", status: "Ny", date: "2026-12-20", total: 560 },
    { id: "1004", customer: "Test & Son", status: "Packas", date: "2026-12-18", total: 12900 },
    { id: "1003", customer: "Exempel AB", status: "Packas", date: "2026-12-17", total: 3400 },
    { id: "1002", customer: "Provbutiken", status: "Skickad", date: "2026-12-12", total: 780 },
    { id: "1001", customer: "Björk & Co", status: "Skickad", date: "2026-12-09", total: 2150 },
  ];
}

let orders: Promise<Order[]> | undefined;

/** Fetched the first time it is needed, then kept until the page is reloaded. */
export const getOrders = () => (orders ??= fetchOrders());

export const formatKronor = (value: number) =>
  value.toLocaleString("sv-SE", { style: "currency", currency: "SEK", maximumFractionDigits: 0 });
