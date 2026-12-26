import * as React from "react";
import { Stack } from "../stack/Stack";
import { Heading, Text } from "../text/Text";
import { type MarginProps } from "../../lib/style-props";

interface HeaderProps extends MarginProps {
  title: React.ReactNode;
  /** One or two sentences below the title. */
  description?: React.ReactNode;
  /** Buttons or links, placed at the end of the row. */
  actions?: React.ReactNode;
  className?: string;
}

export interface PageHeaderProps extends HeaderProps {
  /** A Breadcrumb above the title. */
  breadcrumbs?: React.ReactNode;
}

/** The top of a page: its one h1, with description and actions. */
function PageHeader({ title, description, actions, breadcrumbs, ...props }: PageHeaderProps) {
  return (
    <Stack as="header" gap="xs" {...props}>
      {breadcrumbs}
      <Stack
        direction="row"
        justify="between"
        align={description ? "start" : "center"}
        wrap="wrap"
        gap="md"
      >
        <Stack gap="2xs" minWidth="0">
          <Heading size="h1">{title}</Heading>
          {description && (
            <Text color="muted" maxWidth="65ch">
              {description}
            </Text>
          )}
        </Stack>
        {actions && (
          <Stack direction="row" gap="xs" wrap="wrap">
            {actions}
          </Stack>
        )}
      </Stack>
    </Stack>
  );
}

export interface SectionHeaderProps extends HeaderProps {
  /** Heading level in the document. The size stays the same. Defaults to 2. */
  level?: 2 | 3 | 4;
  /** Id of the heading, for `aria-labelledby` on the section. */
  id?: string;
}

/** The heading above a block of content on a page. */
function SectionHeader({
  title,
  description,
  actions,
  level = 2,
  id,
  ...props
}: SectionHeaderProps) {
  return (
    <Stack direction="row" justify="between" align="end" wrap="wrap" gap="sm" {...props}>
      <Stack gap="none" minWidth="0">
        <Heading as={`h${level}`} size="h4" id={id}>
          {title}
        </Heading>
        {description && (
          <Text size="body-sm" color="muted">
            {description}
          </Text>
        )}
      </Stack>
      {actions && (
        <Stack direction="row" gap="xs">
          {actions}
        </Stack>
      )}
    </Stack>
  );
}

export { PageHeader, SectionHeader };
