import { Search } from "lucide-react";
import { CommandPalette, IconButton } from "@yetric/ui";
import { pages } from "./pages";

/** Goes to a page by name. Also opens with Ctrl+K, or Cmd+K on a Mac. */
export function PageSearch() {
  return (
    <CommandPalette
      trigger={
        <IconButton aria-label="Sök" variant="ghost">
          <Search size={18} />
        </IconButton>
      }
      items={pages.map(({ href, label, icon }) => ({
        id: href,
        label,
        icon,
        href,
      }))}
    />
  );
}
