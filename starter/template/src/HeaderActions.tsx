import { LookSwitcher, ThemeToggle } from "@yetric/ui";
import { PageSearch } from "./PageSearch";

/** The buttons at the end of the header. */
export function HeaderActions() {
  return (
    <>
      <PageSearch />
      <LookSwitcher />
      <ThemeToggle />
    </>
  );
}
