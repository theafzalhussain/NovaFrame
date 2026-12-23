import { createContext, useContext, type AnchorHTMLAttributes } from "react";

// Shared with server-rendered pages. Browser history lives in router.tsx.
export type RouterValue = {
  path: string;
  query: URLSearchParams;
  segments: string[];
  navigate: (to: string, opts?: { replace?: boolean }) => void;
};

export const RouterContext = createContext<RouterValue>({
  path: "/",
  query: new URLSearchParams(),
  segments: [],
  navigate: () => {},
});

export function useRouter() {
  return useContext(RouterContext);
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { to: string };

/**
 * An in-app link. The `href` is the real path, so it is crawlable and can be opened in a
 * new tab; a plain left-click is handled in the page without a round trip to the server.
 */
export function Link({ to, children, onClick, ...rest }: LinkProps) {
  const { navigate } = useRouter();
  return (
    <a
      href={to}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0 || rest.target || rest.download) return;
        event.preventDefault();
        navigate(to);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
