import { useMemo, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Plus, Trash2, UserPlus } from "lucide-react";

import { Avatar } from "../components/avatar/Avatar";
import { Badge } from "../components/badge/Badge";
import { Button } from "../components/button/Button";
import { EmptyState } from "../components/empty-state/EmptyState";
import { PageHeader } from "../components/page-header/PageHeader";
import { Select } from "../components/select/Select";
import { Stack } from "../components/stack/Stack";
import { Table, type ColumnDef } from "../components/table/Table";
import { FormattedNumber } from "../components/time/Time";

const meta = {
  title: "Patterns/Table with Toolbar",
  tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

interface User {
  id: string;
  name: string;
  role: string;
  status: "active" | "inactive" | "pending";
  orders: number;
}

const allUsers: User[] = [
  { id: "1", name: "Alice Johnson", role: "Admin", status: "active", orders: 1204 },
  { id: "2", name: "Bob Smith", role: "Editor", status: "inactive", orders: 86 },
  { id: "3", name: "Carol Williams", role: "Viewer", status: "active", orders: 312 },
  { id: "4", name: "David Brown", role: "Editor", status: "active", orders: 45 },
  { id: "5", name: "Eva Martinez", role: "Admin", status: "pending", orders: 0 },
  { id: "6", name: "Frank Lee", role: "Viewer", status: "active", orders: 977 },
  { id: "7", name: "Grace Kim", role: "Editor", status: "inactive", orders: 12 },
  { id: "8", name: "Henry Davis", role: "Viewer", status: "active", orders: 154 },
];

const statusVariant = { active: "success", inactive: "secondary", pending: "warning" } as const;

const columns: ColumnDef<User>[] = [
  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => (
      <span className="flex items-center gap-3 font-medium">
        <Avatar size="sm" alt={row.original.name} />
        {row.original.name}
      </span>
    ),
  },
  { accessorKey: "role", header: "Role" },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <Badge variant={statusVariant[row.original.status]} appearance="soft">
        {row.original.status}
      </Badge>
    ),
  },
  {
    accessorKey: "orders",
    header: "Orders",
    meta: { align: "end" },
    cell: ({ row }) => <FormattedNumber value={row.original.orders} />,
  },
];

/** On a phone, or in any narrow place, every row becomes a card. */
export const Default: Story = {
  render: function Render() {
    const [users, setUsers] = useState(allUsers);
    const [role, setRole] = useState("all");
    const visible = useMemo(
      () => users.filter((user) => role === "all" || user.role === role),
      [users, role]
    );
    return (
      <Stack gap="lg" className="mx-auto max-w-4xl">
        <PageHeader
          title="People"
          description="Everyone who can sign in."
          actions={<Button leftIcon={<Plus className="size-4" />}>Add person</Button>}
        />
        <Table
          aria-label="People"
          data={visible}
          columns={columns}
          searchable
          selectable
          narrow="cards"
          pageSize={5}
          getRowId={(user) => user.id}
          getRowLabel={(user) => user.name}
          toolbar={
            <Select
              aria-label="Role"
              size="sm"
              className="w-32"
              value={role}
              onValueChange={setRole}
              options={[
                { value: "all", label: "All roles" },
                { value: "Admin", label: "Admin" },
                { value: "Editor", label: "Editor" },
                { value: "Viewer", label: "Viewer" },
              ]}
            />
          }
          bulkActions={(selected, clear) => (
            <Button
              variant="destructive"
              size="sm"
              leftIcon={<Trash2 className="size-3.5" />}
              onClick={() => {
                setUsers(users.filter((user) => !selected.includes(user)));
                clear();
              }}
            >
              Remove
            </Button>
          )}
          emptyState={<EmptyState icon={UserPlus} title="Nobody here yet" />}
        />
      </Stack>
    );
  },
};
