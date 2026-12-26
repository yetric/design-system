import { useState } from "react";
import { useLocation } from "wouter";
import {
  Box,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Combobox,
  DatePicker,
  NumberInput,
  PageHeader,
  Paper,
  Stack,
  Textarea,
  toast,
} from "@yetric/ui";
import { addOrder } from "../orders";
import { useTitle } from "../useTitle";

const customers = ["Björk & Co", "Exempel AB", "Provbutiken", "Test & Son"];

export default function NewOrder() {
  useTitle("Ny order");
  const [, navigate] = useLocation();
  const [customer, setCustomer] = useState<string | null>(null);
  const [date, setDate] = useState<Date | undefined>(() => new Date());
  const [total, setTotal] = useState<number>();
  const [note, setNote] = useState("");
  // Errors show after the first try, and go away as soon as the field is right.
  const [tried, setTried] = useState(false);
  const [saving, setSaving] = useState(false);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!customer || !date || !total) {
      setTried(true);
      const form = event.currentTarget;
      // After the errors are on the page.
      requestAnimationFrame(() =>
        form.querySelector<HTMLElement>('[aria-invalid="true"], [data-error]')?.focus()
      );
      return;
    }
    setSaving(true);
    try {
      const id = await addOrder({
        customer,
        date: date.toLocaleDateString("sv-SE"),
        total,
        note: note.trim() || undefined,
      });
      toast.success(`Order ${id} är skapad`);
      navigate("/ordrar");
    } catch {
      toast.error("Ordern kunde inte sparas. Försök igen.");
      setSaving(false);
    }
  }

  return (
    <Stack gap="lg">
      <PageHeader
        title="Ny order"
        breadcrumbs={
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="/ordrar">Ordrar</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Ny order</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        }
      />
      <Box maxWidth="36rem">
        <Paper p="lg">
          <form onSubmit={save} noValidate>
            <Stack gap="md">
              <Combobox
                label="Kund"
                placeholder="Sök kund"
                required
                value={customer}
                onChange={setCustomer}
                options={customers.map((name) => ({ value: name, label: name }))}
                error={tried && !customer && "Välj en kund"}
              />
              <DatePicker
                label="Datum"
                required
                value={date}
                onChange={setDate}
                error={tried && !date && "Välj ett datum"}
              />
              <NumberInput
                label="Summa i kronor"
                required
                min={0}
                step={10}
                value={total}
                onChange={setTotal}
                error={tried && !total && "Skriv en summa över 0"}
              />
              <Textarea
                label="Anteckning"
                helpText="Syns bara för er"
                value={note}
                onChange={(event) => setNote(event.target.value)}
              />
              <Stack direction="row" gap="sm">
                <Button type="submit" isLoading={saving}>
                  Skapa order
                </Button>
                <Button type="button" variant="ghost" onClick={() => navigate("/ordrar")}>
                  Avbryt
                </Button>
              </Stack>
            </Stack>
          </form>
        </Paper>
      </Box>
    </Stack>
  );
}
