import { useState } from "react";
import { Download, Ellipsis, Plus, Printer, SearchX, Trash2 } from "lucide-react";
import { Link, useLocation, useSearchParams } from "wouter";
import {
  Anchor,
  Button,
  ConfirmDialog,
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
  Timeline,
  TimelineItem,
  toast,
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
    cell: ({ row }) => (
      <Text as="span" size="body-sm" truncate>
        {row.original.date}
      </Text>
    ),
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
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("alla");

  const selected = orders.find((order) => order.id === params.get("order"));
  const query = search.trim().toLowerCase();
  const visible = orders.filter(
    (order) =>
      (status === "alla" || order.status === status) &&
      `${order.id} ${order.customer}`.toLowerCase().includes(query)
  );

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
              type="search"
              label="Sök"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <SidebarTrigger />
            <Text role="status" size="body-sm" color="muted" ml={{ sm: "auto" }}>
              {visible.length} av {orders.length} ordrar
            </Text>
          </Stack>
          <Table
            aria-label="Ordrar"
            data={visible}
            columns={columns}
            getRowId={(order) => order.id}
            columnMenu={false}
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
      <Stack gap="xs">
        <Text>Kund: {order.customer}</Text>
        <Text>Summa: {formatKronor(order.total)}</Text>
        {order.note && <Text>Anteckning: {order.note}</Text>}
      </Stack>
      <Stack gap="sm">
        <Heading as="h3" size="h5">
          Händelser
        </Heading>
        <Timeline>
          {STATUSES.slice(0, STATUSES.indexOf(order.status) + 1).map((status, index) => (
            <TimelineItem
              key={status}
              title={events[status]}
              time={index === 0 ? order.date : undefined}
              last={status === order.status}
            />
          ))}
        </Timeline>
      </Stack>
      <ConfirmDialog
        trigger={
          <Button variant="outline" leftIcon={<Trash2 size={16} />}>
            Ta bort ordern
          </Button>
        }
        title={`Ta bort order ${order.id}?`}
        description="Det går inte att ångra."
        confirmLabel="Ta bort"
        onConfirm={async () => {
          await removeOrder(order.id);
          onRemoved();
          toast.success(`Order ${order.id} är borttagen`);
        }}
      />
    </Stack>
  );
}
