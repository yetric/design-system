import type { ChatMessage } from "@yetric/ui/ai";
import { formatKronor, getOrders, STATUSES, type Order } from "./orders";

export const suggestions = [
  "Vilka ordrar väntar?",
  "Vilken order är störst?",
  "Hur går försäljningen?",
];

/**
 * Prepared answers based on the orders, so the demo works without a server.
 *
 * To use a real model, call your own server here and `yield` the text as it arrives. Keep the API key
 * on the server: everything in this app can be read by anyone who opens it.
 */
export async function* ask(messages: ChatMessage[]): AsyncGenerator<string> {
  const question = messages.at(-1)?.content ?? "";
  await wait(500);
  for (const word of answer(question.toLowerCase(), await getOrders()).split(/(?<=\s)/)) {
    yield word;
    await wait(35);
  }
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const describe = (order: Order) =>
  `${order.id}: ${order.customer}, ${formatKronor(order.total)} (${order.status.toLowerCase()})`;

/** The chat shows Markdown, so this becomes a table with links to the orders. */
const list = (orders: Order[]) =>
  [
    "",
    "| Order | Kund | Summa |",
    "|---|---|---|",
    ...orders.map(
      ({ id, customer, total }) =>
        `| [${id}](/ordrar?order=${id}) | ${customer} | ${formatKronor(total)} |`
    ),
  ].join("\n");

function answer(question: string, orders: Order[]): string {
  if (orders.length === 0) return "Det finns inga ordrar just nu.";

  const byNumber = orders.find((order) => question.includes(order.id));
  if (byNumber) return `Här är ordern:\n${describe(byNumber)}`;

  const customer = orders.find((order) =>
    question.includes(order.customer.toLowerCase())
  )?.customer;
  if (customer) {
    return `Ordrar från ${customer}:\n${list(orders.filter((order) => order.customer === customer))}`;
  }

  if (/vänta|nya|packa/.test(question)) {
    const waiting = orders.filter((order) => order.status !== "Skickad");
    if (waiting.length === 0) return "Inga ordrar väntar. Allt är skickat.";
    return `${waiting.length} av ${orders.length} ordrar är inte skickade än:\n${list(waiting)}`;
  }

  if (/störst|högst|dyrast/.test(question)) {
    const biggest = orders.reduce((a, b) => (b.total > a.total ? b : a));
    return `Den största är ${describe(biggest)}.`;
  }

  if (/försälj|sål|summa|total|går/.test(question)) {
    const sum = orders.reduce((total, order) => total + order.total, 0);
    const counts = STATUSES.map(
      (status) =>
        `${status.toLowerCase()} ${orders.filter((order) => order.status === status).length}`
    );
    return `${orders.length} ordrar för ${formatKronor(sum)}. Status: ${counts.join(", ")}.`;
  }

  return "Det här är en demo, så jag kan bara svara om ordrarna. Fråga om vad som väntar, den största ordern, en kund eller ett ordernummer.";
}
