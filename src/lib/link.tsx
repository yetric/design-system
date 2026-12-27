"use client";

import * as React from "react";

type LinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  ref?: React.Ref<HTMLAnchorElement>;
};
/** A router's link component that takes `href`, such as next/link. */
export type LinkComponent = React.ElementType;

const LinkContext = React.createContext<LinkComponent>("a");

export function LinkProvider({
  component,
  children,
}: {
  component: LinkComponent;
  children: React.ReactNode;
}) {
  return <LinkContext.Provider value={component}>{children}</LinkContext.Provider>;
}

/** Uses the app's router for its own paths, and a plain `<a>` for everything else. */
export const AppLink = ({ ref, ...props }: LinkProps & { ref?: React.Ref<HTMLAnchorElement> }) => {
  const component = React.useContext(LinkContext);
  const isInternal = /^[/?](?!\/)/.test(props.href ?? "") && !props.target && !props.download;
  const Comp = isInternal ? component : "a";
  // Without href it is not a tab stop and cannot be opened, which pointer-events alone does not give.
  if (props["aria-disabled"]) {
    return <a role="link" {...props} ref={ref} href={undefined} onClick={undefined} />;
  }
  // oxlint-disable-next-line react/static-components -- picks between two stable components
  return <Comp ref={ref} {...props} />;
};
AppLink.displayName = "AppLink";
