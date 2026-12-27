# @yetric/ui

A practical React component library for modern and AI-native applications.

Accessible, composable components — from everyday form elements to streaming chat UI, data grids, rich text editors, and maps. Provider-agnostic by design.

## Start a new app

```bash
pnpm dlx @yetric/ui my-app
```

Creates an app with Vite and React: header, menu, brand file, light and dark mode, example pages and tests. Add `--demo` for more pages, looks to choose between and an assistant: [see the demo](https://yetric.github.io/design-system/demo/).

## Install in an existing app

```bash
pnpm add @yetric/ui
```

## Quick start

```tsx
import { Button, Card, CardContent, CardHeader, CardTitle } from "@yetric/ui";
import "@yetric/ui/styles";

export function Example() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Hello</CardTitle>
      </CardHeader>
      <CardContent>
        <Button>Get started</Button>
      </CardContent>
    </Card>
  );
}
```

## AI components

```tsx
import { AIChat, useChat } from "@yetric/ui/ai";

export function Assistant() {
  const { messages, send, isLoading } = useChat({
    onRequest: async (messages) => streamFromYourBackend(messages),
  });

  return <AIChat messages={messages} isLoading={isLoading} onSend={send} />;
}
```

## Documentation

Includes installation guides for Next.js and Vite, theming reference, dark mode setup, and AI component integration guides for OpenAI, Anthropic, and the Vercel AI SDK.

The docs source lives in [`docs/`](./docs) — see the [contributing guide](https://github.com/yetric/design-system/blob/main/docs/src/content/docs/contributing/guide.mdx) for how to run them locally.

## Storybook

**[Component reference →](https://yetric.github.io/design-system)**

Live examples, prop tables, and interactive controls for every component.

## Development

```bash
pnpm install
pnpm storybook   # component development
pnpm test        # unit tests
pnpm typecheck   # TypeScript check
pnpm build       # build the library
pnpm check       # everything to run before a commit
```

## Contributing

See the [contributing guide](https://github.com/yetric/design-system/blob/main/docs/src/content/docs/contributing/guide.mdx) and [adding a component](https://github.com/yetric/design-system/blob/main/docs/src/content/docs/contributing/adding-a-component.mdx).

## License

ISC
