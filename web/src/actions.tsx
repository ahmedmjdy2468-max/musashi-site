import { go } from "./routes";

export function GoButton({ path, className, children }: { path: string; className: string; children: string }) {
  return <button className={className} type="button" onClick={() => go(path)}>{children}</button>;
}

export function OpenButton({ href, className, children, newTab = false }: { href: string; className: string; children: string; newTab?: boolean }) {
  return (
    <button
      className={className}
      type="button"
      onClick={() => {
        if (!href) return;
        if (/^https?:\/\//i.test(href)) {
          if (newTab) window.open(href, "_blank", "noopener,noreferrer");
          else window.location.assign(href);
          return;
        }
        go(href.startsWith("/") ? href : `/${href}`);
      }}
    >
      {children}
    </button>
  );
}
