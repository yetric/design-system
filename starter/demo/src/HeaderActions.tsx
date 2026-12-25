import { LookSwitcher, ThemeToggle } from "@yetric/ui";
import { AssistantButton } from "./AssistantButton";
import { PageSearch } from "./PageSearch";

/** The buttons at the end of the header. */
export function HeaderActions() {
  return (
    <>
      <PageSearch />
      <AssistantButton />
      <LookSwitcher />
      <ThemeToggle />
    </>
  );
}
