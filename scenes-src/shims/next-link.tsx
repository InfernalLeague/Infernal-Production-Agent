// Shim `next/link` pro studio v Agentovi: obyčejný odkaz.
import type { AnchorHTMLAttributes, ReactNode } from "react";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string | { pathname?: string };
  children?: ReactNode;
  prefetch?: boolean;
  replace?: boolean;
  scroll?: boolean;
};

export default function Link({ href, prefetch: _prefetch, replace: _replace, scroll: _scroll, ...rest }: Props) {
  const target = typeof href === "string" ? href : (href.pathname ?? "#");
  return <a href={target} {...rest} />;
}
