"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { useMessages } from "../../lib/messages";
import { type Size } from "../../lib/size";
import { Avatar, type AvatarProps } from "../avatar/Avatar";

export interface AvatarGroupProps extends React.HTMLAttributes<HTMLUListElement> {
  /** The people, most important first. `alt` is their name. */
  people: (Pick<AvatarProps, "src" | "fallback"> & { alt: string })[];
  /** The rest are counted, such as "+3". Defaults to 4. */
  max?: number;
  size?: Size;
}

const overlapClass: Record<Size, string> = {
  xs: "-ml-1.5",
  sm: "-ml-2",
  md: "-ml-2.5",
  lg: "-ml-3",
  xl: "-ml-4",
};

/** Several people in little space. Give it an `aria-label`, such as "Members". */
const AvatarGroup = ({
  people,
  max = 4,
  size = "sm",
  className,
  ref,
  ...props
}: AvatarGroupProps & { ref?: React.Ref<HTMLUListElement> }) => {
  const messages = useMessages();
  const hidden = people.slice(max);
  return (
    <ul ref={ref} className={cn("flex items-center", className)} {...props}>
      {people.slice(0, max).map((person, index) => (
        <li
          key={person.alt + index}
          title={person.alt}
          className={cn("ring-card flex rounded-full ring-2", index > 0 && overlapClass[size])}
        >
          <Avatar size={size} {...person} />
        </li>
      ))}
      {hidden.length > 0 && (
        <li
          title={hidden.map((person) => person.alt).join(", ")}
          className={cn("ring-card flex rounded-full ring-2", overlapClass[size])}
        >
          <Avatar
            size={size}
            // "99+" is what fits, and says that there are more.
            fallback={hidden.length > 99 ? "99+" : `+${hidden.length}`}
            alt={messages.more(hidden.length)}
          />
        </li>
      )}
    </ul>
  );
};
AvatarGroup.displayName = "AvatarGroup";

export { AvatarGroup };
