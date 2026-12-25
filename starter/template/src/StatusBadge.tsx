import { Badge } from "@yetric/ui";
import type { Status } from "./orders";

const variant = { Ny: "info", Packas: "warning", Skickad: "success" } as const;

export function StatusBadge({ status }: { status: Status }) {
  return (
    <Badge variant={variant[status]} appearance="soft">
      {status}
    </Badge>
  );
}
