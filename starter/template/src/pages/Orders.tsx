import { useRef, useState } from "react";
import { Download, Ellipsis, Plus, Printer, SearchX, Trash2 } from "lucide-react";
import { Link, useLocation, useSearchParams } from "wouter";
import {
  Anchor,
  Box,
  Button,
  CopyButton,
  DescriptionList,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  EmptyState,
  Heading,
  IconButton,
  InputField,
  PageHeader,
  PageLayout,
  RadioGroup,
  RadioGroupItem,
  Select,
  SidebarTrigger,
  Stack,
  Table,
  Text,
  Time,
  Timeline,
  TimelineItem,
  toast,
  useConfirm,
  type ColumnDef,
} from "@yetric/ui";
import {
  formatKronor,
  removeOrder,
  setStatus as saveStatus,
  STATUSES,
  useOrders,
  type Order,
  type Status,
} from "../orders";
import { StatusBadge } from "../StatusBadge";
import { useTitle } from "../useTitle";

const events = { Ny: "Ordern kom in", Packas: "Började packas", Skickad: "Skickades" };

// Outside the component, since new cell functions would replace the links and lose keyboard focus.
const columns: ColumnDef<Order>[] = [
  {
    accessorKey: "id",
    header: "Order",
    cell: ({ row }) => <Anchor href={`/ordrar?order=${row.original.id}`}>{row.original.id}</Anchor>,
  },
  { accessorKey: "customer", header: "Kund" },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  },
  {
    accessorKey: "date",
    header: "Datum",
    cell: ({ row }) => <Time value={row.original.date} />,
  },
  {
    accessorKey: "total",
    header: "Summa",
    meta: { align: "end" },
    cell: ({ row }) => formatKronor(row.original.total),
  },
];

function downloadOrders(orders: Order[]) {
  const quote = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;
  const rows = [
    ["Order", "Kund", "Status", "Datum", "Summa"],
    ...orders.map((order) => [order.id, order.customer, order.status, order.date, order.total]),
  ];
  // Excel needs the first character to read å, ä and ö, and expects semicolons in Sweden.
  const csv = "\uFEFF" + rows.map((row) => row.map(quote).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  Object.assign(document.createElement("a"), { href: url, download: "ordrar.csv" }).click();
  URL.revokeObjectURL(url);
}

export default function Orders() {
  useTitle("Ordrar");
  const orders = useOrders();
  const [, navigate] = useLocation();
  const [params] = useSearchParams();
  const searchField = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("alla");

  const selected = orders.find((order) => order.id === params.get("order"));
  const query = search.trim().toLowerCase();
  const visible = orders.filter(
    (order) =>
      (status === "alla" || order.status === status) &&
      `${order.id} ${order.customer}`.toLowerCase().includes(query)
  );

  const hits = `${visible.length} av ${orders.length} ordrar`;

  return (
    <PageLayout
      sidebarLabel="Filter"
      sidebar={
        <Stack gap="xs">
          <Text id="status" size="body-sm" weight="semibold">
            Status
          </Text>
          <RadioGroup aria-labelledby="status" value={status} onValueChange={setStatus}>
            <RadioGroupItem value="alla" label="Alla" />
            {STATUSES.map((value) => (
              <RadioGroupItem key={value} value={value} label={value} />
            ))}
          </RadioGroup>
          {/* On a phone the filters cover the page, and the number of hits on it. */}
          <Box display={{ base: "block", lg: "hidden" }}>
            <Text role="status" size="body-sm" color="muted">
              {hits}
            </Text>
          </Box>
        </Stack>
      }
      aside={selected && <OrderDetails order={selected} onRemoved={() => navigate("/ordrar")} />}
      asideLabel={selected && `Order ${selected.id}`}
      onAsideClose={() => navigate("/ordrar")}
    >
      <Stack gap="lg">
        <PageHeader
          title="Ordrar"
          actions={
            <Stack direction="row" gap="xs">
              <Button asChild leftIcon={<Plus size={16} />}>
                <Link href="/ordrar/ny">Ny order</Link>
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <IconButton aria-label="Fler val" variant="outline">
                    <Ellipsis size={18} />
                  </IconButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onSelect={() => downloadOrders(visible)}>
                    <Download size={16} /> Ladda ner som CSV
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => window.print()}>
                    <Printer size={16} /> Skriv ut
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </Stack>
          }
        />
        <Stack gap="sm">
          <Stack direction="row" align="end" gap="sm" wrap="wrap">
            <InputField
              ref={searchField}
              type="search"
              label="Sök"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <SidebarTrigger />
            <Text role="status" size="body-sm" color="muted" ml={{ sm: "auto" }}>
              {hits}
            </Text>
          </Stack>
          <Table
            aria-label="Ordrar"
            data={visible}
            columns={columns}
            getRowId={(order) => order.id}
            columnMenu={false}
            narrow="cards"
            pageSize={25}
            emptyState={
              <EmptyState
                icon={SearchX}
                title="Inga ordrar matchar"
                action={{
                  label: "Rensa filter",
                  variant: "outline",
                  onClick: () => {
                    setSearch("");
                    setStatus("alla");
                    // The button goes away with the empty table, and would take the focus with it.
                    searchField.current?.focus();
                  },
                }}
              />
            }
          />
        </Stack>
      </Stack>
    </PageLayout>
  );
}

function OrderDetails({ order, onRemoved }: { order: Order; onRemoved: () => void }) {
  const confirm = useConfirm();

  async function remove() {
    const isSure = await confirm({
      title: `Ta bort order ${order.id}?`,
      description: "Det går inte att ångra.",
      confirmLabel: "Ta bort",
      variant: "destructive",
    });
    if (!isSure) return;
    await removeOrder(order.id);
    onRemoved();
    toast.success(`Order ${order.id} är borttagen`);
  }

  return (
    <Stack gap="lg">
      <Select
        label="Status"
        value={order.status}
        onValueChange={async (status) => {
          await saveStatus(order.id, status as Status);
          toast.success(`Order ${order.id} har status ${status}`);
        }}
        options={STATUSES.map((value) => ({ value, label: value }))}
      />
      <DescriptionList
        items={[
          {
            label: "Order",
            value: (
              <Stack direction="row" align="center" gap="2xs">
                {order.id}
                <CopyButton value={order.id} size="xs" />
              </Stack>
            ),
          },
          { label: "Kund", value: order.customer },
          { label: "Summa", value: formatKronor(order.total) },
          { label: "Anteckning", value: order.note },
        ]}
      />
      <Stack gap="sm">
        <Heading as="h3" size="h5">
          Händelser
        </Heading>
        <Timeline>
          {STATUSES.slice(0, STATUSES.indexOf(order.status) + 1).map((status, index) => (
            <TimelineItem
              key={status}
              title={events[status]}
              time={index === 0 ? <Time value={order.date} /> : undefined}
              last={status === order.status}
            />
          ))}
        </Timeline>
      </Stack>
      <Button variant="outline" leftIcon={<Trash2 size={16} />} onClick={remove}>
        Ta bort ordern
      </Button>
    </Stack>
  );
}
