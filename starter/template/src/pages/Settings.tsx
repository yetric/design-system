import { useState } from "react";
import {
  Avatar,
  Box,
  Button,
  InputField,
  PageHeader,
  Paper,
  SegmentedControl,
  Stack,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  toast,
  useTheme,
  type Theme,
} from "@yetric/ui";
import { useTitle } from "../useTitle";

export default function Settings() {
  useTitle("Inställningar");
  return (
    <Stack gap="lg">
      <PageHeader title="Inställningar" />
      <Box maxWidth="36rem">
        <Tabs defaultValue="profil">
          <TabsList>
            <TabsTrigger value="profil">Profil</TabsTrigger>
            <TabsTrigger value="utseende">Utseende</TabsTrigger>
            <TabsTrigger value="utskick">Utskick</TabsTrigger>
          </TabsList>
          <TabsContent value="profil">
            <Profile />
          </TabsContent>
          <TabsContent value="utseende">
            <Appearance />
          </TabsContent>
          <TabsContent value="utskick">
            <Notifications />
          </TabsContent>
        </Tabs>
      </Box>
    </Stack>
  );
}

function Profile() {
  const [name, setName] = useState("Kim Exempel");
  return (
    <Paper p="lg">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          // Send it to your API here.
          toast.success("Profilen är sparad");
        }}
      >
        <Stack gap="md" align="start">
          <Avatar alt={name} size="xl" />
          <InputField
            label="Namn"
            autoComplete="name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <InputField
            label="E-post"
            type="email"
            autoComplete="email"
            required
            defaultValue="kim@example.com"
          />
          <Button type="submit">Spara</Button>
        </Stack>
      </form>
    </Paper>
  );
}

function Appearance() {
  const { theme, setTheme } = useTheme();
  return (
    <Paper p="lg">
      <Stack gap="sm" align="start">
        <Text weight="semibold">Ljust eller mörkt</Text>
        <SegmentedControl
          aria-label="Ljust eller mörkt"
          value={theme}
          onChange={(value) => setTheme(value as Theme)}
          options={[
            { value: "system", label: "Som enheten" },
            { value: "light", label: "Ljust" },
            { value: "dark", label: "Mörkt" },
          ]}
        />
      </Stack>
    </Paper>
  );
}

function Notifications() {
  return (
    <Paper p="lg">
      <Stack gap="md">
        <Switch label="Mejl när en ny order kommer in" defaultChecked />
        <Switch label="Mejl när en order är skickad" />
        <Switch label="Sammanfattning varje måndag" defaultChecked />
      </Stack>
    </Paper>
  );
}
