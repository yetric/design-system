import { Grid, LinkCard, PageHeader, Stack, Text } from "@yetric/ui";
import { brand } from "../brand";
import { useTitle } from "../useTitle";

export function Start() {
  useTitle();
  return (
    <Stack gap="lg">
      <PageHeader title={brand.name} description="Välkommen. Byt ut den här sidan mot din egen." />
      <Grid minItemWidth="17rem" gap="sm">
        <LinkCard href="/ordrar" title="Ordrar" level={2}>
          <Text size="body-sm" color="muted" mt="2xs">
            En lista med sökning, filter och detaljer
          </Text>
        </LinkCard>
      </Grid>
    </Stack>
  );
}
