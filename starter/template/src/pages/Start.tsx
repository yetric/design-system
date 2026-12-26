import { Plus } from "lucide-react";
import {
  Alert,
  Anchor,
  Avatar,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Grid,
  PageHeader,
  RingProgress,
  Stack,
  StatCard,
  Text,
} from "@yetric/ui";
import { Link } from "wouter";
import { formatKronor, useOrders } from "../orders";
import { StatusBadge } from "../StatusBadge";
import { useTitle } from "../useTitle";

const GOAL = 50_000;

export function Start() {
  useTitle();
  const orders = useOrders();
  const waiting = orders.filter((order) => order.status === "Ny").length;
  const sales = orders.reduce((sum, order) => sum + order.total, 0);
  const percent = Math.min(100, Math.round((sales / GOAL) * 100));

  return (
    <Stack gap="lg">
      <PageHeader
        title="Översikt"
        description="Läget just nu"
        actions={
          <Button asChild leftIcon={<Plus size={16} />}>
            <Link href="/ordrar/ny">Ny order</Link>
          </Button>
        }
      />
      {waiting > 0 && (
        <Alert variant="info" title={waiting === 1 ? "1 ny order" : `${waiting} nya ordrar`}>
          Väntar på att packas. <Anchor href="/ordrar">Visa ordrar</Anchor>
        </Alert>
      )}
      <Grid cols={{ base: 1, sm: 3 }} gap="sm">
        <StatCard label="Ordrar" value={orders.length} note={`${waiting} nya`} />
        <StatCard label="Försäljning" value={formatKronor(sales)} note="Den här månaden" />
        <StatCard
          label="Snittorder"
          value={orders.length > 0 ? formatKronor(sales / orders.length) : "–"}
          note="Per order"
        />
      </Grid>
      <Grid cols={{ base: 1, lg: 2 }} gap="sm">
        <Card>
          <CardHeader>
            <CardTitle as="h2">Senaste ordrar</CardTitle>
          </CardHeader>
          <CardContent>
            <Stack gap="md">
              {orders.slice(0, 4).map((order) => (
                <Stack key={order.id} direction="row" align="center" gap="sm">
                  <Avatar alt={order.customer} size="sm" />
                  <Stack gap="none" grow>
                    <Anchor href={`/ordrar?order=${order.id}`}>{order.customer}</Anchor>
                    <Text size="body-sm" color="muted">
                      {formatKronor(order.total)}
                    </Text>
                  </Stack>
                  <StatusBadge status={order.status} />
                </Stack>
              ))}
            </Stack>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle as="h2">Månadens mål</CardTitle>
          </CardHeader>
          <CardContent>
            <Stack direction="row" align="center" gap="lg">
              <RingProgress size="xl" value={percent} aria-labelledby="goal">
                {percent} %
              </RingProgress>
              <Stack gap="none">
                <Text id="goal">
                  {formatKronor(sales)} av {formatKronor(GOAL)}
                </Text>
                <Text size="body-sm" color="muted">
                  {sales < GOAL ? `${formatKronor(GOAL - sales)} kvar` : "Målet är nått"}
                </Text>
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      </Grid>
    </Stack>
  );
}
