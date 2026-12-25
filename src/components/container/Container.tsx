import * as React from "react";

import { Box, type BoxProps } from "../box/Box";

const containerSize = { sm: "3xl", md: "5xl", lg: "7xl", full: "full" } as const;

export interface ContainerProps extends Omit<BoxProps, "maxWidth"> {
  /** Page width: `sm` 768 px for reading, `md` 1024 px, `lg` 1280 px, or `full`. Defaults to "lg". */
  size?: keyof typeof containerSize;
}

/** Centers page content and keeps it off the screen edges. */
const Container = React.forwardRef<HTMLElement, ContainerProps>(
  ({ size = "lg", ...props }, ref) => (
    <Box
      ref={ref}
      width="full"
      mx="auto"
      px={{ base: "md", md: "lg" }}
      {...props}
      maxWidth={containerSize[size]}
    />
  )
);
Container.displayName = "Container";

export { Container };
