import { use, useState } from "react";
import { useLocation, useSearchParams } from "wouter";
import {
  Anchor,
  Badge,
  Button,
  InputField,
  PageHeader,
  PageLayout,
  RadioGroup,
  RadioGroupItem,
  SidebarTrigger,
  Stack,
  Table,
  Text,
  type ColumnDef,
} from "@yetric/ui";
import { formatKronor, getOrders, STATUSES, type Order } from "../orders";
import { useTitle } from "../useTitle";

const statusVariant = { Ny: "info", Packas: "warning", Skickad: "success" } as const;

function Status({ status }: { status: Order["status"] }) {
  return (
    <Badge variant={statusVariant[status]} appearance="soft">
      {status}
    </Badge>
  );
}

// Outside the component, since new cell functions would replace the links and lose keyboard focus.
const columns: ColumnDef<Order>[] = [
  {
    accessorKey: "id",
    header: "Order",
    cell: ({ row }) => <Anchor href={`?order=${row.original.id}`}>{row.original.id}</Anchor>,
  },
  { accessorKey: "customer", header: "Kund" },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <Status status={row.original.status} />,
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

export default function Orders() {
  useTitle("Ordrar");
  const orders = use(getOrders());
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
      aside={selected && <OrderDetails order={selected} />}
      asideLabel={selected && `Order ${selected.id}`}
      onAsideClose={() => navigate("/ordrar")}
    >
      <Stack gap="lg">
        <PageHeader title="Ordrar" />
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
              <Stack align="center" gap="xs">
                Inga ordrar matchar.
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSearch("");
                    setStatus("alla");
                  }}
                >
                  Rensa filter
                </Button>
              </Stack>
            }
          />
        </Stack>
      </Stack>
    </PageLayout>
  );
}

function OrderDetails({ order }: { order: Order }) {
  return (
    <Stack gap="sm" align="start">
      <Status status={order.status} />
      <Text>Kund: {order.customer}</Text>
      <Text>Datum: {order.date}</Text>
      <Text>Summa: {formatKronor(order.total)}</Text>
    </Stack>
  );
}
