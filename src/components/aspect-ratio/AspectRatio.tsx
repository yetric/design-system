"use client";

import * as React from "react";
import * as AspectRatioPrimitive from "@radix-ui/react-aspect-ratio";

export interface AspectRatioProps extends React.ComponentPropsWithoutRef<
  typeof AspectRatioPrimitive.Root
> {}

/** Keeps its content in a fixed shape, such as 16:9. */
const AspectRatio = ({
  ref,
  ...props
}: AspectRatioProps & {
  ref?: React.Ref<React.ComponentRef<typeof AspectRatioPrimitive.Root>>;
}) => <AspectRatioPrimitive.Root ref={ref} {...props} />;
AspectRatio.displayName = "AspectRatio";

export { AspectRatio };
