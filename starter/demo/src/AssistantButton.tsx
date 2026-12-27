import { Sparkles } from "lucide-react";
import { AIChat, useChat } from "@yetric/ui/ai";
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  IconButton,
} from "@yetric/ui";
import { ask, suggestions } from "./assistant";

/** Opens a chat about the orders. The conversation stays when the drawer is closed. */
export function AssistantButton() {
  const { messages, send, isLoading, stop, error, retry } = useChat({
    onRequest: async (history) => ask(history),
  });
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <IconButton aria-label="Fråga assistenten" variant="ghost">
          <Sparkles size={18} />
        </IconButton>
      </DrawerTrigger>
      <DrawerContent size="lg" aria-describedby={undefined}>
        <DrawerHeader>
          <DrawerTitle>Assistent</DrawerTitle>
        </DrawerHeader>
        <DrawerBody>
          <AIChat
            height="100%"
            messages={messages}
            onSend={send}
            isLoading={isLoading}
            placeholder="Fråga om ordrarna…"
            suggestions={suggestions}
            onStop={stop}
            error={error}
            onRetry={retry}
          />
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
