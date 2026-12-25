import { Anchor, PageHeader } from "@yetric/ui";
import { useTitle } from "../useTitle";

export function NotFound() {
  useTitle("Sidan finns inte");
  return (
    <PageHeader
      title="Sidan finns inte"
      description={
        <>
          Adressen kan vara fel. Gå till <Anchor href="/">startsidan</Anchor>.
        </>
      }
    />
  );
}
